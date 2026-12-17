import { API_BASE_URL } from './apiConfig';

// Sends browser crashes to the server log (POST /api/client-errors) so problems visitors meet are visible
// to the maintainers. At most 5 reports per page load, no personal data beyond the page address.
let sent = 0;
const MAX_REPORTS = 5;

export function reportClientError(error: unknown, source: string) {
    if (sent >= MAX_REPORTS) return;
    sent++;
    try {
        const err = error instanceof Error ? error : new Error(typeof error === 'string' ? error : 'Unknown error');
        const script = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]');
        void fetch(`${API_BASE_URL}/client-errors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
                message: err.message.slice(0, 500),
                stack: (err.stack || '').slice(0, 4000),
                page: window.location.pathname.slice(0, 300),
                source,
                build: script ? script.src.split('/').pop()?.slice(0, 60) : undefined,
            }),
        }).catch(() => { /* reporting must never cause a second error */ });
    } catch { /* ignore */ }
}

/** Reports uncaught errors and unhandled promise rejections. Call once at startup. */
export function installGlobalErrorReporting() {
    window.addEventListener('error', (e) => reportClientError(e.error ?? e.message, 'window.error'));
    window.addEventListener('unhandledrejection', (e) => reportClientError(e.reason, 'unhandledrejection'));
}
