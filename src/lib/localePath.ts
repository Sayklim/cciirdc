// URL scheme: Amharic (the default language) keeps the original paths (/about, /news/123);
// English lives under /en (/en/about, /en/news/123). Staff pages (/login, /admin) are not localized.
export type SiteLang = 'am' | 'en';

const PRIVATE_PREFIXES = ['/login', '/admin'];

export const isPrivatePath = (path: string) =>
    PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

export function langFromPath(pathname: string): SiteLang {
    return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'am';
}

/** Removes the /en prefix: '/en/about' -> '/about', '/en' -> '/'. */
export function stripLang(pathname: string): string {
    if (pathname === '/en') return '/';
    return pathname.startsWith('/en/') ? pathname.slice(3) : pathname;
}

/** Adds the language prefix to a site path. Absolute URLs, hashes and private pages are returned unchanged. */
export function localize(path: string, lang: string): string {
    if (!path.startsWith('/') || path.startsWith('//') || isPrivatePath(path)) return path;
    const base = stripLang(path);
    if (lang !== 'en') return base;
    return base === '/' ? '/en' : `/en${base}`;
}
