// IndexedDB key-value save (one object per slot).
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open('mysteria', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('saves');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const run = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction('saves', mode), r = fn(t.objectStore('saves'));
    t.oncomplete = () => res(r.result);
    t.onerror = () => rej(t.error);
  });
};
export const SaveSystem = {
  load: (slot = 'slot1') => run('readonly', (s) => s.get(slot)).catch(() => null),
  save: (data, slot = 'slot1') => run('readwrite', (s) => s.put(data, slot)).catch((e) => console.warn('save failed', e)),
  clear: (slot = 'slot1') => run('readwrite', (s) => s.delete(slot)).catch(() => {})
};
