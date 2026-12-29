import { useState } from 'react';

function Supervisors({ user }) {
  const [supervisors, setSupervisors] = useState([
    { id: 1, name: 'Mrs. Bello', username: 'mrs.bello', email: 'bello@econs.edu.ng', clinic: 'General Hospital', students: 2 },
    { id: 2, name: 'Mr. Okafor', username: 'mr.okafor', email: 'okafor@econs.edu.ng', clinic: 'Federal Medical Centre', students: 2 },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', email: '', clinic: 'General Hospital' });

  const handleAdd = (e) => {
    e.preventDefault();
    setSupervisors([...supervisors, { ...form, id: Date.now(), students: 0 }]);
    setShowAdd(false);
    setForm({ name: '', username: '', email: '', clinic: 'General Hospital' });
    alert(`Supervisor ${form.name} added! Now add them to database.js to allow login.`);
  };

  // If Supervisor logs in, he sees ONLY himself
  const visible = user?.role === 'Supervisor'
    ? supervisors.filter(s => s.username === user.username)
    : supervisors;

  return (
    <div style={{ padding: '20px 30px' }}>
      <h2>👩‍⚕️ Supervisors {user?.role === 'Supervisor' && '- My Profile'}</h2>
      {user?.role === 'Supervisor' && <p style={{ color: '#64748b', fontSize: '13px' }}>You only see your own information.</p>}

      {user?.role === 'Admin' && (
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: '#064e3b', color: 'white', padding: '10px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer', margin: '15px 0' }}>+ Add Supervisor</button>
      )}

      {showAdd && user?.role === 'Admin' && (
        <form onSubmit={handleAdd} style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
          <input placeholder="Full Name e.g Mrs. Amina" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }} />
          <input placeholder="Username e.g mrs.amina (for login)" required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }} />
          <input placeholder="Email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }} />
          <select value={form.clinic} onChange={e => setForm({ ...form, clinic: e.target.value })} style={{ padding: '10px', borderRadius: '8px' }}><option>General Hospital</option><option>Federal Medical Centre</option><option>Primary Health Centre</option></select>
          <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>After adding here, also add this supervisor to <b>src/data/database.js</b> with password <b>sup123</b> so they can login.</p>
          <button style={{ background: '#064e3b', color: 'white', padding: '11px', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Save Supervisor</button>
        </form>
      )}

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead><tr style={{ background: '#f8fafc' }}><th style={{ padding: '12px', textAlign: 'left' }}>Name</th><th style={{ padding: '12px', textAlign: 'left' }}>Username</th><th style={{ padding: '12px', textAlign: 'left' }}>Email</th><th style={{ padding: '12px', textAlign: 'left' }}>Clinic</th></tr></thead>
          <tbody>
            {visible.map(s => (
              <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{s.name}</td><td style={{ padding: '12px' }}>{s.username}</td><td style={{ padding: '12px' }}>{s.email}</td><td style={{ padding: '12px' }}>{s.clinic}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default Supervisors;