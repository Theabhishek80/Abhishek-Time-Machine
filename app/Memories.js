'use client';
import { useEffect, useRef, useState } from 'react';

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

export default function Memories({ onList }) {
  const [list, setList] = useState([]);
  const [n, setN] = useState(0);
  const [id, setId] = useState(null);
  const [error, setError] = useState('');
  const dialog = useRef(null), urls = useRef([]);

  const read = async () => {
    let shared = [], mine = [];
    try { shared = await (await fetch('/api/memories')).json(); } catch {}
    try {
      const keys = await run('readonly', s => s.getAllKeys());
      const rows = await run('readonly', s => s.getAll());
      urls.current.forEach(URL.revokeObjectURL); urls.current = [];
      mine = rows.map((row, i) => {
        const item = typeof row === 'string' ? { file: row } : row; // photos saved by the last version
        let src = item.file;
        if (typeof src !== 'string') { src = URL.createObjectURL(src); urls.current.push(src); }
        return { ...item, src, id: keys[i], key: keys[i] };
      });
    } catch { setError('Photo storage is unavailable.'); }
    const all = [...shared.map(s => ({ ...s, id: s.src })), ...mine];
    setList(all); onList(all);
  };
  useEffect(() => {
    read();
    const timer = setInterval(() => setN(v => v + 1), 8000);
    return () => clearInterval(timer);
  }, []);

  const add = async e => {
    try {
      for (const file of e.target.files) await run('readwrite', s => s.add({ file })); // original quality
      setError('');
    } catch { setError('A photo could not be saved. Your browser storage may be full.'); }
    e.target.value = ''; read();
  };
  const current = list.find(m => m.id === id);
  const edit = async change => {
    const { file, date, caption, key } = { ...current, ...change };
    await run('readwrite', s => s.put({ file, date, caption }, key)); read();
  };
  const show = m => { setId(m.id); dialog.current.showModal(); };

  return (
    <section>
      {list.length > 0 && <div key={n} className="memory" style={{ backgroundImage: `url("${list[n % list.length].src}")` }} />}
      <h2>Memory universe</h2>
      <label className="add">Add your photos<input type="file" accept="image/*" multiple hidden onChange={add} /></label>
      {!list.length && <p>Add a photo, then open it to give it a date and caption.</p>}
      {error && <p>{error}</p>}
      <div className="universe">
        {list.map((m, i) => (
          <button key={m.id} className="orb" style={{ animationDelay: `${-i * 1.3}s` }} onClick={() => show(m)}>
            <img src={m.src} alt={m.caption || 'Memory'} />
            <span>{m.caption || m.date || 'No date yet'}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog}>
        {current && <>
          <img src={current.src} alt={current.caption || 'Memory'} />
          {current.key === undefined ? <p>{current.caption} {current.date}</p> : <div key={current.id}>
            <input type="date" aria-label="Photo date" defaultValue={current.date} onChange={e => edit({ date: e.target.value })} />
            <input placeholder="Caption" defaultValue={current.caption} onBlur={e => edit({ caption: e.target.value })} />
            <button onClick={async () => { await run('readwrite', s => s.delete(current.key)); dialog.current.close(); read(); }}>Delete photo</button>
          </div>}
        </>}
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </section>
  );
}
