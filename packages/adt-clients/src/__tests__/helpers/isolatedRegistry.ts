/**
 * A fresh module registry for one piece of work (spec §6.5): what was
 * `jest.isolateModules(fn)`. It saves every entry of `require.cache`, empties
 * the cache, runs `fn`, and puts back exactly the saved entries, dropping
 * everything `fn` loaded — also when `fn` throws. Every module `fn` requires,
 * transitively, is then a fresh instance; Node's built-in modules are shared
 * and globals are not fresh, as under Jest.
 */
export function isolatedRegistry<T>(fn: () => T): T {
  const cache = require.cache;
  const saved = { ...cache };
  for (const key of Object.keys(cache)) delete cache[key];
  try {
    return fn();
  } finally {
    for (const key of Object.keys(cache)) delete cache[key];
    Object.assign(cache, saved);
  }
}
