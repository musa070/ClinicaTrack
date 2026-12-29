import { useState } from 'react';
function Logbooks({ user, students, logbooks, setLogbooks, addNotification }) {
  const [form, setForm] = useState({ title: '', description: '' });
const [editingId, setEditingId] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
const [comments, setComments] = useState({});
  const downloadLogbooks = () => {
    let data = logbooks;
    if (user.role === 'Supervisor') data = data.filter(l => l.supervisor === user.username);
    if (fromDate) data = data.filter(l => l.date >= fromDate);
    if (toDate) data = data.filter(l => l.date <= toDate);
    if (!data.length) return alert('No logbooks found in this date range');
    const rows = [['Student', 'Username', 'Date', 'Title', 'Description', 'Status', 'Supervisor'], ...data.map(l => [l.student, l.username, l.date, l.title, l.description, l.status, l.supervisor])];
    const csv = rows.map(r => r.map(c => `"${String(c ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `logbooks_${fromDate || 'all'}_to_${toDate || 'all'}.csv`;
    a.click();
  };
  const myRecord = students.find(s => s.name === user.name);
  const mySupervisor = myRecord?.supervisor || 'mrs.bello';

  let visible = logbooks;
  if (user.role === 'Student') visible = logbooks.filter(l => l.username === user.username);
  if (user.role === 'Supervisor') visible = logbooks.filter(l => l.supervisor === user.username);

  const submit = () => {
        if (editingId) {
      const updated = logbooks.map(l =>
        l.id === editingId
          ? { ...l, ...form, status: 'Pending', feedback: '', comment: '' }
          : l
      );
      setLogbooks(updated);
      setEditingId(null);
      setForm({ title: '', description: '', date: new Date().toISOString().slice(0, 10) });
      alert('Logbook corrected and sent again for approval');
      return;
    }
    if (!form.title) return alert('Enter logbook title');
    const newLog = {
      id: Date.now(),
      student: user.name,
      username: user.username,
      supervisor: mySupervisor,
      title: form.title,
      description: form.description,
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending'
    };
    setLogbooks([newLog, ...logbooks]);
    setForm({ title: '', description: '' });
    alert('Submitted to your supervisor: ' + mySupervisor);
  };

    const updateStatus = (id, status) => {
    const log = logbooks.find(l => l.id === id);
    const feedback = (comments[id] || '').trim();
    if (status === 'Rejected' && !feedback) return alert('Write a comment first: tell the student what to correct');
    setLogbooks(logbooks.map(l => l.id === id ? { ...l, status, feedback, reviewedBy: user.name, reviewedAt: new Date().toISOString().slice(0, 10) } : l));
    if (addNotification && log) {
      addNotification(log.username, status === 'Approved' ? '✅ Logbook Approved' : '❌ Logbook Returned', `Your logbook "${log.title}" was ${status === 'Approved' ? 'approved' : 'returned for correction'} by ${user.name}.${feedback ? ' Comment: ' + feedback : ''}`);
    }
    alert(status === 'Approved' ? '✅ Approved' : '↩️ Returned to student');
  };

  return (
    <div style={{ padding: '30px' }}>
      <h2>📒 {user.role === 'Student' ? 'My Logbook' : user.role === 'Supervisor' ? 'Logbooks From My Students' : 'All Logbooks'}</h2>
      <p style={{ color: '#64748b' }}>
        {user.role === 'Student'
          ? 'Your logbooks go to: ' + mySupervisor
          : 'Pending: ' + visible.filter(l => l.status === 'Pending').length + ' | Approved: ' + visible.filter(l => l.status === 'Approved').length + ' | Rejected: ' + visible.filter(l => l.status === 'Rejected').length}
      </p>
            {user.role !== 'Student' && (
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', background: 'white', padding: '15px', borderRadius: '10px', margin: '15px 0' }}>
          <b>Download:</b>
          <label>From <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></label>
          <label>To <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></label>
          <button onClick={downloadLogbooks} style={{ background: '#064e3b', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>⬇️ Download Logbooks</button>
        </div>
      )}

      {user.role === 'Student' && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', margin: '15px 0' }}>
          <h3>Submit New Logbook</h3>
          <input placeholder="Title e.g. Medical Ward - Vital Signs" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
          <textarea placeholder="What did you do today?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box', minHeight: '80px' }} />
          <button onClick={submit} style={{ background: '#064e3b', color: 'white', border: 'none', padding: '11px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Submit to Supervisor</button>
        </div>
      )}

      {visible.length === 0 && <p style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>No logbooks yet.</p>}

      {visible.map(l => (
        <div key={l.id} style={{ background: 'white', padding: '18px', borderRadius: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <b>{l.title}</b>
              <p style={{ margin: '5px 0', color: '#475569', fontSize: '14px' }}>{l.description}</p>
              <small style={{ color: '#94a3b8' }}>{l.student} • {l.date} • Supervisor: {l.supervisor}</small>
            </div>
            <span style={{ background: l.status === 'Approved' ? '#dcfce7' : l.status === 'Rejected' ? '#fee2e2' : '#fef9c3', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', height: 'fit-content' }}>
              {l.status === 'Rejected' ? 'Rejected for Correction' : l.status}
            </span>
          </div>
                    {(l.feedback || l.comment) && (
            <p style={{ background:'#fef2f2', color:'#991b1b', padding:'10px', borderRadius:'8px', fontSize:'14px' }}>
              Supervisor: {l.feedback || l.comment}
            </p>
          )}

          {user.role === 'Student' && l.status === 'Rejected' && (
            <button
              onClick={() => {
                setEditingId(l.id);
                setForm({ title: l.title, description: l.description, date: l.date });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{ background:'#d97706', color:'white', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', marginTop:'10px' }}
            >
              ✏️ Correct & Send Again
            </button>
          )}

          {(user.role === 'Supervisor' || user.role === 'Admin') && l.status === 'Pending' && (
  <div style={{ marginTop: '12px' }}>
    <textarea placeholder="Supervisor comment e.g. Good work / Add the patient's vital signs and send again" value={comments[l.id] || ''} onChange={e => setComments({ ...comments, [l.id]: e.target.value })} style={{ width:'100%', padding:'11px', borderRadius:'8px', border:'1px solid #cbd5e1', boxSizing:'border-box', minHeight:'65px', marginBottom:'8px' }} />
    <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
      <button onClick={() => updateStatus(l.id, 'Approved')} style={{ background:'#16a34a', color:'white', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>✅ Approve</button>
      <button onClick={() => updateStatus(l.id, 'Rejected')} style={{ background:'#dc2626', color:'white', border:'none', padding:'9px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>↩️ Return for Correction</button>
    </div>
  </div>
)}
        </div>
      ))}
    </div>
  );
}

export default Logbooks;