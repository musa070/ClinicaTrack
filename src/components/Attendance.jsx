import { useState } from 'react';
function Attendance({ user, students, attendance, setAttendance, addNotification }) {
  const today = new Date().toISOString().slice(0, 10);
    const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const downloadAttendance = () => {
    let data = attendance;
    if (user.role === 'Supervisor') data = data.filter(a => a.supervisor === user.username);
    if (fromDate) data = data.filter(a => a.date >= fromDate);
    if (toDate) data = data.filter(a => a.date <= toDate);
    if (!data.length) return alert('No attendance found in this date range');
    const rows = [['Student', 'Username', 'Date', 'Status', 'Supervisor', 'Hospital', 'Ward'], ...data.map(a => [a.student, a.username, a.date, a.status, a.supervisor, a.hospital || '', a.ward || ''])];
    const csv = rows.map(r => r.map(c => `"${String(c ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `attendance_${fromDate || 'all'}_to_${toDate || 'all'}.csv`;
    a.click();
  };

  let visibleStudents = students;
  if (user.role === 'Supervisor') visibleStudents = students.filter(s => s.supervisor === user.username);
  if (user.role === 'Student') visibleStudents = students.filter(s => s.name === user.name);

  const mark = (student, status) => {
    const others = attendance.filter(a => !(a.username === (student.username || student.name.split(' ')[0].toLowerCase()) && a.date === today));
    const record = {
      id: Date.now(),
      student: student.name,
      username: student.username || student.name.split(' ')[0].toLowerCase(),
      supervisor: student.supervisor,
      hospital: student.hospital || student.clinic,
      ward: student.ward || '',
      date: today,
      status
    };
    setAttendance([record, ...others]);
    if (addNotification) addNotification(record.username, '✅ Attendance Marked', `You were marked ${status} on ${today} by ${user.name}.`);
  };

  const getToday = (student) => {
    const username = student.username || student.name.split(' ')[0].toLowerCase();
    return attendance.find(a => a.username === username && a.date === today);
  };
  const getPercent = (student) => {
    const username = student.username || student.name.split(' ')[0].toLowerCase();
    const records = attendance.filter(a => a.username === username);
    const present = records.filter(a => a.status === 'Present').length;
    return { total: records.length, present, percent: records.length ? Math.round((present / records.length) * 100) : null };
  };
  const lowStudents = visibleStudents.map(s => ({ s, ...getPercent(s) })).filter(x => x.percent !== null && x.percent < 75);
  const myRecords = user.role === 'Student'
    ? attendance.filter(a => a.username === user.username)
    : attendance.filter(a => visibleStudents.some(s => s.name === a.student));

  const presentCount = myRecords.filter(a => a.status === 'Present').length;
  const percent = myRecords.length ? Math.round((presentCount / myRecords.length) * 100) : 0;

  return (
    <div style={{ padding: '30px' }}>
      <h2>✅ {user.role === 'Student' ? 'My Attendance' : 'Attendance Roll Call'}</h2>
      <p style={{ color: '#64748b' }}>
        {user.role === 'Student'
          ? 'Only your supervisor can mark you. You can view it here.'
          : 'Mark your students Present or Absent for today: ' + today}
      </p>
            {user.role !== 'Student' && (
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', background: 'white', padding: '15px', borderRadius: '10px', margin: '15px 0' }}>
          <b>Download:</b>
          <label>From <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} /></label>
          <label>To <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} /></label>
          <button onClick={downloadAttendance} style={{ background: '#064e3b', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>⬇️ Download Attendance</button>
        </div>
      )}
      <p><b>Present:</b> {presentCount} / {myRecords.length} &nbsp; <b>({percent}%)</b></p>
      {lowStudents.length > 0 && (
        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', color:'#991b1b', padding:'14px 16px', borderRadius:'12px', margin:'12px 0' }}>
          <b>⚠️ Attendance Warning: {lowStudents.length} student(s) below 75%</b>
          {lowStudents.map(x => <div key={x.s.id} style={{ fontSize:'14px', marginTop:'5px' }}>• {x.s.name}: <b>{x.percent}%</b> ({x.present}/{x.total} present)</div>)}
        </div>
      )}
      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', marginTop: '15px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: '#064e3b', color: 'white', textAlign: 'left' }}>
              <th style={{ padding: '14px' }}>Student</th>
              <th style={{ padding: '14px' }}>Hospital / Ward</th>
              <th style={{ padding: '14px' }}>Today</th>
              <th style={{ padding: '14px' }}>Attendance %</th>
              {(user.role === 'Supervisor' || user.role === 'Admin') && <th style={{ padding: '14px' }}>Roll Call</th>}
            </tr>
          </thead>
          <tbody>
            {visibleStudents.map(s => {
              const rec = getToday(s);
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px', fontWeight: 'bold' }}>{s.name}<br/><small style={{ color:'#64748b' }}>{s.regNo}</small></td>
                  <td style={{ padding: '14px' }}>{s.hospital || s.clinic}<br/><small style={{ color:'#64748b' }}>{s.ward || ''}</small></td>
                  <td style={{ padding: '14px' }}>
                    {rec ? <span style={{ background: rec.status === 'Present' ? '#dcfce7' : '#fee2e2', padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12px' }}>{rec.status}</span> : <span style={{ color:'#94a3b8' }}>Not marked</span>}
                  </td>
                  <td style={{ padding: '14px' }}>
  {(() => { const p = getPercent(s); return p.percent === null ? <span style={{ color:'#94a3b8' }}>No record</span> : <span style={{ background: p.percent < 75 ? '#fee2e2' : '#dcfce7', color: p.percent < 75 ? '#991b1b' : '#166534', padding:'6px 12px', borderRadius:'20px', fontWeight:'bold', fontSize:'12px' }}>{p.percent < 75 ? '⚠️ ' : ''}{p.percent}% ({p.present}/{p.total})</span>; })()}
</td>
                  {(user.role === 'Supervisor' || user.role === 'Admin') && (
                    <td style={{ padding: '14px' }}>
                      <button onClick={() => mark(s, 'Present')} style={{ background:'#16a34a', color:'white', border:'none', padding:'8px 14px', borderRadius:'7px', cursor:'pointer', fontWeight:'bold', marginRight:'6px' }}>Present</button>
                      <button onClick={() => mark(s, 'Absent')} style={{ background:'#dc2626', color:'white', border:'none', padding:'8px 14px', borderRadius:'7px', cursor:'pointer', fontWeight:'bold' }}>Absent</button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 style={{ marginTop:'25px' }}>History</h3>
      {myRecords.length === 0 && <p style={{ background:'white', padding:'15px', borderRadius:'10px' }}>No attendance marked yet.</p>}
      {myRecords.map(a => (
        <div key={a.id} style={{ background:'white', padding:'12px 15px', borderRadius:'10px', marginBottom:'8px', display:'flex', justifyContent:'space-between' }}>
          <span>{a.student} • {a.date} • {a.hospital} {a.ward}</span>
          <b style={{ color: a.status === 'Present' ? '#16a34a' : '#dc2626' }}>{a.status}</b>
        </div>
      ))}
    </div>
  );
}

export default Attendance;