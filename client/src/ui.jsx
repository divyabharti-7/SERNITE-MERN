import { useState } from 'react';
import { useData } from './api';
export const Page = ({ title, intro, children }) => <section><h1>{title}</h1>{intro && <p className="lead">{intro}</p>}{children}</section>;
export const Grid = ({ items }) => <div className="grid">{items.map(([t, d, extra], i) => <article key={i}><h3>{t}</h3><p>{d}</p>{extra}</article>)}</div>;
export function Remote({ path, children }) {
  const { data, error, loading } = useData(path);
  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert">Could not load: {error}</p>;
  if (Array.isArray(data) && !data.length) return <p>Nothing here yet.</p>;
  return children(data);
}
// fields: [name, label, type, options]
export function Form({ fields, button, onSubmit, initial = {} }) {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); const form = e.target; setBusy(true); setMsg('');
    try { setMsg(await onSubmit(Object.fromEntries(new FormData(form))) || 'Saved'); form.reset(); }
    catch (err) { setMsg(err.message); }
    setBusy(false);
  }
  return <form onSubmit={submit}>{fields.map(([name, label, type = 'text', options]) => {
    const p = { name, required: true, defaultValue: initial[name] };
    return <label key={name}>{label}
      {type === 'textarea' ? <textarea rows="4" {...p} /> : type === 'select' ? <select {...p}>{options.map(o => <option key={o}>{o}</option>)}</select>
        : <input type={type} minLength={type === 'password' ? 8 : undefined} {...p} />}</label>;
  })}<button disabled={busy}>{busy ? 'Sending…' : button}</button><p role="status">{msg}</p></form>;
}
