// Reports how many days remain on a site's TLS certificate. Run it daily from a scheduler or monitor.
//
//   node scripts/check_ssl.cjs your-site.example [--port 443] [--warn-days 21]
//
// Exit code 0 = valid for at least --warn-days; 1 = expiring soon, expired or unreachable.
const tls = require('tls');
const net = require('net');

function checkCertificate(host, { port = 443, timeoutMs = 10000 } = {}) {
    return new Promise((resolve, reject) => {
        const socket = tls.connect({ host, port, ...(net.isIP(host) ? {} : { servername: host }), rejectUnauthorized: false, timeout: timeoutMs }, () => {
            const cert = socket.getPeerCertificate();
            const authorized = socket.authorized;
            const reason = socket.authorizationError;
            socket.end();
            if (!cert || !cert.valid_to) return reject(new Error('no certificate returned'));
            const validTo = new Date(cert.valid_to);
            resolve({ host, validTo, daysLeft: Math.floor((validTo.getTime() - Date.now()) / 86400000), issuer: cert.issuer && (cert.issuer.O || cert.issuer.CN), subject: cert.subject && cert.subject.CN, authorized, reason });
        });
        socket.on('timeout', () => { socket.destroy(); reject(new Error('connection timed out')); });
        socket.on('error', reject);
    });
}

module.exports = { checkCertificate };

if (require.main === module) {
    const host = process.argv[2];
    const arg = (flag, fallback) => { const i = process.argv.indexOf(flag); return i > 0 ? Number(process.argv[i + 1]) : fallback; };
    if (!host) { console.error('Usage: node scripts/check_ssl.cjs your-site.example [--port 443] [--warn-days 21]'); process.exit(2); }
    const warn = arg('--warn-days', 21);
    checkCertificate(host, { port: arg('--port', 443) }).then((r) => {
        const line = `${r.host}: certificate for ${r.subject} (issuer ${r.issuer}) expires ${r.validTo.toISOString().slice(0, 10)}, ${r.daysLeft} day(s) left${r.authorized ? '' : ` - NOT TRUSTED: ${r.reason}`}`;
        if (!r.authorized || r.daysLeft < warn) { console.error(`PROBLEM ${line}`); process.exit(1); }
        console.log(`OK ${line}`);
    }).catch((e) => { console.error(`PROBLEM ${host}: ${e.message}`); process.exit(1); });
}
