'use client';
import { useState } from 'react';
import { api, todayStr } from '../../lib/client';

export default function Admin() {
  const [pw, setPw] = useState('');
  const [ok, setOk] = useState(false);
  const [d, setD] = useState(null);
  const [msg, setMsg] = useState(null);
  const [trip, setTrip] = useState({ routeId: 'city', time: '', capacity: 30 });
  const [note, setNote] = useState({ tripId: '', date: todayStr(), type: 'delay', minutes: 15, message: '' });
  const H = { 'x-admin-password': pw };

  const refresh = () => api('/api/admin/overview', { headers: H }).then((x) => { setD(x); setNote((n) => ({ ...n, tripId: n.tripId || x.trips[0]?.id || '' })); });
  const run = (fn) => fn().then(refresh).then(() => setMsg(null)).catch((e) => setMsg({ bad: true, text: e.message }));

  function login(e) {
    e.preventDefault();
    api('/api/admin/login', { method: 'POST', body: { password: pw } }).then(() => { setOk(true); return refresh(); }).catch((x) => setMsg({ bad: true, text: x.message }));
  }
  const label = (t) => `${d.routes.find((r) => r.id === t.routeId)?.name} at ${t.time}`;

  if (!ok) return (
    <section className="panel">
      <h2>Admin login</h2>
      <form className="inline" onSubmit={login}>
        <input type="password" aria-label="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Admin password" />
        <button className="btn">Log in</button>
      </form>
      {msg && <p className="error" role="alert">{msg.text}</p>}
    </section>
  );

  return (
    <>
      {msg && <p className="error" role="alert">{msg.text}</p>}
      {d && (
        <>
          <section className="panel">
            <h2>Timetable</h2>
            <div className="inline wrapf">
              <select aria-label="Route" value={trip.routeId} onChange={(e) => setTrip({ ...trip, routeId: e.target.value })}>
                {d.routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <input type="time" aria-label="Departure time" value={trip.time} onChange={(e) => setTrip({ ...trip, time: e.target.value })} />
              <input type="number" aria-label="Capacity" min="1" max="100" value={trip.capacity} onChange={(e) => setTrip({ ...trip, capacity: e.target.value })} />
              <button className="btn" onClick={() => run(() => api('/api/admin/trips', { method: 'POST', headers: H, body: { ...trip, capacity: Number(trip.capacity) } }))}>Add trip</button>
            </div>
            {d.routes.map((r) => (
              <p key={r.id} className="triprow"><strong>{r.name}:</strong>{' '}
                {d.trips.filter((t) => t.routeId === r.id).sort((a, b) => a.time.localeCompare(b.time)).map((t) => (
                  <span className="chip" key={t.id}>{t.time} ({t.capacity})
                    <button aria-label={`Remove ${t.time}`} onClick={() => window.confirm('Remove this trip? Its active bookings will be cancelled.') && run(() => api(`/api/admin/trips?id=${t.id}`, { method: 'DELETE', headers: H }))}>x</button>
                  </span>
                ))}
              </p>
            ))}
          </section>

          <section className="panel">
            <h2>Delay and cancellation notices</h2>
            <div className="grid">
              <label>Trip
                <select value={note.tripId} onChange={(e) => setNote({ ...note, tripId: e.target.value })}>
                  {d.trips.map((t) => <option key={t.id} value={t.id}>{label(t)}</option>)}
                </select>
              </label>
              <label>Date<input type="date" min={todayStr()} value={note.date} onChange={(e) => setNote({ ...note, date: e.target.value })} /></label>
              <label>Type
                <select value={note.type} onChange={(e) => setNote({ ...note, type: e.target.value })}>
                  <option value="delay">Delay</option><option value="cancelled">Cancelled</option>
                </select>
              </label>
              {note.type === 'delay' && <label>Minutes late<input type="number" min="1" max="240" value={note.minutes} onChange={(e) => setNote({ ...note, minutes: e.target.value })} /></label>}
              <label className="full">Message (optional)<input value={note.message} onChange={(e) => setNote({ ...note, message: e.target.value })} placeholder="e.g. Traffic near the bypass" /></label>
            </div>
            <button className="btn" onClick={() => run(() => api('/api/admin/notices', { method: 'POST', headers: H, body: { ...note, minutes: Number(note.minutes) } }))}>Post notice</button>
            {d.notices.length > 0 && (
              <ul className="plain">
                {d.notices.map((n) => (
                  <li key={n.id}>{n.date}, {n.route} at {n.time}: <strong>{n.type === 'cancelled' ? 'Cancelled' : `Delayed ${n.minutes} min`}</strong>{n.message ? `. ${n.message}` : ''}
                    {' '}<button className="link" onClick={() => run(() => api(`/api/admin/notices?id=${n.id}`, { method: 'DELETE', headers: H }))}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <h2>All bookings ({d.bookings.length})</h2>
            <div className="scroll">
              <table>
                <thead><tr><th>Date</th><th>Trip</th><th>Name</th><th>Reg. no.</th><th>Seats</th><th>Status</th></tr></thead>
                <tbody>
                  {d.bookings.map((b) => (
                    <tr key={b.id}><td>{b.date}</td><td>{b.route} {b.time}</td><td>{b.name}</td><td>{b.regNo}</td><td>{b.seats}</td><td>{b.status}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {d.bookings.length === 0 && <p className="muted">No bookings yet.</p>}
          </section>
        </>
      )}
    </>
  );
}
