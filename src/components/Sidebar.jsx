import { useRef } from 'react';

function Sidebar({ activePage, setActivePage, onLogout, user, onUpdateAvatar, unreadCount = 0, sidebarOpen, setSidebarOpen }) {  const galleryRef = useRef(null);
  const cameraRef = useRef(null);

  const allMenu = [
    { key: 'dashboard', label: '📊 Dashboard', roles: ['Admin', 'Student', 'Supervisor'] },
    { key: 'students', label: '👨‍🎓 Students', roles: ['Admin', 'Supervisor'] },
    { key: 'placements', label: '🏥 Clinical Placements', roles: ['Admin', 'Supervisor'] },
    { key: 'attendance', label: '✅ Attendance', roles: ['Admin', 'Student', 'Supervisor'] },
    { key: 'logbooks', label: '📒 Logbooks', roles: ['Admin', 'Student', 'Supervisor'] },
    { key: 'assessments', label: '📝 Assessments', roles: ['Admin', 'Student', 'Supervisor'] },
    { key: 'supervisors', label: '👩‍⚕️ Supervisors', roles: ['Admin', 'Supervisor'] },
    { key: 'reports', label: '📈 Reports', roles: ['Admin', 'Supervisor'] },
        { key: 'inbox', label: '📥 My Inbox', roles: ['Student', 'Supervisor', 'Admin'] },
  ];

  const menu = allMenu.filter(item => item.roles.includes(user?.role || 'Admin'));

  const getLabel = (item) => {
    if (user?.role === 'Student') {
      if (item.key === 'logbooks') return '📒 My Logbook';
      if (item.key === 'attendance') return '✅ My Attendance';
      if (item.key === 'assessments') return '📝 My Assessment';
    }
    return item.label;
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (onUpdateAvatar) onUpdateAvatar(reader.result);
      else alert('onUpdateAvatar not connected - check App.jsx STEP 1');
    };
    reader.readAsDataURL(file);
  };
    const changePassword = () => {
    const saved = JSON.parse(localStorage.getItem('clinicatrack_passwords') || '{}');
    const current = prompt('Enter current password:');
    if (!current) return;
    if (current !== (saved[user.username] || user.password)) return alert('❌ Current password is wrong');
    const newPass = prompt('Enter new password (min 4 characters):');
    if (!newPass || newPass.length < 4) return alert('❌ Password too short');
    if (newPass !== prompt('Confirm new password:')) return alert('❌ Passwords do not match');
    saved[user.username] = newPass;
    localStorage.setItem('clinicatrack_passwords', JSON.stringify(saved));
    alert('✅ Password changed! Use it next login.');
  };


  return (
        <div className={`no-print sidebar ${sidebarOpen ? 'open' : ''}`} style={{ width: '260px', minHeight: '100vh', background: 'linear-gradient(180deg,#022c22 0%,#064e3b 45%,#047857 100%)', color: 'white', display: 'flex', boxShadow: '8px 0 28px rgba(2,44,34,.35)', flexDirection: 'column', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100 }}>
      <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <h2 style={{ fontSize: '22px', margin: 0 }}>🏥 ClinicaTrack</h2>
        <p style={{ fontSize: '12px', color: '#a7f3d0', margin: '5px 0 0' }}>Clinical Experience Tracker</p>

        {/* PROFILE PICTURE AREA */}
        <div style={{ marginTop: '15px', background: 'rgba(255,255,255,0.13)', padding: '14px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(6px)', textAlign: 'center' }}>
          <img src={user?.avatar || 'https://i.pravatar.cc/150?img=12'} alt="profile" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white' }} />
          <div style={{ fontSize: '12px', marginTop: '8px' }}>
            <b style={{ fontSize: '14px' }}>{user?.name || user?.username}</b><br />
            @{user?.username} • {user?.role}
          </div>

          {/* Hidden inputs */}
          <input ref={galleryRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
          <input ref={cameraRef} type="file" accept="image/*" capture="user" style={{ display: 'none' }} onChange={handleFile} />

          <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
            <button onClick={() => galleryRef.current && galleryRef.current.click()} style={{ flex: 1, background: 'white', color: '#064e3b', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>🖼️ Choose</button>
            <button onClick={() => cameraRef.current && cameraRef.current.click()} style={{ flex: 1, background: '#a7f3d0', color: '#064e3b', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>📷 Camera</button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, padding: '15px 12px', overflowY: 'auto' }}>
        {menu.map((item) => {
          const isActive = activePage === item.key;
          return (
            <div key={item.key} onClick={() => { setActivePage(item.key); if (setSidebarOpen) setSidebarOpen(false); }}
  onMouseEnter={e=>{ if(!isActive){ e.currentTarget.style.background='rgba(255,255,255,.16)'; e.currentTarget.style.transform='translateX(4px)'; } }}
  onMouseLeave={e=>{ if(!isActive){ e.currentTarget.style.background='transparent'; e.currentTarget.style.transform='translateX(0)'; } }}
  style={{ padding: '12px 14px', borderRadius: '12px', marginBottom: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: isActive ? '700' : '500', background: isActive ? 'white' : 'transparent', color: isActive ? '#064e3b' : 'white', transition: 'all .18s ease', boxShadow: isActive ? '0 8px 20px rgba(0,0,0,.22)' : 'none' }}>
                            {getLabel(item)}{item.key === 'inbox' && unreadCount > 0 && <span style={{ background:'#dc2626', color:'white', padding:'2px 8px', borderRadius:'20px', fontSize:'11px', fontWeight:'bold', marginLeft:'8px' }}>{unreadCount}</span>}
            </div>
          );
        })}
      </div>

      <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <button onClick={changePassword} style={{ width: '100%', background: '#a7f3d0', color: '#064e3b', border: 'none', padding: '11px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', marginBottom: '8px' }}>🔑 Change Password</button>
                <button onClick={() => { document.documentElement.classList.toggle('dark'); localStorage.setItem('dark', document.documentElement.classList.contains('dark')); }} style={{ width:'100%', padding:'11px', marginBottom:'8px', background:'rgba(255,255,255,.15)', color:'white', border:'1px solid rgba(255,255,255,.3)', borderRadius:'10px', cursor:'pointer', fontWeight:'bold' }}>🌙 Dark / ☀️ Light</button>
        <button onClick={onLogout} style={{ width: '100%', background: 'white', color: '#064e3b', border: 'none', padding: '11px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>🚪 Logout</button>
      </div>
    </div>
  );
}

export default Sidebar;