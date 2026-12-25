'use client';
import { useState } from 'react';

const DAY = 864e5;
const plusYears = (d, y) => { const r = new Date(d); r.setFullYear(d.getFullYear() + y); if (r.getMonth() !== d.getMonth()) r.setDate(0); return r.getTime(); };
function age(birth, t) {
  const d = new Date(t);
  let y = d.getFullYear() - birth.getFullYear();
  if (plusYears(birth, y) > t) y--;
  return y;
}

export default function Journey({ birth, now, events }) {
  const [pick, setPick] = useState(null); // null = present day
  const start = birth.getTime(), end = plusYears(birth, 100);
  const t = Math.min(end, Math.max(start, pick ?? now));
  const lived = t - start, years = age(birth, t);
  const next = plusYears(birth, age(birth, now) + 1);
  const stops = [['Birth', start], ['Childhood', plusYears(birth, 4)], ['Teenage years', plusYears(birth, 13)], ['Adulthood', plusYears(birth, 18)], ['Next birthday', next]]
    .filter(s => s[1] <= end);
  const n = v => Math.floor(v).toLocaleString('en-IN');
  return (
    <section>
      <h2>Your time machine</h2>
      <p className="when">{new Date(t).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'medium' })}</p>
      <p>{t > now ? 'Future: you will be ' : 'Age '}{years}. {n(lived / DAY)} days, {n(lived / 36e5)} hours, {n(lived / 6e4)} minutes, {n(lived / 1e3)} seconds from birth.</p>
      <input className="scrub" type="range" aria-label="Travel through your life" min={start} max={end} step={60000} value={t} onChange={e => setPick(+e.target.value)} />
      <div>
        {stops.map(([name, at]) => <button key={name} onClick={() => setPick(at)}>{name}</button>)}
        <button onClick={() => setPick(null)}>Present day</button>
      </div>
      <label>Jump to birthday
        <select value="" onChange={e => setPick(plusYears(birth, +e.target.value))}>
          <option value="" disabled>Choose age</option>
          {Array.from({ length: 100 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </select>
      </label>
      <div>{events.map((e, i) => <button className="event" key={i} onClick={() => setPick(e.t)}>{e.name}</button>)}</div>
    </section>
  );
}
