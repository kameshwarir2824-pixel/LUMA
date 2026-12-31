import { useEffect, useRef, useState } from 'react';

const SERVICES = ['Website design', 'Poster & print', 'Freelance marketing', 'Not sure yet'];
const TIMES = ['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM'];
const EMPTY = { name: '', email: '', service: SERVICES[0], date: '', time: '', note: '' };

export default function Booking() {
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const dropRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  async function submit() {
    if (!form.name || !/^\S+@\S+\.\S+$/.test(form.email) || !form.date || !form.time) {
      setMsg('Please add your name, a valid email, a date, and a time.');
      return;
    }
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setMsg('Thanks! Your appointment request has been sent.');
        setForm(EMPTY);
      } else {
        setMsg(data.error || 'Something went wrong.');
      }
    } catch {
      setMsg('Network error. Please try again.');
    }
    setBusy(false);
  }

  return (
    <section className="section" id="booking" data-id="booking">
      <div className="wrap booking-grid">
        <div className="booking-intro">
          <h2 className="serif">Book a free consultation</h2>
          <p className="muted">Pick a day and time that suits you. We will confirm by email.</p>
          <div className="trust-chips">
            <span className="trust-chip">Free 15-min call</span>
            <span className="trust-chip">No obligation</span>
            <span className="trust-chip">Direct access</span>
            <span className="trust-chip">Fast turnaround</span>
          </div>
        </div>
        <div className="booking-form">
          <label>Full name<input value={form.name} onChange={set('name')} placeholder="Your name" /></label>
          <label>Email<input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
          <div className="field">
            <span className="field-label">Service</span>
            <div className={`dropdown ${open ? 'open' : ''}`} ref={dropRef}>
              <button type="button" className="dropdown-trigger" aria-haspopup="listbox" aria-expanded={open}
                onClick={() => setOpen((v) => !v)}>
                <span>{form.service}</span>
                <svg className="dropdown-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {open && (
                <ul className="dropdown-menu" role="listbox">
                  {SERVICES.map((s) => (
                    <li key={s} role="option" aria-selected={form.service === s}
                      className={`dropdown-option ${form.service === s ? 'selected' : ''}`}
                      onClick={() => { setForm({ ...form, service: s }); setOpen(false); }}>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <label>Preferred date<input type="date" value={form.date} onChange={set('date')} /></label>
          <div className="full">
            <span className="muted small">Time slot</span>
            <div className="slots">
              {TIMES.map((t) => (
                <button type="button" key={t} className={`slot ${form.time === t ? 'on' : ''}`}
                  onClick={() => setForm({ ...form, time: t })}>{t}</button>
              ))}
            </div>
          </div>
          <label className="full">Tell us about your project
            <textarea value={form.note} onChange={set('note')} placeholder="What would you like to achieve?" />
          </label>
          <div className="full">
            <button type="button" className="btn" onClick={submit} disabled={busy}>
              {busy ? 'Sending…' : 'Confirm appointment'}
            </button>
          </div>
          {msg && <p className="full booking-msg">{msg}</p>}
        </div>
      </div>
    </section>
  );
}
