import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useData } from './api';
import { Page, Grid, Remote, Form } from './ui';

const types = {
  blogs: [['title', 'Title'], ['category', 'Category'], ['content', 'Content', 'textarea']],
  projects: [['title', 'Title'], ['category', 'Category'], ['description', 'Description', 'textarea']],
  testimonials: [['name', 'Name'], ['company', 'Company'], ['message', 'Feedback', 'textarea']],
  careers: [['title', 'Job title'], ['description', 'Description', 'textarea']],
};
const statuses = ['new', 'in-progress', 'closed'];
function List({ type }) {
  const { data = [], error, load } = useData('/' + type);
  const [edit, setEdit] = useState(null), [problem, setProblem] = useState('');
  const run = (...a) => api(...a).then(load, e => setProblem(e.message));
  const fields = types[type];
  return <>
    {fields && <Form key={edit?._id || 'new'} initial={edit || {}} fields={fields} button={edit ? 'Save changes' : 'Add'}
      onSubmit={async v => { await api(`/${type}${edit ? '/' + edit._id : ''}`, edit ? 'PUT' : 'POST', v); setEdit(null); load(); }} />}
    <p role="alert">{error || problem}</p>
    {data.map(d => <article key={d._id}><h3>{d.title || d.name}</h3>
      <p>{[d.kind, d.name, d.email, d.service, d.budget, d.message, d.description, d.content].filter(Boolean).join(' | ')}</p>
      {d.resumeUrl && /^https?:/.test(d.resumeUrl) && <a href={d.resumeUrl} target="_blank" rel="noreferrer">Open resume</a>}
      {d.status && (!fields || d.kind === 'application') && <label>Status<select value={d.status} onChange={e => run(`/${type}/${d._id}`, 'PUT', { status: e.target.value })}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>}
      {fields && d.kind !== 'application' && <button onClick={() => setEdit(d)}>Edit</button>}
      <button onClick={() => confirm('Delete this item?') && run(`/${type}/${d._id}`, 'DELETE')}>Delete</button></article>)}
  </>;
}
export function Admin() {
  const [tab, setTab] = useState('blogs');
  return <Page title="Admin dashboard"><Remote path="/stats">{s => <Grid items={Object.entries(s).map(([k, v]) => [String(v), k])} />}</Remote>
    <p><Link to="/admin/inquiries">Manage contact inquiries</Link></p>
    <p>{Object.keys(types).map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</p><List key={tab} type={tab} /></Page>;
}
export const Inquiries = () => <Page title="Manage contact inquiries"><h2>Contact messages</h2><List type="contacts" /><h2>Quote requests</h2><List type="inquiries" /></Page>;
