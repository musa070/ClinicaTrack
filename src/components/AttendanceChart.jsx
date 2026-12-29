function AttendanceChart({ user, students = [], attendance = [] }) {
  let records = attendance;
  if (user?.role === 'Student') {
    records = attendance.filter(a => a.username === user.username);
  } else if (user?.role === 'Supervisor') {
    const mine = students.filter(s => s.supervisor === user.username).map(s => s.username);
    records = attendance.filter(a => mine.includes(a.username));
  }

  const data = [
    { label: 'Present', icon: '✅', count: records.filter(a => a.status === 'Present').length, color: '#059669' },
    { label: 'Late', icon: '⏰', count: records.filter(a => a.status === 'Late').length, color: '#d97706' },
    { label: 'Absent', icon: '❌', count: records.filter(a => a.status === 'Absent').length, color: '#dc2626' },
  ];
  const max = Math.max(...data.map(d => d.count), 1);
  const total = records.length;
  const percent = total ? Math.round((data[0].count / total) * 100) : 0;

  return (
    <div style={{ background:'white', padding:'22px', borderRadius:'18px', marginTop:'20px', border:'1px solid #e2e8f0', boxShadow:'0 10px 25px rgba(15,23,42,.07)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'8px' }}>
        <h3 style={{ margin:0, color:'#064e3b', fontSize:'18px' }}>📊 Attendance Overview</h3>
        <span style={{ background:'#ecfdf5', color:'#047857', padding:'6px 14px', borderRadius:'99px', fontWeight:'bold', fontSize:'13px' }}>{percent}% present</span>
      </div>

      {total === 0 ? (
        <p style={{ color:'#64748b', fontSize:'14px', marginBottom:0 }}>No attendance marked yet. Mark attendance and the chart will appear here.</p>
      ) : (
        <div style={{ display:'flex', alignItems:'flex-end', gap:'28px', height:'190px', padding:'24px 10px 0' }}>
          {data.map(d => (
            <div key={d.label} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', height:'100%' }}>
              <b style={{ color:d.color, fontSize:'20px' }}>{d.count}</b>
              <div style={{ width:'100%', maxWidth:'90px', height:`${Math.max((d.count / max) * 120, 6)}px`, background:d.color, borderRadius:'12px 12px 0 0', marginTop:'6px' }}></div>
              <span style={{ marginTop:'10px', fontSize:'13px', fontWeight:'bold', color:'#475569' }}>{d.icon} {d.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AttendanceChart;