/** Loads JSON shipped inside the app (the public folder), once per file. A failed load can be tried again. */
const base = () => `${import.meta.env.BASE_URL ?? '/'}`.replace(/\/{2,}/g, '/');
const cache = new Map<string, Promise<unknown>>();

export function getJson<T>(path: string): Promise<T> {
  let hit = cache.get(path) as Promise<T> | undefined;
  if (!hit) {
    hit = fetch(`${base()}${path}`).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.json() as Promise<T>;
    });
    hit.catch(() => cache.delete(path)); // let a later visit retry
    cache.set(path, hit);
  }
  return hit;
}
