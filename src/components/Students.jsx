import { useState } from 'react';

function Students({ user, students, setStudents, hospitals, logbooks, attendance, assessments, addNotification }) {  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('info');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name:'', regNo:'', level:'ND I', semester:'1st Semester', session:'2025/2026', postingNo:'Posting 1', startDate:'', endDate:'', clinic:'', hospital:'', ward:'', supervisor:'mrs.bello', phone:'', username:'', password:'stu123', avatar:'' });
  const [checked, setChecked] = useState([]);
  const [filterLevel,setFilterLevel]=useState('All')
const [filterSemester,setFilterSemester]=useState('All')
const [filterWard,setFilterWard]=useState('All')
const [bulk, setBulk] = useState({ level:'ND I', semester:'1st Semester', session:'2025/2026', postingNo:'Posting 1', startDate:'', endDate:'', hospital:'', ward:'' });
const [showBulk, setShowBulk] = useState(false);
  let visibleStudents = user?.role === 'Supervisor' ? students.filter(s => s.supervisor === user.username) : students;
  const filtered = visibleStudents.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.regNo.toLowerCase().includes(search.toLowerCase()));
const wards = ['All', ...new Set(visibleStudents.map(s=>s.ward).filter(Boolean))];
const displayStudents = filtered.filter(s => (filterLevel==='All' || s.level===filterLevel) && (filterSemester==='All' || s.semester===filterSemester) && (filterWard==='All' || s.ward===filterWard))
  const getStudentAvatar = (student) => {
    const username = student.username || student.name.split(' ')[0].toLowerCase();
    return localStorage.getItem('avatar_' + username) || student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=064e3b&color=fff`;
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => setForm({ ...form, avatar: r.result });
    r.readAsDataURL(file);
  };

    const startEdit = (s) => {
    setEditingId(s.id);
    setForm({ name:s.name||'', regNo:s.regNo||s.matric||'', level:s.level||'ND I', semester:s.semester||'1st Semester', session:s.session||'2025/2026', postingNo:s.postingNo||'Posting 1', startDate:s.startDate||'', endDate:s.endDate||'', clinic:s.clinic||'', hospital:s.hospital||s.clinic||'', ward:s.ward||'', supervisor:s.supervisor||'mrs.bello', phone:s.phone||'', username:s.username||'', password:'', avatar:getStudentAvatar(s) });
    setShowAdd(true);
    window.scrollTo({ top:0, behavior:'smooth' });
  };

  const deleteStudent = (s) => {
    if (!window.confirm(`Delete ${s.name}? This cannot be undone.`)) return;
    setStudents(students.filter(x => x.id !== s.id));
    const extra = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
    localStorage.setItem('clinicatrack_extra_users', JSON.stringify(extra.filter(u => u.username !== s.username)));
    if (s.username) localStorage.removeItem('avatar_' + s.username);
    setSelected(null);
    alert('🗑️ Deleted: ' + s.name);
  };

  const addStudent = () => {
    if (!form.name || !form.regNo || !form.username) return alert('Fill Name, Reg No and Username');
    const username = form.username.trim().toLowerCase();
    const avatar = form.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name)}&background=064e3b&color=fff`;

    if (editingId) {
      setStudents(students.map(s => s.id === editingId ? { ...s, ...form, username, avatar } : s));
      const extra = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
      localStorage.setItem('clinicatrack_extra_users', JSON.stringify(extra.map(u => u.username === username ? { ...u, name: form.name, avatar } : u)));
      if (form.avatar) localStorage.setItem('avatar_' + username, form.avatar);
      alert('✅ Updated: ' + form.name);
    } else {
      if (!form.password) return alert('Enter a password');
      const newStudent = { ...form, id: Date.now(), username, avatar };
      setStudents([...students, newStudent]);
      const extra = JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]');
      extra.push({ username, password: form.password, role:'Student', name: form.name, avatar });
      localStorage.setItem('clinicatrack_extra_users', JSON.stringify(extra));
      if (form.avatar) localStorage.setItem('avatar_' + username, form.avatar);
      alert(`Student added! Login: ${username} / ${form.password}`);
    }
    setEditingId(null);
    setShowAdd(false);
    setForm({ name:'', regNo:'', level:'ND I', semester:'1st Semester', session:'2025/2026', postingNo:'Posting 1', startDate:'', endDate:'', clinic:'', hospital:'', ward:'', supervisor:'mrs.bello', phone:'', username:'', password:'stu123', avatar:'' });
  };
  const applyBulkPosting = () => {
  if (checked.length===0) return alert('Tick at least one student');
  if (!bulk.hospital || !bulk.ward) return alert('Type Hospital and Ward');
  if (!bulk.startDate || !bulk.endDate) return alert('Pick Start and End date');
  setStudents(students.map(s => checked.includes(s.id) ? { ...s, level:bulk.level, semester:bulk.semester, session:bulk.session, postingNo:bulk.postingNo, startDate:bulk.startDate, endDate:bulk.endDate, hospital:bulk.hospital, clinic:bulk.hospital, ward:bulk.ward } : s));
  alert(`Posted ${checked.length} student(s) to ${bulk.hospital} - ${bulk.ward}`);
  setChecked([]);
};
const supervisorOptions = [
  { username:'mrs.bello', name:'Mrs. Bello' },
  { username:'mr.okafor', name:'Mr. Okafor' },
  ...JSON.parse(localStorage.getItem('clinicatrack_extra_users') || '[]')
    .filter(u => u.role === 'Supervisor' && u.approved !== false)
    .map(u => ({ username: u.username, name: u.name }))
].filter((v,i,a) => a.findIndex(x => x.username === v.username) === i);
  const inputStyle = { width:'100%', padding:'10px', borderRadius:'8px', border:'1px solid #cbd5e1', marginBottom:'10px', boxSizing:'border-box' };

  return (
    <div style={{ padding:'30px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'10px' }}>
        <div><h2 style={{margin:0}}>{user?.role==='Supervisor'?'👨‍🎓 My Students':'👨‍🎓 All Students'}</h2><p style={{color:'#64748b'}}>Click View for full profile, logbooks, attendance & assessment.</p></div>
        {user?.role==='Admin' && <button onClick={()=>setShowBulk(!showBulk)} style={{background:'#0ea5e9',color:'white',border:'none',padding:'11px 18px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold',marginRight:'8px'}}>🏥 Bulk Posting ({checked.length})</button>}
        {user?.role==='Admin' && <button onClick={()=>setShowAdd(!showAdd)} style={{background:'#064e3b',color:'white',border:'none',padding:'11px 18px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold'}}>+ Add New Student</button>}
      </div>

      {showAdd && user?.role==='Admin' && (
        <div style={{background:'white',padding:'20px',borderRadius:'12px',margin:'15px 0'}}>
          <h3>Add Student (he/she can login immediately)</h3>
          <div style={{textAlign:'center',marginBottom:'15px'}}>
            <img src={form.avatar || 'https://ui-avatars.com/api/?name=New+Student&background=064e3b&color=fff'} style={{width:'90px',height:'90px',borderRadius:'50%',objectFit:'cover',border:'3px solid #064e3b'}} />
            <div style={{display:'flex',gap:'8px',justifyContent:'center',marginTop:'10px'}}>
              <label style={{background:'#064e3b',color:'white',padding:'8px 14px',borderRadius:'8px',cursor:'pointer',fontSize:'12px',fontWeight:'bold'}}>🖼️ Choose Photo<input type="file" accept="image/*" style={{display:'none'}} onChange={handlePhoto}/></label>
              <label style={{background:'#0ea5e9',color:'white',padding:'8px 14px',borderRadius:'8px',cursor:'pointer',fontSize:'12px',fontWeight:'bold'}}>📷 Take Photo<input type="file" accept="image/*" capture="user" style={{display:'none'}} onChange={handlePhoto}/></label>
            </div>
          </div>
          <input style={inputStyle} placeholder="Full Name e.g. Musa Yahya" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
          <input style={inputStyle} placeholder="Reg No e.g. ECONS/2023/005" value={form.regNo} onChange={e=>setForm({...form,regNo:e.target.value})} />
          <input style={inputStyle} placeholder="Username for login e.g. musa" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} />
          <input style={inputStyle} placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
          <input style={inputStyle} placeholder="Phone Number" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
          <select style={inputStyle} value={form.level} onChange={e=>setForm({...form,level:e.target.value})}><option>ND I</option><option>ND II</option><option>HND I</option><option>HND II</option></select>
          <select style={inputStyle} value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}><option>1st Semester</option><option>2nd Semester</option></select>
<input style={inputStyle} placeholder="Session e.g. 2025/2026" value={form.session} onChange={e=>setForm({...form,session:e.target.value})} />
<select style={inputStyle} value={form.postingNo} onChange={e=>setForm({...form,postingNo:e.target.value})}><option>Posting 1</option><option>Posting 2</option><option>Posting 3</option></select>
<label style={{fontSize:'13px',fontWeight:'bold'}}>📅 Posting Start Date</label>
<input type="date" style={inputStyle} value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})} />
<label style={{fontSize:'13px',fontWeight:'bold'}}>📅 Posting End Date</label>
<input type="date" style={inputStyle} value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})} />
          <input style={inputStyle} placeholder="🏥 Hospital e.g. Barau Dikko" value={form.hospital} onChange={e=>setForm({...form,hospital:e.target.value,clinic:e.target.value})} />
<input style={inputStyle} placeholder="🩺 Ward e.g. Male Medical Ward" value={form.ward} onChange={e=>setForm({...form,ward:e.target.value})} />

<label style={{fontSize:'13px',fontWeight:'bold'}}>🩺 Post to Clinic / Ward in that Hospital</label>
<select style={inputStyle} value={form.ward} onChange={e=>setForm({...form, ward:e.target.value})}>
  {((hospitals || []).find(h => h.name === form.hospital)?.clinics || []).map(c => (
    <option key={c} value={c}>{c}</option>
  ))}
</select>
          <label style={{fontSize:'13px',fontWeight:'bold'}}>👩‍⚕️ Assign Supervisor</label>
<select style={inputStyle} value={form.supervisor} onChange={e=>setForm({...form,supervisor:e.target.value})}>
  {supervisorOptions.map(s => <option key={s.username} value={s.username}>{s.name} ({s.username})</option>)}
</select>
          <button onClick={addStudent} style={{width:'100%',background:'#064e3b',color:'white',border:'none',padding:'12px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold'}}>{editingId ? '✅ Update Student' : 'Save Student'}</button>
        </div>
      )}
      {showBulk && user?.role==='Admin' && (
  <div style={{background:'#f0f9ff',padding:'20px',borderRadius:'12px',margin:'15px 0',border:'2px solid #0ea5e9'}}>
    <h3>🏥 Bulk Posting - tick students below, then post them together</h3>
    <p style={{color:'#64748b',fontSize:'13px'}}>To split a class: tick Group A, post to Hospital A. Then tick Group B, post to Hospital B.</p>
    <select style={inputStyle} value={bulk.level} onChange={e=>setBulk({...bulk,level:e.target.value})}><option>ND I</option><option>ND II</option><option>HND I</option><option>HND II</option></select>
    <select style={inputStyle} value={bulk.semester} onChange={e=>setBulk({...bulk,semester:e.target.value})}><option>1st Semester</option><option>2nd Semester</option></select>
    <input style={inputStyle} placeholder="Session e.g. 2025/2026" value={bulk.session} onChange={e=>setBulk({...bulk,session:e.target.value})} />
    <select style={inputStyle} value={bulk.postingNo} onChange={e=>setBulk({...bulk,postingNo:e.target.value})}><option>Posting 1</option><option>Posting 2</option><option>Posting 3</option></select>
    <label style={{fontSize:'13px',fontWeight:'bold'}}>📅 Start Date</label>
    <input type="date" style={inputStyle} value={bulk.startDate} onChange={e=>setBulk({...bulk,startDate:e.target.value})} />
    <label style={{fontSize:'13px',fontWeight:'bold'}}>📅 End Date</label>
    <input type="date" style={inputStyle} value={bulk.endDate} onChange={e=>setBulk({...bulk,endDate:e.target.value})} />
    <input style={inputStyle} placeholder="🏥 Hospital e.g. Barau Dikko" value={bulk.hospital} onChange={e=>setBulk({...bulk,hospital:e.target.value})} />
    <input style={inputStyle} placeholder="🩺 Ward e.g. Male Medical Ward" value={bulk.ward} onChange={e=>setBulk({...bulk,ward:e.target.value})} />
    <button onClick={applyBulkPosting} style={{width:'100%',background:'#0ea5e9',color:'white',border:'none',padding:'12px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold'}}>✅ Post {checked.length} Selected Student(s)</button>
  </div>
)}
<div style={{display:'flex',gap:'10px',margin:'15px 0'}}>
  <select style={{flex:1,padding:'11px',borderRadius:'9px',border:'1px solid #cbd5e1'}} value={filterLevel} onChange={e=>setFilterLevel(e.target.value)}>
    <option>All</option><option>ND I</option><option>ND II</option><option>HND I</option><option>HND II</option>
  </select>
  <select style={{flex:1,padding:'11px',borderRadius:'9px',border:'1px solid #cbd5e1'}} value={filterSemester} onChange={e=>setFilterSemester(e.target.value)}>
    <option>All</option><option>1st Semester</option><option>2nd Semester</option>
  </select>
</div>
      <input placeholder="🔍 Search by name or reg number..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:'100%',maxWidth:'400px',padding:'11px',borderRadius:'8px',border:'1px solid #cbd5e1',margin:'15px 0'}} />
<div style={{display:'flex',gap:'10px',alignItems:'center',flexWrap:'wrap',marginBottom:'15px'}}>
  <select style={{padding:'11px',borderRadius:'9px',border:'1px solid #cbd5e1'}} value={filterWard} onChange={e=>setFilterWard(e.target.value)}>
    {wards.map(w=><option key={w} value={w}>{w==='All'?'All Wards':w}</option>)}
  </select>
  <span style={{background:'#ecfdf5',color:'#064e3b',padding:'8px 14px',borderRadius:'99px',fontWeight:'bold',fontSize:'13px'}}>{displayStudents.length} student(s) found</span>
  <button onClick={()=>{setSearch('');setFilterLevel('All');setFilterSemester('All');setFilterWard('All');}} style={{background:'white',border:'1px solid #cbd5e1',padding:'10px 16px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold'}}>✕ Clear</button>
</div>
      <div style={{background:'white',borderRadius:'12px',overflow:'hidden'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:'14px'}}>
          <thead><tr style={{background:'#064e3b',color:'white',textAlign:'left'}}><th style={{padding:'14px'}}><input type="checkbox" onChange={e=>setChecked(e.target.checked ? displayStudents.map(s=>s.id) : [])} /></th><th style={{padding:'14px'}}>Picture</th></tr></thead>
          <tbody>{displayStudents.map(s=>(
            <tr key={s.id} style={{borderBottom:'1px solid #f1f5f9'}}>
              <td style={{padding:'14px'}}><input type="checkbox" checked={checked.includes(s.id)} onChange={e=>setChecked(e.target.checked ? [...checked,s.id] : checked.filter(id=>id!==s.id))} /></td>
              <td style={{padding:'10px 14px'}}><img src={getStudentAvatar(s)} style={{width:'45px',height:'45px',borderRadius:'50%',objectFit:'cover',border:'2px solid #064e3b'}}/></td>
              <td style={{padding:'14px',fontWeight:'bold'}}>{s.name}</td><td style={{padding:'14px'}}>{s.regNo}</td><td style={{padding:'14px'}}>{s.level}<br/><small style={{color:'#64748b'}}>{s.semester || ''} • {s.session || ''}<br/>{s.postingNo || ''} {s.startDate ? `(${s.startDate} to ${s.endDate})` : ''}</small></td><td style={{padding:'14px'}}>{s.hospital || s.clinic}<br/><small style={{color:'#64748b'}}>{s.ward || ''}</small></td><td style={{padding:'14px'}}>{s.supervisor}</td>
              <td style={{padding:'14px',whiteSpace:'nowrap'}}>
  <button onClick={()=>{setSelected(s);setTab('info');}} style={{background:'#064e3b',color:'white',border:'none',padding:'8px 12px',borderRadius:'7px',cursor:'pointer',fontWeight:'bold',marginRight:'6px'}}>👁️ View</button>
  {user?.role==='Admin' && <button onClick={()=>startEdit(s)} style={{background:'#d97706',color:'white',border:'none',padding:'8px 12px',borderRadius:'7px',cursor:'pointer',fontWeight:'bold',marginRight:'6px'}}>✏️ Edit</button>}
  {user?.role==='Admin' && <button onClick={()=>deleteStudent(s)} style={{background:'#dc2626',color:'white',border:'none',padding:'8px 12px',borderRadius:'7px',cursor:'pointer',fontWeight:'bold'}}>🗑️ Delete</button>}
</td>
            </tr>))}</tbody>
        </table>
        {filtered.length===0 && <p style={{padding:'20px',color:'#64748b'}}>No students found.</p>}
      </div>

      {selected && (
        <div onClick={()=>setSelected(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:999,padding:'20px'}}>
          <div onClick={e=>e.stopPropagation()} style={{background:'white',width:'100%',maxWidth:'560px',borderRadius:'16px',overflow:'hidden',maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{background:'#064e3b',color:'white',padding:'25px',textAlign:'center',position:'relative'}}>
              <button onClick={()=>setSelected(null)} style={{position:'absolute',right:'15px',top:'15px',background:'white',color:'#064e3b',border:'none',width:'32px',height:'32px',borderRadius:'50%',cursor:'pointer',fontWeight:'bold'}}>✕</button>
              <img src={getStudentAvatar(selected)} style={{width:'120px',height:'120px',borderRadius:'50%',objectFit:'cover',border:'4px solid white'}}/>
              <h3 style={{margin:'12px 0 4px',fontSize:'22px'}}>{selected.name}</h3>
              <p style={{margin:0,color:'#a7f3d0'}}>{selected.regNo} • {selected.level}</p>
            </div>

            <div style={{display:'flex',borderBottom:'1px solid #e2e8f0'}}>
              {[['info','👤 Info'],['logbooks','📒 Logbooks'],['attendance','✅ Attendance'],['assessment','📝 Assessment']].map(([k,label])=>(
                <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:'12px 5px',border:'none',cursor:'pointer',fontWeight:'bold',fontSize:'12px',background:tab===k?'#ecfdf5':'white',color:tab===k?'#064e3b':'#64748b',borderBottom:tab===k?'3px solid #064e3b':'3px solid transparent'}}>{label}</button>
              ))}
            </div>

            <div style={{padding:'20px 25px',fontSize:'14px'}}>
              {tab==='info' && [['👤 Full Name',selected.name],['🎓 Reg No',selected.regNo],['📚 Level',selected.level],['📖 Semester',selected.semester||'Not set'],['🗓️ Session',selected.session||'2025/2026'],['🔢 Posting',selected.postingNo||'Not set'],['📅 Duration',selected.startDate?`${selected.startDate} to ${selected.endDate}`:'Not set'],['🏥 Hospital', selected.hospital || selected.clinic],['🩺 Clinic / Ward', selected.ward || 'Not assigned'],['👩‍⚕️ Supervisor',selected.supervisor],['📞 Phone',selected.phone||'Not provided'],['🟢 Status','Active']].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'11px 0',borderBottom:'1px solid #f1f5f9'}}><span style={{color:'#64748b'}}>{l}</span><b>{v}</b></div>
              ))}
              {tab==='logbooks' && [['Medical Ward - Vital Signs','Approved ✅'],['Surgical Ward - Wound Dressing','Approved ✅'],['Paediatric Ward - Immunization','Pending ⏳'],['Maternity - Antenatal Care','Pending ⏳']].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',padding:'11px 0',borderBottom:'1px solid #f1f5f9'}}><span>{l}</span><b>{v}</b></div>
              ))}
              {tab === 'attendance' && (
  <div>
    <h3>Attendance Record</h3>
    {attendance.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase())).length === 0 && <p>No attendance marked yet.</p>}
    {attendance.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase())).map(a => (
      <div key={a.id} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #e2e8f0' }}>
        <span>{a.date} • {a.clinic}</span>
        <b style={{ color: a.status === 'Present' ? '#059669' : a.status === 'Late' ? '#d97706' : '#dc2626' }}>{a.status}</b>
      </div>
    ))}
    <p style={{ marginTop:'12px', fontWeight:'bold' }}>
      Present: {attendance.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase()) && a.status === 'Present').length} |
      Late: {attendance.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase()) && a.status === 'Late').length} |
      Absent: {attendance.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase()) && a.status === 'Absent').length}
    </p>
  </div>
)}
              {tab === 'assessment' && (
  <div>
    <h3>Assessment Record</h3>
    {assessments.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase())).length === 0 && <p>No assessment yet.</p>}
    {assessments.filter(a => a.username === (selected.username || selected.name.split(' ')[0].toLowerCase())).map(a => (
      <div key={a.id} style={{ background:'#f8fafc', padding:'15px', borderRadius:'10px', marginBottom:'10px' }}>
        <div style={{ display:'flex', justifyContent:'space-between' }}>
          <b>{a.date}</b>
          <span style={{ background:'#ecfdf5', color:'#064e3b', padding:'5px 12px', borderRadius:'20px', fontWeight:'bold' }}>{a.total}/100 • Grade {a.grade}</span>
        </div>
        <p style={{ fontSize:'14px', color:'#475569' }}>Practical: {a.practical} | Theory: {a.theory} | Attitude: {a.attitude}</p>
        {a.comment && <p style={{ fontSize:'14px' }}>💬 {a.comment}</p>}
        <small style={{ color:'#94a3b8' }}>By {a.supervisor}</small>
      </div>
    ))}
  </div>
)}
              {user?.role === 'Admin' && tab === 'info' && (
  <div style={{ marginTop: '20px', background: '#ecfdf5', padding: '15px', borderRadius: '10px' }}>
    <b>🔄 Re-post Student</b>
<select style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',margin:'10px 0'}} value={selected.level||'ND I'} onChange={e=>{const u={...selected,level:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}}>
  <option>ND I</option><option>ND II</option><option>HND I</option><option>HND II</option>
</select>
<select style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',marginBottom:'10px'}} value={selected.semester||'1st Semester'} onChange={e=>{const u={...selected,semester:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}}>
  <option>1st Semester</option><option>2nd Semester</option>
</select>
<input style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',marginBottom:'10px',boxSizing:'border-box'}} placeholder="Session e.g. 2025/2026" value={selected.session||''} onChange={e=>{const u={...selected,session:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}} />
<select style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',marginBottom:'10px'}} value={selected.postingNo||'Posting 1'} onChange={e=>{const u={...selected,postingNo:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}}>
  <option>Posting 1</option><option>Posting 2</option><option>Posting 3</option>
</select>
<label style={{fontSize:'13px',fontWeight:'bold'}}>📅 Start Date</label>
<input type="date" style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',margin:'5px 0 10px',boxSizing:'border-box'}} value={selected.startDate||''} onChange={e=>{const u={...selected,startDate:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}} />
<label style={{fontSize:'13px',fontWeight:'bold'}}>📅 End Date</label>
<input type="date" style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',margin:'5px 0 10px',boxSizing:'border-box'}} value={selected.endDate||''} onChange={e=>{const u={...selected,endDate:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}} />
<input style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',marginBottom:'10px',boxSizing:'border-box'}} placeholder="🏥 Type Hospital e.g. Barau Dikko" value={selected.hospital||selected.clinic||''} onChange={e=>{const u={...selected,hospital:e.target.value,clinic:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}} />
<input style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',boxSizing:'border-box'}} placeholder="🩺 Type Ward e.g. Male Medical Ward" value={selected.ward||''} onChange={e=>{const u={...selected,ward:e.target.value};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s))}} />
<label style={{fontSize:'13px',fontWeight:'bold'}}>👩‍⚕️ Assign Supervisor</label>
<select style={{width:'100%',padding:'10px',borderRadius:'8px',border:'1px solid #cbd5e1',margin:'5px 0 10px'}} value={selected.supervisor||''} onChange={e=>{const sup=e.target.value;const u={...selected,supervisor:sup};setSelected(u);setStudents(students.map(s=>s.id===selected.id?u:s));if(sup && addNotification) addNotification(sup,'👨‍🎓 New Student Assigned',`${selected.name} (${selected.regNo||selected.matric||''}, ${selected.level}) has been assigned to you at ${selected.hospital||selected.clinic||'hospital not set'} - ${selected.ward||'ward not set'}.`);}}>
  <option value="">-- Select Supervisor --</option>
  {supervisorOptions.map(s => <option key={s.username} value={s.username}>{s.name} ({s.username})</option>)}
</select>

<small style={{color:'#64748b'}}>Changes save immediately.</small>
</div>
)}
              <button onClick={()=>setSelected(null)} style={{width:'100%',marginTop:'20px',background:'#064e3b',color:'white',border:'none',padding:'12px',borderRadius:'9px',cursor:'pointer',fontWeight:'bold'}}>Close Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Students;