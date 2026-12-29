import { useState } from 'react';
import { USERS } from '../data/database';

function Inbox({ user, students, notifications, setNotifications }) {
  const [to, setTo] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('received');
  const [search, setSearch] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const extra = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
  const allPeople = [...USERS, ...extra, ...students]
    .filter((p, i, arr) => p.username && p.username !== user.username && arr.findIndex(x => x.username === p.username) === i);
  const myStudents = students.filter(s => s.supervisor === user.username);
  const myRecord = students.find(s => s.username === user.username || s.name === user.name);
const people = user.role === 'Supervisor'
  ? [...allPeople.filter(p => p.role === 'Admin'), ...myStudents]
  : user.role === 'Student'
  ? allPeople.filter(p => p.role === 'Admin' || p.username === myRecord?.supervisor)
  : allPeople;
  const mine = notifications.filter(n => n.username === user.username);
  const sent = notifications.filter(n => n.from === user.username);
  let list = tab === 'received' ? mine : sent;
  if (unreadOnly && tab === 'received') list = list.filter(n => !n.read);
  if (search) list = list.filter(n => ((n.title || '') + (n.message || '') + (n.from || '') + (n.username || '')).toLowerCase().includes(search.toLowerCase()));

  const send = () => {
    if (!to || !message) return alert('Select who to send to and write a message');
    let targets = [];
    if (to === '__ALL__') targets = allPeople;
    else if (to === '__STUDENTS__') targets = allPeople.filter(p => (p.role || 'Student') === 'Student');
    else if (to === '__SUPERVISORS__') targets = allPeople.filter(p => p.role === 'Supervisor');
    else if (to === '__MY_STUDENTS__') targets = myStudents;
    else targets = allPeople.filter(p => p.username === to);
    targets = targets.filter((p, i, arr) => p.username && p.username !== user.username && arr.findIndex(x => x.username === p.username) === i);
    if (!targets.length) return alert('No receiver found');
    const msgs = targets.map((p, i) => ({ id: Date.now() + i + Math.random(), username: p.username, title: title || '💬 Message from ' + user.name, message, read: false, date: new Date().toLocaleString(), from: user.username }));
    setNotifications([...msgs, ...notifications]);
    setTitle(''); setMessage(''); setTo('');
    alert('✅ Message sent to ' + targets.length + ' person(s)');
  };

  const markRead = (id) => setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => setNotifications(notifications.map(n => n.username === user.username ? { ...n, read: true } : n));
  const deleteMsg = (id) => setNotifications(notifications.filter(n => n.id !== id));
  const input = { width:'100%', padding:'11px', borderRadius:'8px', border:'1px solid #cbd5e1', marginBottom:'10px', boxSizing:'border-box' };

  return (
    <div style={{ padding:'30px' }}>
      <h2>📥 Inbox ({mine.filter(n => !n.read).length} unread)</h2>
      <p style={{ color:'#64748b' }}>Messages and notifications for {user.name}</p>

      <div style={{ background:'white', padding:'20px', borderRadius:'12px', margin:'15px 0' }}>
        <h3 style={{ marginTop:0 }}>✉️ Send Message</h3>
        <select value={to} onChange={e => setTo(e.target.value)} style={input}>
          <option value="">Select receiver...</option>
          {user.role === 'Admin' && <option value="__ALL__">📢 EVERYONE (Bulk)</option>}
          {user.role === 'Admin' && <option value="__STUDENTS__">📢 All Students (Bulk)</option>}
          {user.role === 'Admin' && <option value="__SUPERVISORS__">📢 All Supervisors (Bulk)</option>}
          {user.role === 'Supervisor' && <option value="__MY_STUDENTS__">📢 All My Students ({myStudents.length}) (Bulk)</option>}
          {people.map(p => <option key={p.username} value={p.username}>{p.name || p.username} ({p.role || 'Student'}) - {p.username}</option>)}
        </select>
        <input placeholder="Title e.g. Clinical Posting" value={title} onChange={e => setTitle(e.target.value)} style={input} />
        <textarea placeholder="Write your message..." value={message} onChange={e => setMessage(e.target.value)} style={{ ...input, minHeight:'80px' }} />
        <button onClick={send} style={{ background:'#064e3b', color:'white', border:'none', padding:'11px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>Send Message</button>
      </div>

      <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'12px' }}>
        <button onClick={() => setTab('received')} style={{ background: tab==='received' ? '#064e3b' : '#e2e8f0', color: tab==='received' ? 'white' : '#334155', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>📥 Received ({mine.length})</button>
        <button onClick={() => setTab('sent')} style={{ background: tab==='sent' ? '#064e3b' : '#e2e8f0', color: tab==='sent' ? 'white' : '#334155', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>📤 Sent ({sent.length})</button>
        <button onClick={markAllRead} style={{ background:'#0f766e', color:'white', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>✓ Mark All as Read</button>
        <label style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'14px' }}><input type="checkbox" checked={unreadOnly} onChange={e => setUnreadOnly(e.target.checked)} /> Unread only</label>
      </div>
      <input placeholder="🔍 Search messages..." value={search} onChange={e => setSearch(e.target.value)} style={input} />

      {list.length === 0 && <p style={{ background:'white', padding:'20px', borderRadius:'12px' }}>No messages found.</p>}
      {list.map(n => (
        <div key={n.id} onClick={() => tab==='received' && markRead(n.id)} style={{ background: n.read || tab==='sent' ? 'white' : '#ecfdf5', padding:'16px', borderRadius:'12px', marginBottom:'10px', borderLeft: n.read || tab==='sent' ? '4px solid #cbd5e1' : '4px solid #059669', cursor:'pointer' }}>
          <div style={{ display:'flex', justifyContent:'space-between', gap:'10px', flexWrap:'wrap' }}>
            <b>{tab==='received' && !n.read ? '🔵 ' : ''}{n.title}</b>
            <small style={{ color:'#94a3b8' }}>{n.date}</small>
          </div>
          <p style={{ margin:'6px 0', color:'#475569', fontSize:'14px' }}>{n.message}</p>
          <small style={{ color:'#94a3b8' }}>{tab==='sent' ? 'To: ' + n.username : n.from ? 'From: ' + n.from : ''}</small>
          <div><button onClick={e => { e.stopPropagation(); deleteMsg(n.id); }} style={{ background:'#dc2626', color:'white', border:'none', padding:'6px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'12px', marginTop:'6px' }}>🗑️ Delete</button></div>
        </div>
      ))}
    </div>
  );
}

export default Inbox;