import { useState } from 'react';
import { Reveal } from '../hooks.jsx';

/**
 * TEMPORARY: the server has no permanent database yet, so stored messages are lost on restart.
 * While true, the form opens the visitor's email app instead. Set to false once Postgres is connected.
 */
const USE_EMAIL_APP = true;

/** Last path segment of a profile URL, e.g. https://github.com/Ashu2380 -> Ashu2380 */
const handle = (url) => url.replace(/\/+$/, '').split('/').pop();

const infoFor = (p) => [
  ['fas fa-envelope', 'Email', p.email, `mailto:${p.email}`],
  ['fas fa-phone', 'Phone', p.phone, `tel:${p.phone.replace(/[^+\d]/g, '')}`],
  ['fas fa-location-dot', 'Location', p.location, null],
  ['fab fa-linkedin-in', 'LinkedIn', `/in/${handle(p.linkedin)}`, p.linkedin],
  ['fab fa-github', 'GitHub', `@${handle(p.github)}`, p.github],
];

export default function Contact({ profile }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [note, setNote] = useState({ text: '', ok: true });
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const mailto = () => {
    window.location.href = `mailto:${profile.email}?subject=` +
      encodeURIComponent(`${form.subject} — ${form.name}`) +
      `&body=` + encodeURIComponent(`${form.message}\n\nFrom: ${form.name} <${form.email}>`);
  };

  const submit = async (e) => {
    e.preventDefault();
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (form.name.trim().length < 2 || !okEmail ||
        form.subject.trim().length < 3 || form.message.trim().length < 10) {
      setNote({ text: 'Please fill all fields correctly (message minimum 10 characters).', ok: false });
      return;
    }
    if (USE_EMAIL_APP) {
      setNote({ text: `Opening your email app — press Send there. If nothing opens, write to ${profile.email}.`, ok: true });
      mailto();
      return;
    }
    setSending(true);
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(), email: form.email.trim(),
          subject: form.subject.trim(), message: form.message.trim(),
        }),
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        setNote({ text: 'Message received! I will reply soon. Thank you.', ok: true });
        setForm({ name: '', email: '', subject: '', message: '' });
      } else {
        setNote({ text: `Server: ${j.error || 'failed'} — opening mail app instead.`, ok: false });
        mailto();
      }
    } catch {
      setNote({ text: 'Opening your mail app… Thanks for reaching out!', ok: true });
      mailto();
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section tint">
      <div className="wrap">
        <p className="kicker">— Say hello</p>
        <h2 className="title">Let&apos;s build something <span className="grad">together</span></h2>
        <div className="contact-grid">
          <Reveal>
            <div className="card contact-info">
              {infoFor(profile).map(([ic, label, value, href]) => {
                const inner = (<><span className="c-ic"><i className={ic} /></span><span><small>{label}</small><strong>{value}</strong></span></>);
                return href
                  ? <a className="c-row" key={label} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{inner}</a>
                  : <div className="c-row" key={label}>{inner}</div>;
              })}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <form className="card form" onSubmit={submit} noValidate>
              <div className="frow">
                <div className="field">
                  <label htmlFor="fName">Name</label>
                  <input id="fName" type="text" placeholder="Your name" autoComplete="name"
                    value={form.name} onChange={set('name')} required />
                </div>
                <div className="field">
                  <label htmlFor="fEmail">Email</label>
                  <input id="fEmail" type="email" placeholder="you@mail.com" autoComplete="email"
                    value={form.email} onChange={set('email')} required />
                </div>
              </div>
              <div className="field">
                <label htmlFor="fSubject">Subject</label>
                <input id="fSubject" type="text" placeholder="Project inquiry"
                  value={form.subject} onChange={set('subject')} required />
              </div>
              <div className="field">
                <label htmlFor="fMsg">Message</label>
                <textarea id="fMsg" rows="5" placeholder="Hi Asharam, I want to discuss..."
                  value={form.message} onChange={set('message')} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                <i className={`fas ${sending ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />
                {sending ? 'Sending...' : 'Send Message'}
              </button>
              <p className="form-note" role="status"
                style={{ color: note.text ? (note.ok ? '#059669' : '#dc2626') : undefined }}>
                {note.text}
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
