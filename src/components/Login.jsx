import { useState } from 'react';
import { USERS } from '../data/database';

function Login({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Admin');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reg, setReg] = useState({ name:'', username:'', password:'', role:'Student', matric:'', level:'ND I', hospital:'' });
  const [reset, setReset] = useState({ username:'', newPassword:'', confirm:'' });

  const allUsers = () => [...USERS, ...JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]')];

  const handleLogin = (e) => {
    e.preventDefault();
    const savedPasswords = JSON.parse(localStorage.getItem('clinicatrack_passwords') || '{}');
    const found = allUsers().find(u => u.username === username.trim().toLowerCase() && (savedPasswords[u.username] || u.password) === password);
    if (!found) return setError('❌ Invalid username or password.');
    if (found.approved === false) return setError('⏳ Your account is waiting for Admin approval.');
    onLogin(found);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const extraUsers = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
    const uname = reg.username.trim().toLowerCase();
    if (allUsers().some(u => u.username === uname)) return setError('❌ Username already taken. Choose another.');
    const newUser = { ...reg, id: Date.now(), username: uname, approved: false };
    localStorage.setItem('clinicatrack_extra_users', JSON.stringify([...extraUsers, newUser]));
    setError(''); setSuccess('✅ Registration sent! Wait for Admin approval, then login.');
    setMode('login');
  };

   const handleReset = (e) => {
    e.preventDefault();
    const uname = reset.username.trim().toLowerCase();
    if (!allUsers().some(u => u.username === uname)) return setError('❌ Username not found.');
    if (reset.newPassword.length < 4) return setError('❌ Password must be at least 4 characters.');
    if (reset.newPassword !== reset.confirm) return setError('❌ Passwords do not match.');
    const requests = JSON.parse(localStorage.getItem('clinicatrack_password_resets') || '[]');
    if (requests.some(r => r.username === uname && r.status === 'Pending')) return setError('⏳ You already have a reset request waiting for Admin approval.');
    const user = allUsers().find(u => u.username === uname);
    requests.push({ id: Date.now(), username: uname, name: user.name, role: user.role, newPassword: reset.newPassword, status: 'Pending', date: new Date().toLocaleString() });
    localStorage.setItem('clinicatrack_password_resets', JSON.stringify(requests));
    setError(''); setSuccess('✅ Reset request sent! Wait for Admin approval, then login with your new password.');
    setUsername(uname); setPassword(''); setMode('login');
  };

  const quickLogin = (u) => { setUsername(u.username); setPassword(u.password); setRole(u.role); setError(''); };
  const input = { padding:'13px 14px', borderRadius:'11px', border:'1px solid #cbd5e1', width:'100%', boxSizing:'border-box', fontSize:'14px', background:'#f8fafc' };
  const btn = { background:'linear-gradient(90deg,#064e3b,#059669)', color:'white', padding:'14px', border:'none', borderRadius:'11px', fontWeight:'bold', cursor:'pointer', fontSize:'15px', boxShadow:'0 10px 22px rgba(6,78,59,.3)' };
  const link = { color:'#064e3b', cursor:'pointer', fontWeight:'bold' };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'radial-gradient(circle at top left,#059669 0,transparent 38%),radial-gradient(circle at bottom right,#0ea5e9 0,transparent 35%),linear-gradient(135deg,#022c22,#064e3b 55%,#047857)', padding:'20px' }}>
      <div style={{ background:'rgba(255,255,255,.97)', padding:'36px 32px', borderRadius:'24px', width:'100%', maxWidth:'440px', boxShadow:'0 30px 70px rgba(0,0,0,.38)', border:'1px solid rgba(255,255,255,.5)' }}>
        <div style={{ width:'72px', height:'72px', margin:'0 auto 12px', background:'linear-gradient(135deg,#064e3b,#10b981)', borderRadius:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'36px', boxShadow:'0 14px 30px rgba(6,78,59,.35)' }}>🏥</div>
        <h2 style={{ textAlign:'center', margin:0, fontSize:'30px', color:'#064e3b', letterSpacing:'-.5px' }}>ClinicaTrack</h2>
        <p style={{ textAlign:'center', color:'#64748b', fontSize:'13px' }}>Clinical Experience Tracker - ECONS</p>
        {error && <div style={{ background:'#fee2e2', color:'#991b1b', padding:'10px', borderRadius:'8px', fontSize:'13px', margin:'15px 0' }}>{error}</div>}
        {success && <div style={{ background:'#dcfce7', color:'#166534', padding:'10px', borderRadius:'8px', fontSize:'13px', margin:'15px 0' }}>{success}</div>}

        {mode === 'login' && (
          <>
          <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:'12px', marginTop:'15px' }}>
            <select value={role} onChange={e=>setRole(e.target.value)} style={input}>
              <option>Admin</option><option>Supervisor</option><option>Student</option>
            </select>
            <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} style={input} required />
            <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={input} required />
            <button style={btn}>Login</button>
          </form>
          <p style={{ textAlign:'center', fontSize:'14px', margin:'14px 0 0' }}><span onClick={()=>{setMode('forgot');setError('');setSuccess('')}} style={link}>Forgot password?</span></p>
          <p style={{ textAlign:'center', fontSize:'14px' }}>New Student or Supervisor? <span onClick={()=>{setMode('register');setError('')}} style={link}>Register here</span></p>
          <div style={{ marginTop:'20px', background:'#f8fafc', padding:'12px', borderRadius:'8px', fontSize:'12px' }}>
            <b>Demo Accounts (Click to fill):</b><br />
            {USERS.map(u => <div key={u.username} onClick={()=>quickLogin(u)} style={{ cursor:'pointer', padding:'5px 0', borderBottom:'1px solid #eee' }}>{u.role}: <b>{u.username}</b> / {u.password} - {u.name}</div>)}
          </div>
          </>
        )}

        {mode === 'forgot' && (
          <>
          <h3 style={{ textAlign:'center', color:'#064e3b' }}>Reset Password</h3>
          <form onSubmit={handleReset} style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
            <input placeholder="Your Username" value={reset.username} onChange={e=>setReset({...reset,username:e.target.value})} style={input} required />
            <input type="password" placeholder="New Password" value={reset.newPassword} onChange={e=>setReset({...reset,newPassword:e.target.value})} style={input} required />
            <input type="password" placeholder="Confirm New Password" value={reset.confirm} onChange={e=>setReset({...reset,confirm:e.target.value})} style={input} required />
            <button style={btn}>Reset Password</button>
          </form>
          <p style={{ textAlign:'center', fontSize:'14px' }}>Remember it? <span onClick={()=>{setMode('login');setError('')}} style={link}>Login here</span></p>
          </>
        )}

        {mode === 'register' && (
          <>
          <form onSubmit={handleRegister} style={{ display:'flex', flexDirection:'column', gap:'12px', marginTop:'15px' }}>
            <select value={reg.role} onChange={e=>setReg({...reg,role:e.target.value})} style={input}>
              <option>Student</option><option>Supervisor</option>
            </select>
            <input placeholder="Full Name" value={reg.name} onChange={e=>setReg({...reg,name:e.target.value})} style={input} required />
            <input placeholder="Username (no spaces)" value={reg.username} onChange={e=>setReg({...reg,username:e.target.value})} style={input} required />
            <input type="password" placeholder="Create Password" value={reg.password} onChange={e=>setReg({...reg,password:e.target.value})} style={input} required />
            {reg.role === 'Student' ? (
              <>
              <input placeholder="Matric No e.g. ECONS/ND/001" value={reg.matric} onChange={e=>setReg({...reg,matric:e.target.value})} style={input} required />
              <select value={reg.level} onChange={e=>setReg({...reg,level:e.target.value})} style={input}>
                <option>ND I</option><option>ND II</option><option>HND I</option><option>HND II</option>
              </select>
              </>
            ) : (
              <input placeholder="Hospital e.g. Barau Dikko" value={reg.hospital} onChange={e=>setReg({...reg,hospital:e.target.value})} style={input} required />
            )}
            <button style={btn}>Register</button>
          </form>
          <p style={{ textAlign:'center', fontSize:'14px' }}>Already registered? <span onClick={()=>{setMode('login');setError('')}} style={link}>Login here</span></p>
          </>
        )}
      </div>
    </div>
  );
}
export default Login;