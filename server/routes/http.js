// Small response helpers shared by route modules.
const badRequest = (res, message) => res.status(400).json({ message });
const notFound = (res, what) => res.status(404).json({ message: `${what} not found` });
const n = (v) => (v === undefined ? null : v); // mysql2 rejects undefined bind values
module.exports = { badRequest, notFound, n };
