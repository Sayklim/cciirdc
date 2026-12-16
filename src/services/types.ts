// Shared service-layer types.

/** A row as returned by the API (snake_case columns; older callers may send camelCase). */
export type BackendRow = Record<string, string>;

/** Publishing state of an item. Only "published" items are visible on the public site. */
export type ContentStatus = 'draft' | 'in_review' | 'published';

export interface ListOptions {
    /** Leave out long texts (public lists). */
    summary?: boolean;
    /** Staff view: every item that is not in the trash (including drafts). Needs a signed-in user. */
    admin?: boolean;
}

export const listUrl = (base: string, options: ListOptions = {}) => {
    const q: string[] = [];
    if (options.summary) q.push('summary=1');
    if (options.admin) q.push('scope=admin');
    return q.length ? `${base}?${q.join('&')}` : base;
};
