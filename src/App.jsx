import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import RecentActivities from './components/RecentActivities';
import AttendanceChart from './components/AttendanceChart';
import Students from './components/Students';
import Placements from './components/Placements';
import Logbooks from './components/Logbooks';
import Assessments from './components/Assessments';
import Reports from './components/Reports';
import Attendance from './components/Attendance';
import Supervisors from './components/Supervisors';
import Login from './components/Login';
import { INITIAL_STUDENTS } from './data/database';
import Inbox from './components/Inbox';


function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState(() => {
  const saved = localStorage.getItem('clinicatrack_students');
  return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
});

const saveStudents = (newStudents) => {
  setStudents(newStudents);
  localStorage.setItem('clinicatrack_students', JSON.stringify(newStudents));
};
  const [logbooks, setLogbooksState] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_logbooks');
    return saved ? JSON.parse(saved) : [
      { id: 1, student: 'Aisha Musa', username: 'aisha', supervisor: 'mrs.bello', title: 'Medical Ward - Vital Signs', description: 'Checked BP and temperature', date: '2026-12-20', status: 'Pending' },
      { id: 2, student: 'Fatima Ali', username: 'fatima', supervisor: 'mr.okafor', title: 'Paediatric Ward - Immunization', description: 'Assisted in immunization', date: '2026-12-20', status: 'Pending' },
    ];
  });

  const saveLogbooks = (data) => {
    setLogbooksState(data);
    localStorage.setItem('clinicatrack_logbooks', JSON.stringify(data));
  };

  const [hospitals, setHospitalsState] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_hospitals');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'General Hospital', location: 'Abuja', clinics: ['Medical Ward', 'Surgical Ward', 'Paediatric Ward', 'Maternity'] },
      { id: 2, name: 'Federal Medical Centre', location: 'Keffi', clinics: ['Emergency', 'Medical Ward', 'Theatre'] },
    ];
  });

  const saveHospitals = (data) => {
    setHospitalsState(data);
    localStorage.setItem('clinicatrack_hospitals', JSON.stringify(data));
  };
    const [attendance, setAttendanceState] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_attendance');
    return saved ? JSON.parse(saved) : [];
  });

  const saveAttendance = (data) => {
    setAttendanceState(data);
    localStorage.setItem('clinicatrack_attendance', JSON.stringify(data));
  };
  const [assessments, setAssessmentsState] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_assessments');
    return saved ? JSON.parse(saved) : [];
  });

  const saveAssessments = (data) => {
    setAssessmentsState(data);
    localStorage.setItem('clinicatrack_assessments', JSON.stringify(data));
  };
    const [notifications, setNotificationsState] = useState(() => {
    const saved = localStorage.getItem('clinicatrack_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const saveNotifications = (data) => {
    setNotificationsState(data);
    localStorage.setItem('clinicatrack_notifications', JSON.stringify(data));
  };

  const addNotification = (username, title, message) => {
    const saved = localStorage.getItem('clinicatrack_notifications');
    const current = saved ? JSON.parse(saved) : [];
    const newNotification = {
      id: Date.now() + Math.random(),
      username,
      title,
      message,
      read: false,
      date: new Date().toLocaleString()
    };
    saveNotifications([newNotification, ...current]);
  };
  const handleLogin = (u) => {
  const savedAvatar = localStorage.getItem('avatar_' + u.username);
  const userWithAvatar = savedAvatar ? { ...u, avatar: savedAvatar } : u;
  localStorage.setItem('clinicatrack_user', JSON.stringify(userWithAvatar));
  setUser(userWithAvatar);
  setActivePage('dashboard');
};

const updateAvatar = (newAvatar) => {
  const updated = { ...user, avatar: newAvatar };
  setUser(updated);
  localStorage.setItem('clinicatrack_user', JSON.stringify(updated));
  localStorage.setItem('avatar_' + user.username, newAvatar);

  // Also update students list immediately if it's a student
  setStudents(prev => prev.map(s =>
    s.name === user.name ? { ...s, avatar: newAvatar } : s
  ));
};

  const handleLogout = () => {
    localStorage.removeItem('clinicatrack_user');
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const myStudentsCount = user.role === 'Supervisor'
    ? students.filter(s => s.supervisor === user.username).length
    : students.length;
    const myRecord = students.find(s => s.name === user.name);
const pendingUsers = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]').filter(u => u.approved === false);

const approveUser = (u) => {
  const all = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
  localStorage.setItem('clinicatrack_extra_users', JSON.stringify(all.map(x => x.username === u.username ? { ...x, approved: true } : x)));
  if (u.role === 'Student' && !students.some(s => s.username === u.username)) {
    saveStudents([...students, { id: Date.now(), username: u.username, name: u.name, matric: u.matric, level: u.level, hospital: 'Not assigned', ward: 'Not assigned', supervisor: 'Not assigned', status: 'Active' }]);
  }
  alert('✅ Approved: ' + u.name);
  window.location.reload();
};

const rejectUser = (u) => {
  if (!window.confirm('Reject ' + u.name + '?')) return;
  const all = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
  localStorage.setItem('clinicatrack_extra_users', JSON.stringify(all.filter(x => x.username !== u.username)));
  window.location.reload();
};
const pendingResets = JSON.parse(localStorage.getItem('clinicatrack_password_resets') || '[]').filter(r => r.status === 'Pending');

const approveReset = (r) => {
  const savedPasswords = JSON.parse(localStorage.getItem('clinicatrack_passwords') || '{}');
  savedPasswords[r.username] = r.newPassword;
  localStorage.setItem('clinicatrack_passwords', JSON.stringify(savedPasswords));
  const all = JSON.parse(localStorage.getItem('clinicatrack_password_resets') || '[]');
  localStorage.setItem('clinicatrack_password_resets', JSON.stringify(all.map(x => x.id === r.id ? { ...x, status: 'Approved' } : x)));
  alert('✅ Password reset approved for: ' + r.name);
  window.location.reload();
};

const rejectReset = (r) => {
  if (!window.confirm('Reject password reset for ' + r.name + '?')) return;
  const all = JSON.parse(localStorage.getItem('clinicatrack_password_resets') || '[]');
  localStorage.setItem('clinicatrack_password_resets', JSON.stringify(all.map(x => x.id === r.id ? { ...x, status: 'Rejected' } : x)));
  window.location.reload();
};
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} user={user} onUpdateAvatar={updateAvatar} unreadCount={notifications.filter(n => n.username === user.username && !n.read).length}   sidebarOpen={sidebarOpen}
  setSidebarOpen={setSidebarOpen} />
      <button className="hamburger-btn no-print" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? '✕' : '☰'}</button>
      <main key={activePage} className="main-area page-enter" style={{ marginLeft: '260px', flex: 1, background: '#f8fafc', minHeight: '100vh', width: 'calc(100% - 260px)' }}>
        <Header user={user} notifications={notifications} setNotifications={saveNotifications} setActivePage={setActivePage} />
        <div style={{ padding: '15px 30px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={user.avatar} alt="profile" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #064e3b' }} />
          <div>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{user.name}</p>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Logged in as: <b>{user.username}</b> ({user.role})</p>
          </div>
        </div>
        {activePage === 'dashboard' && (
          <div className="dashboard-content">
            <div style={{ background:'linear-gradient(120deg,#0f172a,#155e75 55%,#0891b2)', color:'white', padding:'26px 28px', borderRadius:'20px', marginBottom:'14px', boxShadow:'0 18px 35px rgba(6,78,59,.30)' }}>
  <p style={{ margin:0, color:'white', opacity:.85, fontSize:'13px', letterSpacing:'1px', textTransform:'uppercase' }}>{new Date().toLocaleDateString('en-GB',{weekday:'long', day:'numeric', month:'long', year:'numeric'})}</p>
  <h2 style={{ margin:'8px 0 0', fontSize:'30px', color:'white' }}>Welcome {user.role}, {user.username} 👋</h2>
</div>
            <p>{user.role === 'Student' ? 'Here is your clinical training progress.' : user.role === 'Supervisor' ? `You have ${myStudentsCount} students assigned to you.` : 'Your clinical training management dashboard.'}</p>
            {user.role === 'Student' && myRecord && (
  <div style={{ background: '#064e3b', color: 'white', padding: '15px 20px', borderRadius: '12px', margin: '15px 0' }}>
    <b>🏥 My Posting:</b> {myRecord.hospital || myRecord.clinic} &nbsp;|&nbsp; <b>🩺 Clinic/Ward:</b> {myRecord.ward || 'Not assigned'} &nbsp;|&nbsp; <b>👩‍⚕️ Supervisor:</b> {myRecord.supervisor}
  </div>
)}
            <div className="stats-grid">
              {user.role === 'Student' ? (
                <>
                  <StatCard title="My Logbooks" value={logbooks.filter(l => l.username === user.username).length} description="Entries submitted" icon="📒" />
<StatCard title="Approved" value={logbooks.filter(l => l.username === user.username && l.status === 'Approved').length} description="Approved by supervisor" icon="✅" />
<StatCard title="Pending" value={logbooks.filter(l => l.username === user.username && l.status === 'Pending').length} description="Waiting for supervisor" icon="⏳" />
<StatCard title="Rejected" value={logbooks.filter(l => l.username === user.username && l.status === 'Rejected').length} description="For correction" icon="❌" />
                </>
              ) : (
                <>
                  <StatCard title={user.role === 'Supervisor' ? 'My Students' : 'Total Students'} value={myStudentsCount} description={user.role === 'Supervisor' ? 'Assigned to you' : 'Registered students'} icon="👨‍🎓" />
<StatCard title="Hospitals" value={hospitals.length} description="Clinical locations" icon="🏥" />
<StatCard title="Total Logbooks" value={user.role === 'Supervisor' ? logbooks.filter(l => l.supervisor === user.username).length : logbooks.length} description="Submitted logbooks" icon="📒" />
<StatCard title="Pending Reviews" value={user.role === 'Supervisor' ? logbooks.filter(l => l.supervisor === user.username && l.status === 'Pending').length : logbooks.filter(l => l.status === 'Pending').length} description="Awaiting approval" icon="📋" />
                </>
              )}
            </div>
            {user.role === 'Admin' && pendingUsers.length > 0 && (
  <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', padding:'15px', borderRadius:'12px', margin:'15px 0' }}>
    <h3 style={{ marginTop:0 }}>⏳ Pending Approvals ({pendingUsers.length})</h3>
    {pendingUsers.map(u => (
      <div key={u.username} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'white', padding:'10px', borderRadius:'8px', marginBottom:'8px' }}>
        <span><b>{u.name}</b> ({u.role})<br/><small>{u.username} {u.role==='Student' ? `• ${u.matric} • ${u.level}` : `• ${u.hospital}`}</small></span>
        <span>
          <button onClick={()=>approveUser(u)} style={{ background:'#16a34a', color:'white', border:'none', padding:'8px 14px', borderRadius:'6px', cursor:'pointer', marginRight:'6px' }}>✅ Approve</button>
          <button onClick={()=>rejectUser(u)} style={{ background:'#dc2626', color:'white', border:'none', padding:'8px 14px', borderRadius:'6px', cursor:'pointer' }}>Reject</button>
        </span>
      </div>
    ))}
  </div>
)}
{user.role === 'Admin' && pendingResets.length > 0 && (
  <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', padding:'15px', borderRadius:'12px', margin:'15px 0' }}>
    <h3 style={{ marginTop:0 }}>🔑 Password Reset Requests ({pendingResets.length})</h3>
    {pendingResets.map(r => (
      <div key={r.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'white', padding:'10px', borderRadius:'8px', marginBottom:'8px' }}>
        <span><b>{r.name}</b> ({r.role})<br/><small>{r.username} • {r.date}</small></span>
        <span>
          <button onClick={()=>approveReset(r)} style={{ background:'#16a34a', color:'white', border:'none', padding:'8px 14px', borderRadius:'6px', cursor:'pointer', marginRight:'6px' }}>✅ Approve</button>
          <button onClick={()=>rejectReset(r)} style={{ background:'#dc2626', color:'white', border:'none', padding:'8px 14px', borderRadius:'6px', cursor:'pointer' }}>Reject</button>
        </span>
      </div>
    ))}
  </div>
)}
            <AttendanceChart user={user} students={students} attendance={attendance} />
            <RecentActivities user={user} />
          </div>
        )}
        {activePage === 'students' && <Students user={user} students={students} setStudents={saveStudents} hospitals={hospitals} logbooks={logbooks} attendance={attendance} assessments={assessments} addNotification={addNotification} />}
        {activePage === 'placements' && <Placements user={user} hospitals={hospitals} setHospitals={saveHospitals} students={students} />}
       {activePage === 'attendance' && <Attendance user={user} students={students} attendance={attendance} setAttendance={saveAttendance} addNotification={addNotification} />}
        {activePage === 'logbooks' && <Logbooks user={user} students={students} logbooks={logbooks} setLogbooks={saveLogbooks} addNotification={addNotification} />}
        {activePage === 'assessments' && <Assessments user={user} students={students} assessments={assessments} setAssessments={saveAssessments} addNotification={addNotification} />}
        {activePage === 'supervisors' && <Supervisors user={user} />}
        {activePage === 'reports' && <Reports user={user} students={students} hospitals={hospitals} logbooks={logbooks} attendance={attendance} assessments={assessments} />}
        {activePage === 'inbox' && <Inbox user={user} students={students} notifications={notifications} setNotifications={saveNotifications} />}
      </main>
    </div>
  );
}

export default App;