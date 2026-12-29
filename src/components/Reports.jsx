function Reports({ user, students, hospitals, logbooks, attendance, assessments }) {
  let visibleStudents = students;
  if (user.role === 'Supervisor') visibleStudents = students.filter(s => s.supervisor === user.username);
  if (user.role === 'Student') visibleStudents = students.filter(s => (s.username || s.name.split(' ')[0].toLowerCase()) === user.username);

  const getReport = (s) => {
    const username = s.username || s.name.split(' ')[0].toLowerCase();
    const att = attendance.filter(a => a.username === username);
    const present = att.filter(a => a.status === 'Present').length;
    const late = att.filter(a => a.status === 'Late').length;
    const absent = att.filter(a => a.status === 'Absent').length;
    const percent = att.length ? Math.round(((present + late) / att.length) * 100) : 0;
    const logs = logbooks.filter(l => l.username === username || l.student === s.name);
    const approved = logs.filter(l => l.status === 'Approved').length;
    const myAssessments = assessments.filter(a => a.username === username);
    const latest = myAssessments[0];
    return { present, late, absent, percent, logs: logs.length, approved, latest };
  };
  const downloadCSV = () => {
    const rows = [
      ['Student','Reg No','Level','Hospital','Ward','Attendance %','Present','Late','Absent','Logbooks','Approved','Assessment'],
      ...visibleStudents.map(s => {
        const r = getReport(s);
        return [s.name, s.regNo || '', s.level || '', s.hospital || s.clinic || '', s.ward || '', r.percent, r.present, r.late, r.absent, r.logs, r.approved, r.latest ? `${r.latest.total}/100 Grade ${r.latest.grade}` : 'Not assessed'];
      })
    ];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type:'text/csv' }));
    link.download = 'ClinicaTrack-Report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div style={{ padding: '30px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap' }}>
        <div>
          <h2>📊 Reports</h2>
          <p style={{ color:'#64748b' }}>ClinicaTrack Student Performance Report • {new Date().toISOString().slice(0,10)}</p>
        </div>
        <div className="no-print" style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
          <button onClick={downloadCSV} style={{ background:'#0ea5e9', color:'white', border:'none', padding:'11px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>⬇️ Download Excel</button>
          <button onClick={() => window.print()} style={{ background:'#064e3b', color:'white', border:'none', padding:'11px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold' }}>🖨️ Print / Save PDF</button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'15px', margin:'20px 0' }}>
        <div style={{ background:'white', padding:'20px', borderRadius:'12px' }}><h2>{visibleStudents.length}</h2><p>Students</p></div>
        <div style={{ background:'white', padding:'20px', borderRadius:'12px' }}><h2>{hospitals.length}</h2><p>Hospitals</p></div>
        <div style={{ background:'white', padding:'20px', borderRadius:'12px' }}><h2>{logbooks.length}</h2><p>Logbooks</p></div>
        <div style={{ background:'white', padding:'20px', borderRadius:'12px' }}><h2>{assessments.length}</h2><p>Assessments</p></div>
      </div>

      <div style={{ background:'white', padding:'20px', borderRadius:'12px', overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'14px' }}>
          <thead>
            <tr style={{ background:'#064e3b', color:'white', textAlign:'left' }}>
              <th style={{ padding:'12px' }}>Student</th>
              <th style={{ padding:'12px' }}>Reg No</th>
              <th style={{ padding:'12px' }}>Hospital / Clinic</th>
              <th style={{ padding:'12px' }}>Attendance</th>
              <th style={{ padding:'12px' }}>Logbooks</th>
              <th style={{ padding:'12px' }}>Assessment</th>
            </tr>
          </thead>
          <tbody>
            {visibleStudents.map(s => {
              const r = getReport(s);
              return (
                <tr key={s.id} style={{ borderBottom:'1px solid #e2e8f0' }}>
                  <td style={{ padding:'12px' }}><b>{s.name}</b><br/><small>{s.level} Level</small></td>
                  <td style={{ padding:'12px' }}>{s.regNo}</td>
                  <td style={{ padding:'12px' }}>{s.hospital}<br/><small>{s.clinic}</small></td>
                  <td style={{ padding:'12px' }}><b>{r.percent}%</b><br/><small>P:{r.present} L:{r.late} A:{r.absent}</small></td>
                  <td style={{ padding:'12px' }}>{r.logs} total<br/><small>{r.approved} approved</small></td>
                  <td style={{ padding:'12px' }}>{r.latest ? <b>{r.latest.total}/100 Grade {r.latest.grade}</b> : 'Not assessed'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visibleStudents.length === 0 && <p>No students found.</p>}
      </div>
    </div>
  );
}

export default Reports;