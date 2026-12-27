import { Link, useParams, Navigate } from 'react-router-dom';
import { services, industries, cases, team, faqs, benefits,related } from './data';
import { api, me } from './api';
import { Page, Grid, Remote, Form } from './ui';

const nameEmail = [['name', 'Name'], ['email', 'Email', 'email']];
const serviceCards = () => <Grid items={services.map(s => [s[1], s[2], <Link to={'/services/' + s[0]}>View {s[1]}</Link>])} />;
const Cta = () => <p className="cta"><Link className="btn" to="/quote">Request a quote</Link> <Link to="/contact">Contact us</Link></p>;
const Projects = () => <Remote path="/projects">{d => <Grid items={d.map(p => [p.title, p.description, <small>{p.category}</small>])} />}</Remote>;
const Quotes = () => <Remote path="/testimonials">{d => <Grid items={d.map(t => [t.name, t.message, <small>{t.company}</small>])} />}</Remote>;
const Posts = () => <Remote path="/blogs">{d => <Grid items={d.map(b => [b.title, b.content.slice(0, 100), <Link to={'/blog/' + b._id}>Read article</Link>])} />}</Remote>;

export const Home = () => <>
  <div className="hero"><h1>Software that keeps your business moving</h1><p>Sernite builds web, mobile and cloud solutions for startups, enterprises and growing businesses.</p><Cta /></div>
  <Page title="Who we are"><p>Sernite is a technology services company that plans, builds and supports modern IT solutions.</p><Link to="/about">About Sernite</Link></Page>
  <Page title="Services">{serviceCards()}</Page>
  <Page title="Why choose Sernite?"><Grid items={[['Clear scope', 'Agreed goals before any code.'], ['Regular demos', 'See progress and steer it.'], ['Support', 'Help continues after launch.']]} /></Page>
  <Page title="Expertise and tools"><p>React, Node.js, Express, MongoDB, React Native, Kotlin, Swift, AWS, Azure, Python, Figma</p></Page>
  <Page title="Featured projects"><Projects /><Link to="/portfolio">See portfolio</Link></Page>
  <Page title="Industries"><Grid items={industries} /></Page>
  <Page title="Client testimonials"><Quotes /></Page>
  <Page title="Latest from the blog"><Posts /></Page>
  <Page title="Talk to us" intro="hello@sernite.example"><Cta /></Page>
</>;
export const About = () => <Page title="About Sernite" intro="We turn business problems into reliable software."><Grid items={[['Mission', 'Make good technology practical for growing teams.'], ['Approach', 'Listen, plan, build in small steps, support.'], ['Values', 'Honesty, quality and ownership.']]} /><Cta /></Page>;
export const Services = () => <Page title="Our services">{serviceCards()}</Page>;
export const Industries = () => <Page title="Industries we serve"><Grid items={industries} /><Cta /></Page>;
export function Service() {
  const s = services.find(x => x[0] === useParams().slug);
  if (!s) return <Navigate to="/services" />;
  const [, title, problem, features, tools, flow] = s;
  return <Page title={title} intro={problem}>
    {/* <img className="photo" src={`/images/${s[0]}.jpg`} alt={title} /> */}
    <div className="bg" style={{ backgroundImage: `url(/images/${s[0]}.jpg)` }} />
    <h2>Features and deliverables</h2><ul>{features.split(', ').map(f => <li key={f}>{f}</li>)}</ul>
    <h2>Benefits</h2><p>{benefits[s[0]]}</p>
    <h2>Tools</h2><p>{tools}</p><h2>Our process</h2><ol>{flow.split(', ').map(f => <li key={f}>{f}</li>)}</ol>
    <h2>Related project</h2><p>{related[s[0]]}</p>
    <p><Link to="/case-studies">Related case studies</Link></p>
    <Cta /></Page>;
}
export const Portfolio = () => <Page title="Our portfolio" intro="A selection of the kind of work we do."><Projects /></Page>;
export const Cases = () => <Page title="Case studies"><Grid items={cases} /><Cta /></Page>;
export const OurProjects = () => <Page title="Our projects" intro="Recent and ongoing builds."><Projects /></Page>;
export const Team = () => <Page title="Our team"><Grid items={team} /></Page>;
export const Careers = () => <Page title="Careers"><Remote path="/careers">{d => { const jobs = d.filter(j => j.kind === 'job'); return <><Grid items={jobs.map(j => [j.title, j.description])} />
  <h2>Apply</h2><Form button="Send application" fields={[['title', 'Position', 'select', jobs.map(j => j.title)], ...nameEmail, ['resumeUrl', 'Resume link', 'url']]} onSubmit={async v => (await api('/apply', 'POST', v)).message} /></>; }}</Remote></Page>;
export const Blog = () => <Page title="Blog"><Posts /></Page>;
export const BlogDetail = () => <Remote path={'/blogs/' + useParams().id}>{b => <Page title={b.title} intro={b.category}><p className="pre">{b.content}</p><Link to="/blog">All articles</Link></Page>}</Remote>;
export const Testimonials = () => <Page title="Testimonials"><Quotes /></Page>;
export const Faq = () => <Page title="Frequently asked questions">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</Page>;
export const Contact = () => <Page title="Contact us" intro="hello@sernite.example"><Form button="Send message" fields={[...nameEmail, ['message', 'Message', 'textarea']]} onSubmit={async v => (await api('/contacts', 'POST', v)).message} /></Page>;
export const Quote = () => <Page title="Request a quote"><Form button="Request quote" initial={me() || {}} fields={[...nameEmail, ['service', 'Service', 'select', services.map(s => s[1])], ['budget', 'Budget', 'select', ['Under ₹50,000', '₹50,000 to ₹2 lakh', 'Above ₹2 lakh']], ['message', 'Project details', 'textarea']]} onSubmit={async v => (await api('/inquiries', 'POST', v)).message} /></Page>;
function Auth({ register }) {
  return <Page title={register ? 'Create account' : 'Log in'}><Form button={register ? 'Create account' : 'Log in'} fields={[...(register ? [['name', 'Name']] : []), ['email', 'Email', 'email'], ['password', 'Password', 'password']]}
    onSubmit={async v => { const { token, user } = await api(register ? '/register' : '/login', 'POST', v); localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); location.href = user.role === 'admin' ? '/admin' : '/dashboard'; }} />
    <Link to={register ? '/login' : '/register'}>{register ? 'I already have an account' : 'Create an account'}</Link></Page>;
}
export const Register = () => <Auth register />;
export const Login = () => <Auth />;
export const Dashboard = () => <Page title={'Welcome, ' + me().name} intro="Your quote requests"><Remote path="/mine">{d => <Grid items={d.map(q => [q.service, q.message, <b>{q.status}</b>])} />}</Remote><Cta /></Page>;
