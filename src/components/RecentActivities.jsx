function RecentActivities({ user }) {
  const allActivities = [
    { id: 1, text: 'Aisha Musa submitted logbook - Medical Ward', time: '10 mins ago', username: 'aisha', supervisor: 'mrs.bello' },
    { id: 2, text: 'John Eze marked Present - Surgical Ward', time: '25 mins ago', username: 'john', supervisor: 'mrs.bello' },
    { id: 3, text: 'Fatima Ali submitted logbook - Paediatric Ward', time: '1 hour ago', username: 'fatima', supervisor: 'mr.okafor' },
    { id: 4, text: 'Emeka Obi assessed - Score 72/100', time: '2 hours ago', username: 'emeka', supervisor: 'mr.okafor' },
    { id: 5, text: 'Admin added new student Musa Yahya', time: '3 hours ago', username: 'admin', supervisor: 'admin' },
  ];

  let visible = allActivities;
  if (user?.role === 'Student') {
    visible = allActivities.filter(a => a.username === user.username);
  } else if (user?.role === 'Supervisor') {
    visible = allActivities.filter(a => a.supervisor === user.username);
  }

  const iconFor = (t) => t.includes('logbook') ? '📒' : t.includes('Present') ? '✅' : t.includes('assessed') ? '📝' : '👤';

  return (
    <div style={{ background:'white', padding:'22px', borderRadius:'18px', marginTop:'20px', border:'1px solid #e2e8f0', boxShadow:'0 10px 25px rgba(15,23,42,.07)' }}>
      <h3 style={{ margin:'0 0 16px', color:'#064e3b', fontSize:'18px' }}>
        {user?.role === 'Student' ? '📋 My Recent Activities' : user?.role === 'Supervisor' ? '📋 Recent Activities - My Students' : '📋 Recent Activities'}
      </h3>
      {visible.length === 0 ? (
        <p style={{ color:'#64748b', fontSize:'14px' }}>No recent activities for you yet.</p>
      ) : (
        visible.map(a => (
          <div key={a.id} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 10px', borderRadius:'12px', fontSize:'14px' }}>
            <span style={{ width:'40px', height:'40px', flexShrink:0, borderRadius:'50%', background:'#ecfdf5', border:'1px solid #a7f3d0', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px' }}>{iconFor(a.text)}</span>
            <span style={{ flex:1 }}>{a.text}</span>
            <span style={{ color:'#047857', background:'#ecfdf5', padding:'4px 10px', borderRadius:'99px', fontSize:'12px', fontWeight:'bold', whiteSpace:'nowrap' }}>{a.time}</span>
          </div>
        ))
      )}
    </div>
  );
}
export default RecentActivities;