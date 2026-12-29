import { useState } from 'react';

function Assessments({ user, students, assessments, setAssessments }) {
  let visibleStudents = students;
  if (user.role === 'Supervisor') visibleStudents = students.filter(s => s.supervisor === user.username);

  const [form, setForm] = useState({ username: '', practical: '', theory: '', attitude: '', comment: '' });

  const save = () => {
    if (!form.username) return alert('Select a student');
    const student = students.find(s => (s.username || s.name.split(' ')[0].toLowerCase()) === form.username);
    const practical = Number(form.practical) || 0;
    const theory = Number(form.theory) || 0;
    const attitude = Number(form.attitude) || 0;
    const total = Math.round((practical + theory + attitude) / 3);
    const grade = total >= 70 ? 'A' : total >= 60 ? 'B' : total >= 50 ? 'C' : total >= 45 ? 'D' : 'F';

    const record = {
      id: Date.now(),
      student: student.name,
      username: form.username,
      supervisor: user.username,
      practical, theory, attitude, total, grade,
      comment: form.comment,
      date: new Date().toISOString().slice(0, 10)
    };
    setAssessments([record, ...assessments]);
    if (addNotification) addNotification(student.username, '📝 New Assessment', `You scored ${total}/100 (Grade ${grade}) from ${user.name}.`);
    setForm({ username: '', practical: '', theory: '', attitude: '', comment: '' });
    alert('Assessment saved for ' + student.name + ' - ' + total + '/100 Grade ' + grade);
  };

  let visible = assessments;
  if (user.role === 'Student') visible = assessments.filter(a => a.username === user.username);
  if (user.role === 'Supervisor') visible = assessments.filter(a => a.supervisor === user.username);

  const inputStyle = { width:'100%', padding:'11px', borderRadius:'8px', border:'1px solid #cbd5e1', marginBottom:'10px', boxSizing:'border-box' };

  return (
    <div style={{ padding: '30px' }}>
      <h2>📝 {user.role === 'Student' ? 'My Assessment' : 'Assess Students'}</h2>
      <p style={{ color:'#64748b' }}>{user.role === 'Student' ? 'Scores given by your supervisor.' : 'Only your assigned students are listed.'}</p>

      {(user.role === 'Supervisor' || user.role === 'Admin') && (
        <div style={{ background:'white', padding:'20px', borderRadius:'12px', margin:'15px 0' }}>
          <h3>Score a Student</h3>
          <select style={inputStyle} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}>
            <option value="">-- Select Student --</option>
            {visibleStudents.map(s => {
              const username = s.username || s.name.split(' ')[0].toLowerCase();
              return <option key={s.id} value={username}>{s.name} ({s.regNo})</option>;
            })}
          </select>
          <input style={inputStyle} type="number" min="0" max="100" placeholder="Practical Skills /100" value={form.practical} onChange={e => setForm({ ...form, practical: e.target.value })} />
          <input style={inputStyle} type="number" min="0" max="100" placeholder="Theory /100" value={form.theory} onChange={e => setForm({ ...form, theory: e.target.value })} />
          <input style={inputStyle} type="number" min="0" max="100" placeholder="Attitude /100" value={form.attitude} onChange={e => setForm({ ...form, attitude: e.target.value })} />
          <textarea style={inputStyle} placeholder="Supervisor comment" value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} />
          <button onClick={save} style={{ background:'#064e3b', color:'white', border:'none', padding:'11px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>Save Assessment</button>
        </div>
      )}

      {visible.length === 0 && <p style={{ background:'white', padding:'20px', borderRadius:'12px' }}>No assessment yet.</p>}
      {visible.map(a => (
        <div key={a.id} style={{ background:'white', padding:'18px', borderRadius:'12px', marginBottom:'12px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap' }}>
            <b>{a.student}</b>
            <span style={{ background:'#ecfdf5', color:'#064e3b', padding:'6px 14px', borderRadius:'20px', fontWeight:'bold' }}>{a.total}/100 • Grade {a.grade}</span>
          </div>
          <p style={{ fontSize:'14px', color:'#475569' }}>Practical: {a.practical} | Theory: {a.theory} | Attitude: {a.attitude}</p>
          {a.comment && <p style={{ fontSize:'14px' }}>💬 {a.comment}</p>}
          <small style={{ color:'#94a3b8' }}>{a.date} • By {a.supervisor}</small>
        </div>
      ))}
    </div>
  );
}

export default Assessments;