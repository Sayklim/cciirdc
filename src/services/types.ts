// Shared service-layer types.

/** A row as returned by the API (snake_case columns; older callers may send camelCase). */
export type BackendRow = Record<string, string>;
