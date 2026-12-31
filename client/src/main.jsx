import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, Bell, CalendarDays, Check, CheckCheck, ChevronDown, CircleHelp, Clock3, Inbox, LayoutGrid, ListFilter, LoaderCircle, MoreHorizontal, Plus, Search, Settings2, Sparkles, X } from 'lucide-react';
import './styles.css';

const statuses = ['All requests', 'Open', 'In progress', 'Blocked', 'Done'];
const blank = { title: '', description: '', owner: '', priority: 'Medium', status: 'Open', dueDate: '' };
const formatDate = (value) => value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date';

function App() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState('All requests');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  async function load() {
    setBusy(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      const response = await fetch(`/api/requests?${params}`);
      if (!response.ok) throw new Error('Could not load requests. Is the API running?');
      setItems(await response.json()); setError('');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { const id = setTimeout(load, 180); return () => clearTimeout(id); }, [active, query]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 2800); return () => clearTimeout(id); }, [toast]);

  const counts = useMemo(() => statuses.slice(1).reduce((acc, status) => ({ ...acc, [status]: items.filter(item => item.status === status).length }), {}), [items]);
  const visibleItems = useMemo(() => active === 'All requests' ? items : items.filter(item => item.status === active), [items, active]);
  const totals = useMemo(() => ({ total: items.length, moving: items.filter(i => i.status === 'In progress').length, done: items.filter(i => i.status === 'Done').length, blocked: items.filter(i => i.status === 'Blocked').length }), [items]);

  function openNew() { setEditing(null); setDraft(blank); setError(''); setModal(true); }
  function openEdit(item) { setEditing(item._id); setDraft({ ...blank, ...item, dueDate: item.dueDate ? item.dueDate.slice(0, 10) : '' }); setError(''); setModal(true); }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const response = await fetch(editing ? `/api/requests/${editing}` : '/api/requests', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      const data = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(data?.message || 'Could not save this request.');
      setModal(false); setToast(editing ? 'Request updated' : 'Request added'); await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  async function setStatus(item, status) {
    try { const response = await fetch(`/api/requests/${item._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); if (!response.ok) throw new Error(); setToast(`Moved to ${status.toLowerCase()}`); await load(); }
    catch { setToast('Could not update status'); }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try { const response = await fetch(`/api/requests/${item._id}`, { method: 'DELETE' }); if (!response.ok) throw new Error(); setToast('Request deleted'); await load(); }
    catch { setToast('Could not delete request'); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Activity size={17} strokeWidth={2.7}/></span><span>fieldflow</span><button className="workspace-switch" aria-label="Switch workspace"><ChevronDown size={15}/></button></div>
      <div className="workspace"><div className="workspace-avatar">N</div><div><strong>Northstar Studio</strong><span>Free workspace</span></div><MoreHorizontal size={18}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">
        <button className="nav-item"><LayoutGrid size={17}/>Overview</button>
        <button className="nav-item selected"><Inbox size={17}/>Requests<span className="nav-count">{items.length}</span></button>
        <button className="nav-item"><CalendarDays size={17}/>Roadmap<span className="soon">Soon</span></button>
      </nav>
      <div className="nav-label lists-label">STATUS</div>
      <nav className="side-nav status-nav">{statuses.slice(1).map((status, index) => <button onClick={() => setActive(status)} className={`nav-item ${active === status ? 'selected' : ''}`} key={status}><span className={`status-dot dot-${status.toLowerCase().replace(' ', '-')}`}/>{status}<span className="nav-count">{counts[status] || 0}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><Sparkles size={16}/><div><strong>Keep work moving</strong><p>Turn small asks into clear next steps.</p></div></div><button className="nav-item"><CircleHelp size={17}/>Help & resources</button><button className="nav-item"><Settings2 size={17}/>Settings</button><div className="user-row"><div className="user-avatar">SS</div><div><strong>Sarthak Sinha</strong><span>Member</span></div><MoreHorizontal size={17}/></div></div>
    </aside>

    <main className="main-panel">
      <header className="topbar"><div className="crumb"><span>Workspace</span><span className="slash">/</span><strong>Requests</strong></div><div className="top-actions"><button className="icon-button" title="Notifications"><Bell size={17}/><i/></button><div className="top-avatar">SS</div></div></header>
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> TEAM WORKSPACE <span className="eyebrow-sep">/</span> Q1 2027</div><h1>Requests</h1><p className="subtitle">A clear view of what needs doing, and what’s already moving.</p></div><button className="primary-button" onClick={openNew}><Plus size={17}/>New request</button></section>
        <section className="stats-grid" aria-label="Request summary"><article className="stat-card"><div className="stat-top"><span>All requests</span><span className="stat-icon purple"><ListFilter size={16}/></span></div><div className="stat-value">{totals.total}<span className="stat-context"> items in view</span></div><div className="stat-foot"><span className="tiny-bar purple-bar"/>Across every status</div></article><article className="stat-card"><div className="stat-top"><span>In progress</span><span className="stat-icon blue"><Activity size={16}/></span></div><div className="stat-value">{totals.moving}<span className="stat-context"> actively moving</span></div><div className="stat-foot"><span className="tiny-bar blue-bar"/>Work underway</div></article><article className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green"><CheckCheck size={16}/></span></div><div className="stat-value">{totals.done}<span className="stat-context"> wrapped up</span></div><div className="stat-foot"><span className="tiny-bar green-bar"/>Ready to celebrate</div></article><article className="stat-card"><div className="stat-top"><span>Needs attention</span><span className="stat-icon amber"><Clock3 size={16}/></span></div><div className="stat-value">{totals.blocked}<span className="stat-context"> currently blocked</span></div><div className="stat-foot"><span className="tiny-bar amber-bar"/>Unblock the team</div></article></section>
        <section className="list-panel"><div className="list-header"><div><h2>Team requests <span className="record-count">{visibleItems.length}</span></h2><p>Keep the little things from becoming big things.</p></div><div className="list-actions"><label className="search-box"><Search size={15}/><input maxLength="80" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search requests..." aria-label="Search requests"/><kbd>⌘ K</kbd></label></div></div>
          <div className="tabs">{statuses.map(status => <button key={status} className={`tab ${active === status || (status === 'All requests' && active === 'All requests') ? 'active' : ''}`} onClick={() => setActive(status)}>{status}<span>{status === 'All requests' ? items.length : counts[status] || 0}</span></button>)}</div>
          <div className="table-wrap"><table><thead><tr><th>REQUEST</th><th>STATUS</th><th>PRIORITY</th><th>OWNER</th><th>DUE DATE</th><th></th></tr></thead><tbody>{busy ? <tr><td colSpan="6" className="empty-state"><LoaderCircle className="spin" size={20}/>Loading requests</td></tr> : error ? <tr><td colSpan="6" className="empty-state error-state">{error}<button onClick={load}>Try again</button></td></tr> : visibleItems.length === 0 ? <tr><td colSpan="6" className="empty-state"><div className="empty-icon"><Inbox size={22}/></div><strong>Nothing on the board yet</strong><span>Add a request to give your team a clear next step.</span><button className="empty-cta" onClick={openNew}><Plus size={15}/> Add a request</button></td></tr> : visibleItems.map(item => <tr key={item._id}><td><button className="request-link" onClick={() => openEdit(item)}><span className="request-title">{item.title}</span><span className="request-desc">{item.description || 'No extra details'}</span></button></td><td><button className={`pill status-${item.status.toLowerCase().replace(' ', '-')}`} onClick={() => setStatus(item, item.status === 'Done' ? 'Open' : 'Done')}><span/> {item.status}</button></td><td><span className={`priority priority-${item.priority.toLowerCase()}`}><span/>{item.priority}</span></td><td><div className="owner"><span className={`owner-avatar owner-${(item.owner || 'team').length % 4}`}>{(item.owner || 'T').split(' ').map(x => x[0]).join('').slice(0,2).toUpperCase()}</span>{item.owner || 'Unassigned'}</div></td><td><span className="due-date"><CalendarDays size={14}/>{formatDate(item.dueDate)}</span></td><td><button className="row-menu" title="Delete request" onClick={() => remove(item)}><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div>
          <div className="table-footer"><span>Showing <strong>{visibleItems.length ? 1 : 0}–{visibleItems.length}</strong> of <strong>{items.length}</strong> matching requests</span></div>
        </section>
        <footer className="page-footer"><span><span className="api-dot"/> Everything is up to date</span><span>Made for thoughtful work <span className="heart">♥</span></span></footer>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><form className="request-modal" onSubmit={save}><div className="modal-head"><div><span className="modal-kicker">REQUEST DETAILS</span><h2>{editing ? 'Edit request' : 'Create a request'}</h2><p>Make the next step easy to understand.</p></div><button type="button" className="close-button" onClick={() => setModal(false)} aria-label="Close"><X size={18}/></button></div><label className="form-label">Request title <span>*</span><input autoFocus required minLength="3" maxLength="90" placeholder="e.g. Review the onboarding flow" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}/></label><label className="form-label">What’s the context?<textarea maxLength="500" rows="3" placeholder="Add a little more detail so your teammate can jump in..." value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })}/><small>{draft.description.length}/500</small></label><div className="form-row"><label className="form-label">Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value })}>{statuses.slice(1).map(s => <option key={s}>{s}</option>)}</select></label><label className="form-label">Priority<select value={draft.priority} onChange={e => setDraft({ ...draft, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label></div><div className="form-row"><label className="form-label">Owner<input maxLength="40" placeholder="Name" value={draft.owner} onChange={e => setDraft({ ...draft, owner: e.target.value })}/></label><label className="form-label">Due date<input type="date" value={draft.dueDate || ''} onChange={e => setDraft({ ...draft, dueDate: e.target.value })}/></label></div>{error && <div className="form-error">{error}</div>}<div className="modal-footer"><button className="cancel-button" type="button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving} type="submit">{saving ? <LoaderCircle size={16} className="spin"/> : editing ? <Check size={16}/> : <Plus size={16}/>} {editing ? 'Save changes' : 'Create request'}</button></div></form></div>}
    {toast && <div className="toast"><span className="toast-check"><Check size={14}/></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={14}/></button></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
