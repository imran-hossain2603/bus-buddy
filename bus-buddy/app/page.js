'use client';
import { useEffect, useState } from 'react';
import { api, getUser, saveUser, statusOf, todayStr, addDays } from '../lib/client';

export default function Home() {
  const [date, setDate] = useState(todayStr());
  const [dest, setDest] = useState('all');
  const [data, setData] = useState(null);
  const [user, setUser] = useState({ name: '', regNo: '' });
  const [seats, setSeats] = useState({});
  const [msg, setMsg] = useState(null);

  useEffect(() => { setUser(getUser()); }, []);
  const load = () => api(`/api/planner?date=${date}`).then(setData).catch((e) => setMsg({ bad: true, text: e.message }));
  useEffect(() => { load(); }, [date]);

  function edit(k, v) { const u = { ...user, [k]: v }; setUser(u); saveUser(u); }

  async function book(trip) {
    setMsg(null);
    try {
      await api('/api/bookings', { method: 'POST', body: { tripId: trip.id, date, seats: Number(seats[trip.id] || 1), ...user } });
      setMsg({ text: 'Seat booked. You can see or cancel it under My bookings.' });
      load();
    } catch (e) { setMsg({ bad: true, text: e.message }); }
  }

  const routes = data ? data.routes.filter((r) => dest === 'all' || r.id === dest) : [];
  const ready = user.name.trim() && user.regNo.trim();

  return (
    <>
      <section className="panel">
        <h2>Find a bus</h2>
        <div className="grid">
          <label>Going to
            <select value={dest} onChange={(e) => setDest(e.target.value)}>
              <option value="all">All destinations</option>
              {data?.routes.map((r) => <option key={r.id} value={r.id}>{r.name.replace('Hostel to ', '')}</option>)}
            </select>
          </label>
          <label>Date
            <input type="date" value={date} min={todayStr()} max={addDays(14)} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
          <label>Your name
            <input value={user.name} onChange={(e) => edit('name', e.target.value)} placeholder="Full name" />
          </label>
          <label>Registration number
            <input value={user.regNo} onChange={(e) => edit('regNo', e.target.value)} placeholder="e.g. 12408477" />
          </label>
        </div>
      </section>

      {msg && <p className={msg.bad ? 'error' : 'success'} role="alert">{msg.text}</p>}

      {data?.notices.length > 0 && (
        <section className="panel notice">
          <h2>Notices for this date</h2>
          <ul>
            {data.notices.map((n) => {
              const t = data.trips.find((x) => x.id === n.tripId);
              const r = t && data.routes.find((x) => x.id === t.routeId);
              return <li key={n.id}><strong>{r?.name} at {t?.time}:</strong> {statusOf(n).label}{n.message ? `. ${n.message}` : ''}</li>;
            })}
          </ul>
        </section>
      )}

      {routes.map((r) => (
        <section className="panel" key={r.id}>
          <h2>{r.name}</h2>
          <p className="stops">{r.stops.join('  >  ')} <span className="muted">({r.minutes} min)</span></p>
          <div className="scroll">
            <table>
              <thead><tr><th>Departs</th><th>Status</th><th>Seats left</th><th>Seats</th><th></th></tr></thead>
              <tbody>
                {data.trips.filter((t) => t.routeId === r.id).map((t) => {
                  const s = statusOf(t.notice);
                  const off = t.departed || t.notice?.type === 'cancelled' || t.seatsLeft === 0 || !ready;
                  return (
                    <tr key={t.id}>
                      <td><strong>{t.time}</strong></td>
                      <td><span className={`chip ${s.cls}`}>{t.departed ? 'Departed' : s.label}</span></td>
                      <td>{t.seatsLeft} / {t.capacity}</td>
                      <td>
                        <select aria-label="Number of seats" value={seats[t.id] || 1} onChange={(e) => setSeats({ ...seats, [t.id]: e.target.value })}>
                          {[1, 2, 3, 4].filter((n) => n <= Math.max(t.seatsLeft, 1)).map((n) => <option key={n}>{n}</option>)}
                        </select>
                      </td>
                      <td><button className="btn" disabled={off} onClick={() => book(t)}>Book</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {!ready && <p className="muted">Enter your name and registration number to enable booking.</p>}
    </>
  );
}
