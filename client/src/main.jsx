import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Code2,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MoonStar,
  PenLine,
  Scale,
  Settings,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import './styles.css';

const api = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) throw new Error((await response.json()).message || 'Request failed');
  return response.json();
};

const categories = [
  { name: 'Medical', icon: HeartPulse, courses: ['Nursing', 'Pharmacy'] },
  { name: 'Engineering', icon: Building2, courses: ['Civil Engineering', 'Mechanical Engineering', 'Computer Science Engineering'] },
  { name: 'Management', icon: BriefcaseBusiness, courses: ['BBA', 'MBA', 'Hotel Management'] },
  { name: 'IT & Computer', icon: Code2, courses: ['BCA', 'MCA', 'Web Development', 'Data Analytics'] },
  { name: 'Arts & Humanities', icon: PenLine, courses: ['BA', 'Fine Arts', 'Journalism', 'Social Work'] },
  { name: 'Law', icon: Scale, courses: ['LLB', 'BA LLB', 'Diploma in Cyber Law'] },
  { name: 'Distance Courses', icon: MoonStar, courses: ['Distance BA', 'Distance B.Com', 'Distance MBA'] },
  { name: 'Emerging Courses', icon: Sparkles, courses: ['AI & Machine Learning', 'Digital Marketing', 'Renewable Energy'] }
];

const blogs = [
  ['Top Career Options After 12th in MP', 'Compare practical paths in medical, engineering, IT, law, and management before choosing your next step.'],
  ['How to Select the Right College', 'Use fees, placement records, distance, approvals, and student support to shortlist colleges confidently.'],
  ['Why Skill-Based Courses Matter', 'Short-term skills in technology, communication, and business can improve job readiness alongside degrees.']
];

const districts = ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Rewa', 'Satna', 'Dewas', 'Ratlam', 'Other'];

function useTracking(page) {
  useEffect(() => {
    api('/api/visitor', { method: 'POST', body: JSON.stringify({ page }) }).catch(() => {});
  }, [page]);
}

function AdSlot({ html, className = '' }) {
  if (!html) return null;
  return <div className={`ad-slot ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Header({ setPage }) {
  const [open, setOpen] = useState(false);
  const nav = ['Home', 'Courses', 'Blog', 'About', 'Contact'];
  const go = (item) => {
    setPage(item === 'Home' ? 'home' : item.toLowerCase());
    setOpen(false);
  };
  return (
    <header className="site-header">
      <button className="brand" onClick={() => go('Home')} aria-label="Go home"><GraduationCap /> MP Career Guide</button>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation"><Menu /></button>
      <nav className={open ? 'nav open' : 'nav'}>
        {nav.map((item) => <button key={item} onClick={() => go(item)}>{item}</button>)}
      </nav>
    </header>
  );
}

function CourseModal({ selectedCategory, onClose }) {
  const [form, setForm] = useState({ course: selectedCategory?.courses[0] || '', age: '', district: '', city: '' });
  const [status, setStatus] = useState('');

  useEffect(() => {
    setForm({ course: selectedCategory?.courses[0] || '', age: '', district: '', city: '' });
  }, [selectedCategory]);

  if (!selectedCategory) return null;

  const submit = async (event) => {
    event.preventDefault();
    setStatus('Saving...');
    try {
      await api('/api/lead', { method: 'POST', body: JSON.stringify(form) });
      setStatus('Thank you! Our guidance team will review your course interest.');
      setForm({ course: selectedCategory.courses[0], age: '', district: '', city: '' });
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal-card" onSubmit={submit}>
        <button type="button" className="close" onClick={onClose} aria-label="Close"><X /></button>
        <span className="eyebrow">{selectedCategory.name}</span>
        <h2>Choose your course</h2>
        <label>Course<select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>{selectedCategory.courses.map((course) => <option key={course}>{course}</option>)}</select></label>
        <label>Age<input type="number" min="12" max="80" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required /></label>
        <label>District<select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} required><option value="">Select district</option>{districts.map((district) => <option key={district}>{district}</option>)}</select></label>
        <label>City<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Enter city" required /></label>
        <button className="primary-button" type="submit">Submit Interest</button>
        {status && <p className="status">{status}</p>}
      </form>
    </div>
  );
}

function CategoryGrid({ onChoose, buttonText = 'Choose Course' }) {
  return <div className="category-grid">{categories.map(({ name, icon: Icon }) => (
    <article className="category-card" key={name}>
      <div className="icon-bubble"><Icon /></div>
      <h3>{name}</h3>
      <p>Personalized course guidance and college direction for students in Madhya Pradesh.</p>
      <button onClick={() => onChoose(name)}>{buttonText}</button>
    </article>
  ))}</div>;
}

function HomePage({ onChoose, ads }) {
  useTracking('/');
  return <>
    <AdSlot html={ads.headerAdCode} />
    <section className="hero section">
      <div className="hero-copy">
        <span className="eyebrow">Career guidance for MP students</span>
        <h1>Find the Best Course for Your Future</h1>
        <p>Explore top career options in Madhya Pradesh</p>
        <div className="search-bar"><BookOpen /><input placeholder="Search courses, careers, or categories" /><button>Search</button></div>
        <div className="badges"><span>Expert Guidance</span><span>100% Free</span><span>Trusted by Students</span></div>
      </div>
      <div className="student-card" aria-label="Student illustration">
        <div className="circle one"></div><div className="circle two"></div>
        <GraduationCap className="student-icon" />
        <h3>Plan with clarity</h3><p>Compare courses, submit interest, and get helpful next-step guidance.</p>
      </div>
    </section>
    <section className="section"><div className="section-heading"><span className="eyebrow">Explore fields</span><h2>Popular Course Categories</h2></div><CategoryGrid onChoose={onChoose} /></section>
    <BlogSection />
    <AdSlot html={ads.footerAdCode} />
  </>;
}

function CoursesPage({ onChoose, ads }) {
  useTracking('/courses');
  return <main className="section page-top"><AdSlot html={ads.headerAdCode} /><div className="section-heading"><span className="eyebrow">Course system</span><h1>Courses Page</h1><p>Select a category to open the course form without leaving this page.</p></div><div className="content-with-ad"><CategoryGrid onChoose={onChoose} buttonText="View Courses" /><AdSlot html={ads.sidebarAdCode} className="sidebar-ad" /></div></main>;
}

function BlogPage() {
  useTracking('/blog');
  return <BlogSection />;
}

function BlogSection() {
  return <section className="section" id="blog"><div className="section-heading"><span className="eyebrow">Latest Articles</span><h2>Student Guidance Blog</h2></div><div className="blog-grid">{blogs.map(([title, body]) => <article className="blog-card" key={title}><span>Guide</span><h3>{title}</h3><p>{body}</p><button>Read More</button></article>)}</div></section>;
}

function StaticPage({ title }) {
  useTracking(`/${title.toLowerCase()}`);
  return <section className="section page-top simple-page"><span className="eyebrow">MP Career Guide</span><h1>{title}</h1><p>We provide free, student-friendly course guidance for Madhya Pradesh learners through transparent information and simple counselling forms.</p></section>;
}

function AdminPanel({ ads, setAds }) {
  useTracking('/admin');
  const [tab, setTab] = useState('Dashboard');
  const [leads, setLeads] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [analytics, setAnalytics] = useState({ pageViews: [], categoryClicks: [] });
  const [draftAds, setDraftAds] = useState(ads);

  const refresh = async () => {
    const [leadData, visitorData, analyticsData] = await Promise.all([api('/api/leads'), api('/api/visitors'), api('/api/analytics')]);
    setLeads(leadData); setVisitors(visitorData); setAnalytics(analyticsData);
  };
  useEffect(() => { refresh().catch(() => {}); }, []);
  useEffect(() => setDraftAds(ads), [ads]);

  const deleteLead = async (id) => { await api(`/api/lead/${id}`, { method: 'DELETE' }); refresh(); };
  const saveAds = async () => { const data = await api('/api/ads', { method: 'PUT', body: JSON.stringify(draftAds) }); setAds(data.ads); alert('Ad settings saved'); };

  const menu = ['Dashboard', 'Leads', 'Visitors', 'Analytics', 'Ads Settings', 'Logout'];
  return <main className="admin-shell">
    <aside><h2><LayoutDashboard /> Admin</h2>{menu.map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item === 'Logout' ? <LogOut /> : item === 'Ads Settings' ? <Settings /> : <Activity />}{item}</button>)}</aside>
    <section className="admin-content">
      <h1>{tab}</h1>
      {tab === 'Dashboard' && <div className="stats-grid">{[
        ['Total Visitors', analytics.totalVisitors || 0], ['Today Visitors', analytics.todayVisitors || 0], ['Total Page Views', analytics.totalPageViews || 0], ['Total Leads', analytics.totalLeads || 0], ['Top Category', analytics.topCategory || 'No clicks yet']
      ].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>}
      {tab === 'Leads' && <Table headers={['Course','Age','District','City','IP','Date','Delete']} rows={leads.map((lead) => [lead.course, lead.age, lead.district, lead.city, lead.ip, new Date(lead.createdAt).toLocaleString(), <button className="delete" onClick={() => deleteLead(lead._id)}><Trash2 /></button>])} />}
      {tab === 'Visitors' && <Table headers={['IP','Location','Page','Device','Time']} rows={visitors.map((visitor) => [visitor.ip, visitor.location, visitor.page, visitor.device, new Date(visitor.createdAt).toLocaleString()])} />}
      {tab === 'Analytics' && <div className="analytics-grid"><Chart title="Page views" data={analytics.pageViews} /><Chart title="Category clicks" data={analytics.categoryClicks} /></div>}
      {tab === 'Ads Settings' && <div className="settings-card">{['headerAdCode','sidebarAdCode','footerAdCode'].map((key) => <label key={key}>{key.replace('AdCode',' Ad Code')}<textarea value={draftAds[key] || ''} onChange={(e) => setDraftAds({ ...draftAds, [key]: e.target.value })} /></label>)}<button className="primary-button" onClick={saveAds}>Save Ads</button></div>}
      {tab === 'Logout' && <p className="settings-card">Logout is ready to connect with authentication. This demo dashboard is intentionally open for deployment testing.</p>}
    </section>
  </main>;
}

function Table({ headers, rows }) {
  return <div className="table-wrap"><table><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>) : <tr><td colSpan={headers.length}>No records found.</td></tr>}</tbody></table></div>;
}

function Chart({ title, data = [] }) {
  const max = Math.max(1, ...data.map((item) => item.count));
  return <div className="chart-card"><h3>{title}</h3>{data.length ? data.map((item) => <div className="bar-row" key={item._id}><span>{item._id || 'Unknown'}</span><div><b style={{ width: `${(item.count / max) * 100}%` }}></b></div><em>{item.count}</em></div>) : <p>No analytics yet.</p>}</div>;
}

function App() {
  const [page, setPage] = useState(() => {
    const path = window.location.pathname;
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/courses')) return 'courses';
    if (path.startsWith('/blog')) return 'blog';
    if (path.startsWith('/about')) return 'about';
    if (path.startsWith('/contact')) return 'contact';
    return 'home';
  });
  const [selected, setSelected] = useState(null);
  const [ads, setAds] = useState({ headerAdCode: '', sidebarAdCode: '', footerAdCode: '' });
  const selectedCategory = useMemo(() => categories.find((category) => category.name === selected), [selected]);
  useEffect(() => { api('/api/ads').then(setAds).catch(() => {}); }, []);

  const choose = (name) => {
    setSelected(name);
    api('/api/visitor', { method: 'POST', body: JSON.stringify({ page: page === 'courses' ? '/courses' : '/', category: name }) }).catch(() => {});
  };

  return <>
    {page !== 'admin' && <Header setPage={setPage} />}
    {page === 'home' && <HomePage onChoose={choose} ads={ads} />}
    {page === 'courses' && <CoursesPage onChoose={choose} ads={ads} />}
    {page === 'blog' && <BlogPage />}
    {['about','contact'].includes(page) && <StaticPage title={page === 'about' ? 'About' : 'Contact'} />}
    {page === 'admin' && <AdminPanel ads={ads} setAds={setAds} />}
    <CourseModal selectedCategory={selectedCategory} onClose={() => setSelected(null)} />
    <a className="whatsapp" href="https://wa.me/919999999999" target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle /></a>
    {page !== 'admin' && <footer><strong>MP Career Guide</strong><span>Free course guidance for Madhya Pradesh students.</span><button onClick={() => setPage('admin')}>Admin Panel</button></footer>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
