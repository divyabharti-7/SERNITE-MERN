import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import * as P from './pages';
import { Admin, Inquiries } from './admin';
import { me } from './api';
import './styles.css';

const routes = { '/': P.Home, '/about': P.About, '/services': P.Services, '/services/:slug': P.Service, '/industries': P.Industries, '/contact': P.Contact,
  '/portfolio': P.Portfolio, '/case-studies': P.Cases, '/projects': P.OurProjects, '/team': P.Team, '/careers': P.Careers,
  '/blog': P.Blog, '/blog/:id': P.BlogDetail, '/testimonials': P.Testimonials, '/faq': P.Faq, '/quote': P.Quote, '/register': P.Register, '/login': P.Login };
const Guard = ({ role, children }) => !me() ? <Navigate to="/login" /> : role && me().role !== role ? <Navigate to="/dashboard" /> : children;
const links = list => list.split(',').map(x => { const [to, text] = x.split(':'); return <NavLink key={to} to={to}>{text}</NavLink>; });
function App() {
  const [open, setOpen] = useState(false), { pathname } = useLocation(), user = me();
  useEffect(() => { setOpen(false); scrollTo(0, 0); }, [pathname]);
  return <>
    <header><NavLink to="/" className="logo">Sernite</NavLink><button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={open ? 'open' : ''}>{links('/about:About,/services:Services,/portfolio:Portfolio,/blog:Blog,/careers:Careers,/contact:Contact,/quote:Get a quote')}
        {user ? <>{links(user.role === 'admin' ? '/admin:Admin' : '/dashboard:Dashboard')}<button onClick={() => { localStorage.clear(); location.href = '/'; }}>Log out</button></> : links('/login:Log in')}</nav></header>
    <main><Routes>{Object.entries(routes).map(([path, C]) => <Route key={path} path={path} element={<C />} />)}
      <Route path="/dashboard" element={<Guard><P.Dashboard /></Guard>} />
      <Route path="/admin" element={<Guard role="admin"><Admin /></Guard>} />
      <Route path="/admin/inquiries" element={<Guard role="admin"><Inquiries /></Guard>} />
      <Route path="*" element={<Navigate to="/" />} /></Routes></main>
    <footer>{links('/industries:Industries,/case-studies:Case studies,/projects:Projects,/team:Team,/testimonials:Testimonials,/faq:FAQ,/register:Register')}
      <p><a href="https://www.linkedin.com">LinkedIn</a> <a href="https://github.com/divyabharti-7">GitHub</a></p><p>© 2026 Sernite Technology Services</p></footer>
  </>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
