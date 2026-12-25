'use client';
import { useEffect, useRef, useState } from 'react';
import Sky from './Sky';
import Memories from './Memories';
import Globe from './Globe';
import Journey from './Journey';

// Journey timing (local time), same as the original site
const START = new Date(2026, 10, 2).getTime();
const END = new Date(2027, 6, 31, 23, 59, 59).getTime();

const DAY = 864e5;
const split = ms => [DAY, 36e5, 6e4, 1e3].map(u => { const q = Math.floor(ms / u); ms -= q * u; return q; }).concat(Math.floor(ms));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fmt = t => new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
function addMonths(d, m) {
  const r = new Date(d); r.setDate(1); r.setMonth(r.getMonth() + m);
  r.setDate(Math.min(d.getDate(), new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
  return r;
}
const Units = ({ values, names }) => (
  <div className="units">{names.map((n, i) => <div key={n}><b>{values[i].toLocaleString('en-IN')}</b><span>{n}</span></div>)}</div>
);

export default function Page() {
  const [now, setNow] = useState(null);
  const [dob, setDob] = useState('');
  const [miles, setMiles] = useState([]);
  const [draft, setDraft] = useState({ n: '', t: '' });
  const [view, setView] = useState(null); // null = live
  const [sound, setSound] = useState(false);
  const audio = useRef(null);
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    setDob(load('dob', '')); setMiles(load('miles', []));
    const id = setInterval(() => setNow(Date.now()), 47);
    return () => clearInterval(id);
  }, []);
  if (!now) return <main><h1>AbhishekTime</h1></main>;

  const at = view ?? Math.min(END, Math.max(START, now));
  const pct = t => Math.min(100, Math.max(0, (t - START) / (END - START) * 100));

  const birth = new Date(dob);
  let life = null;
  if (dob && birth <= now && birth.getFullYear() >= 1900) {
    const d = new Date(now);
    let months = (d.getFullYear() - birth.getFullYear()) * 12 + d.getMonth() - birth.getMonth();
    if (addMonths(birth, months) > d) months--;
    const years = Math.floor(months / 12);
    life = { years, values: [months % 12, ...split(d - addMonths(birth, months))], total: now - birth,
      birthday: Math.ceil((addMonths(birth, (years + 1) * 12) - d) / DAY) };
  }

  const keep = list => { setMiles(list); save('miles', list); };
  const toggleSound = () => {
    if (!audio.current) {
      const a = new AudioContext(), gain = a.createGain(); gain.gain.value = 0.08; gain.connect(a.destination);
      [55, 55.4, 82.4, 110.2].forEach(f => { const o = a.createOscillator(); o.frequency.value = f; o.connect(gain); o.start(); });
      audio.current = a;
    }
    sound ? audio.current.suspend() : audio.current.resume();
    setSound(!sound);
  };
  const addMile = () => {
    if (!draft.n.trim() || !draft.t) return;
    keep([...miles, draft].sort((a, b) => a.t.localeCompare(b.t)));
    setDraft({ n: '', t: '' });
  };

  return (
    <>
      <Sky />
      <i className="planet p1" /><i className="planet p2" /><i className="planet p3" />
      <main>
        <header>
          <h1>AbhishekTime</h1>
          <button onClick={toggleSound}>{sound ? 'Sound off' : 'Sound on'}</button>
        </header>
        <section className="hero">
          <div className="globe">
            <Globe />
            <div>{life ? <><strong>{life.years}</strong>years of your life</> : 'Enter your birth time below'}</div>
          </div>
          {life && <Units values={life.values} names={['months', 'days', 'hours', 'minutes', 'seconds', 'ms']} />}
          <label>Date and time of birth
            <input type="datetime-local" value={dob} onChange={e => { setDob(e.target.value); save('dob', e.target.value); }} />
          </label>
          {dob && !life && <p>Enter a past date after 1900.</p>}
          {life && <p>{Math.floor(life.total / DAY).toLocaleString('en-IN')} days lived. Next birthday in {life.birthday} days.</p>}
        </section>
        {life && <Journey birth={birth} now={now} events={[
          ...photos.filter(p => p.date).map(p => ({ name: '📷 ' + (p.caption || p.date), t: new Date(p.date + 'T12:00').getTime() })),
          ...miles.map(m => ({ name: '⭐ ' + m.n, t: new Date(m.t).getTime() }))
        ].filter(e => e.t >= birth.getTime()).sort((a, b) => a.t - b.t)} />}
        <Memories onList={setPhotos} />
        <section>
          <h2>{now < START ? 'Time until launch' : now < END ? 'Time until landing' : 'You have landed'}</h2>
          <Units values={split(Math.max(0, (now < START ? START : END) - now))} names={['days', 'hours', 'minutes', 'seconds']} />
          <div className="track">
            <i style={{ width: pct(now) + '%' }} />
            <span style={{ left: pct(now) + '%' }}>🚀</span>
          </div>
          <input className="scrub" type="range" aria-label="Travel through the journey" min={START} max={END} step={60000} value={at} onChange={e => setView(+e.target.value)} />
          <p>{view ? 'Viewing ' : 'Now '}{fmt(at)}. {pct(at).toFixed(3)}% of the journey.</p>
          {view && <button onClick={() => setView(null)}>Return to now</button>}
          <p className="dim">Launched {fmt(START)}. Lands {fmt(END)}.</p>
        </section>
        <section>
          <h2>Milestones</h2>
          <input placeholder="Milestone name" maxLength={40} value={draft.n} onChange={e => setDraft({ ...draft, n: e.target.value })} />
          <input type="datetime-local" aria-label="Milestone date" value={draft.t} onChange={e => setDraft({ ...draft, t: e.target.value })} />
          <button onClick={addMile}>Add milestone</button>
          {miles.map((m, i) => {
            const t = new Date(m.t).getTime(), days = Math.ceil((t - now) / DAY);
            return (
              <div className="row" key={i}>
                <span>{m.n}: {days > 0 ? `in ${days} days` : `${Math.abs(days)} days ago`}</span>
                {t >= START && t <= END && <button onClick={() => setView(t)}>View</button>}
                <button onClick={() => keep(miles.filter((_, j) => j !== i))}>Delete</button>
              </div>
            );
          })}
        </section>
      </main>
    </>
  );
}
