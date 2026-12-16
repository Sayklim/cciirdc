import '@testing-library/jest-dom';

// Node 25 ships an experimental global `localStorage` that shadows jsdom's and lacks methods
// unless started with a file path. Tests need a plain in-memory Storage.
class MemoryStorage implements Storage {
    private data = new Map<string, string>();
    get length() { return this.data.size; }
    clear() { this.data.clear(); }
    getItem(key: string) { return this.data.has(key) ? this.data.get(key)! : null; }
    key(index: number) { return Array.from(this.data.keys())[index] ?? null; }
    removeItem(key: string) { this.data.delete(key); }
    setItem(key: string, value: string) { this.data.set(key, String(value)); }
}
Object.defineProperty(globalThis, 'localStorage', { value: new MemoryStorage(), configurable: true });
Object.defineProperty(globalThis, 'sessionStorage', { value: new MemoryStorage(), configurable: true });
