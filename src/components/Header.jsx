import { useState } from 'react';
import './Header.css';

function Header({ user, notifications = [], setNotifications, setActivePage }) {
  const [open, setOpen] = useState(false);
  const mine = notifications.filter(n => n.username === user?.username);
  const unread = mine.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map(n => n.username === user?.username ? { ...n, read: true } : n));
  };

  return (
    <header className="dashboard-header">
      <div>
        <h2>Dashboard</h2>
        <p>Welcome to ClinicaTrack Management System</p>
      </div>

      <div className="header-profile" style={{ position:'relative', display:'flex', alignItems:'center', gap:'14px' }}>
        <button onClick={() => setOpen(!open)} style={{ position:'relative', background:'white', border:'1px solid #e2e8f0', width:'44px', height:'44px', borderRadius:'50%', cursor:'pointer', fontSize:'20px' }}>
          🔔
          {unread > 0 && <span style={{ position:'absolute', top:'-5px', right:'-5px', background:'#dc2626', color:'white', minWidth:'20px', height:'20px', borderRadius:'99px', fontSize:'11px', fontWeight:'bold', display:'flex', alignItems:'center', justifyContent:'center', padding:'0 5px' }}>{unread}</span>}
        </button>

        {open && (
          <div style={{ position:'absolute', top:'55px', right:'70px', width:'320px', maxWidth:'85vw', background:'white', border:'1px solid #e2e8f0', borderRadius:'16px', boxShadow:'0 20px 40px rgba(15,23,42,.18)', zIndex:1000, overflow:'hidden', textAlign:'left' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid #f1f5f9' }}>
              <b>🔔 Notifications {unread > 0 && `(${unread} new)`}</b>
              {unread > 0 && <button onClick={markAllRead} style={{ background:'none', border:'none', color:'#059669', fontWeight:'bold', cursor:'pointer', fontSize:'12px' }}>Mark all read</button>}
            </div>
            <div style={{ maxHeight:'300px', overflowY:'auto' }}>
              {mine.length === 0 ? (
                <p style={{ padding:'18px 16px', color:'#64748b', fontSize:'14px', margin:0 }}>No notifications yet.</p>
              ) : mine.slice(0, 8).map(n => (
                <div key={n.id} style={{ padding:'12px 16px', borderBottom:'1px solid #f8fafc', background:n.read ? 'white' : '#ecfdf5' }}>
                  <b style={{ fontSize:'14px' }}>{n.title}</b>
                  <p style={{ margin:'4px 0', fontSize:'13px', color:'#475569' }}>{n.message}</p>
                  <small style={{ color:'#94a3b8' }}>{n.date}</small>
                </div>
              ))}
            </div>
            <button onClick={() => { setOpen(false); setActivePage('inbox'); }} style={{ width:'100%', padding:'13px', border:'none', background:'#064e3b', color:'white', fontWeight:'bold', cursor:'pointer' }}>Open Inbox</button>
          </div>
        )}

        <span>{user?.name || 'Administrator'}<br/><small style={{ color:'#64748b' }}>{user?.role}</small></span>
        {user?.avatar
          ? <img src={user.avatar} alt="profile" style={{ width:'44px', height:'44px', borderRadius:'50%', objectFit:'cover', border:'2px solid #064e3b' }} />
          : <div className="profile-avatar">{(user?.name || 'A')[0]}</div>}
      </div>
    </header>
  );
}

export default Header;