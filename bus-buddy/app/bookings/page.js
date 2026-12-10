'use client';
import { useEffect, useState } from 'react';
import { api, getUser, saveUser, statusOf } from '../../lib/client';

export default function Bookings() {
  const [user, setUser] = useState({ name: '', regNo: '' });
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState(null);

  function fetchList(regNo) {
    api(`/api/bookings?regNo=${encodeURIComponent(regNo)}`).then((d) => { setList(d.bookings); setMsg(null); }).catch((e) => setMsg({ bad: true, text: e.message }));
  }
  useEffect(() => { const u = getUser(); setUser(u); if (u.regNo) fetchList(u.regNo); }, []);

  function submit(e) { e.preventDefault(); saveUser(user); fetchList(user.regNo.trim()); }

  async function cancel(b) {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api('/api/bookings/cancel', { method: 'POST', body: { id: b.id, regNo: user.regNo } });
      setMsg({ text: 'Booking cancelled.' });
      fetchList(user.regNo.trim());
    } catch (e) { setMsg({ bad: true, text: e.message }); }
  }

  return (
    <>
      <section className="panel">
        <h2>My bookings</h2>
        <form className="inline" onSubmit={submit}>
          <input aria-label="Registration number" value={user.regNo} onChange={(e) => setUser({ ...user, regNo: e.target.value })} placeholder="Registration number" />
          <button className="btn">Show bookings</button>
        </form>
      </section>

      {msg && <p className={msg.bad ? 'error' : 'success'} role="alert">{msg.text}</p>}
      {list && list.length === 0 && <p className="muted">No bookings yet for this registration number.</p>}

      {list?.map((b) => {
        const s = b.status === 'cancelled' ? { label: 'You cancelled', cls: 'bad' } : statusOf(b.notice);
        return (
          <section className="panel booking" key={b.id}>
            <div>
              <h3>{b.route}</h3>
              <p>{b.date} at {b.time}. {b.seats} seat(s).</p>
              {b.status === 'booked' && b.notice && <p className="warnText">{b.notice.type === 'cancelled' ? 'This trip has been cancelled.' : `This trip is delayed by ${b.notice.minutes} minutes.`} {b.notice.message}</p>}
            </div>
            <div className="right">
              <span className={`chip ${s.cls}`}>{s.label}</span>
              {b.status === 'booked' && !b.departed && <button className="btn ghost" onClick={() => cancel(b)}>Cancel</button>}
            </div>
          </section>
        );
      })}
    </>
  );
}
