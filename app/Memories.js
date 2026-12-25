'use client';
import { useEffect, useState } from 'react';

const open = () => new Promise((ok, no) => {
  const r = indexedDB.open('abhishektime', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { autoIncrement: true });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const run = async (mode, fn) => {
  const db = await open();
  return new Promise((ok, no) => {
    const tx = db.transaction('photos', mode), r = fn(tx.objectStore('photos'));
    tx.oncomplete = () => ok(r.result); tx.onerror = () => no(tx.error);
  });
};
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

export default function Memories() {
  const [mine, setMine] = useState([]);
  const [shared, setShared] = useState([]);
  const [n, setN] = useState(0);
  const [error, setError] = useState('');
  const read = () => run('readonly', s => s.getAll()).then(setMine).catch(() => setError('Photo storage is unavailable.'));
  useEffect(() => {
    read(); fetch('/api/memories').then(r => r.json()).then(setShared).catch(() => {});
    const id = setInterval(() => setN(v => v + 1), 8000);
    return () => clearInterval(id);
  }, []);
  const all = [...shared, ...mine];
  const add = async e => {
    try {
      for (const f of e.target.files) { const url = await shrink(f); await run('readwrite', s => s.add(url)); }
      setError('');
    } catch { setError('A photo could not be saved. Try a JPG or PNG.'); }
    read();
  };
  return (
    <>
      {all.length > 0 && <div key={n} className="memory" style={{ backgroundImage: `url("${all[n % all.length]}")` }} />}
      <div className="photos">
        <label>Add memories<input type="file" accept="image/*" multiple hidden onChange={add} /></label>
        {mine.length > 0 && <button onClick={() => run('readwrite', s => s.clear()).then(read)}>Remove my photos</button>}
        {error && <p>{error}</p>}
      </div>
    </>
  );
}
