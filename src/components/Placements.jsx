import { useState } from 'react';

function Placements({ user, hospitals, setHospitals, students }) {
  const [form, setForm] = useState({ name: '', location: '', clinic: '' });

  const addHospital = () => {
    if (!form.name) return alert('Enter hospital name');
    setHospitals([...hospitals, { id: Date.now(), name: form.name, location: form.location, clinics: form.clinic ? [form.clinic] : [] }]);
    setForm({ name: '', location: '', clinic: '' });
    alert('Hospital added!');
  };

  const addClinic = (id) => {
    const clinic = prompt('Enter new clinic/ward name:');
    if (!clinic) return;
    setHospitals(hospitals.map(h => h.id === id ? { ...h, clinics: [...h.clinics, clinic] } : h));
  };

  return (
    <div style={{ padding: '30px' }}>
      <h2>🏥 Clinical Placements</h2>
      <p style={{ color: '#64748b' }}>Total Hospitals: {hospitals.length}</p>

      {user?.role === 'Admin' && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', margin: '15px 0' }}>
          <h3>+ Add New Hospital</h3>
          <input placeholder="Hospital Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
          <input placeholder="Location e.g. Abuja" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
          <input placeholder="First Clinic/Ward e.g. Medical Ward" value={form.clinic} onChange={e => setForm({ ...form, clinic: e.target.value })} style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
          <button onClick={addHospital} style={{ background: '#064e3b', color: 'white', border: 'none', padding: '11px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Add Hospital</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '15px' }}>
        {hospitals.map(h => (
          <div key={h.id} style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
            <h3 style={{ margin: '0 0 5px' }}>🏥 {h.name}</h3>
            <p style={{ color: '#64748b', fontSize: '13px' }}>📍 {h.location || 'No location'} • 👨‍🎓 {students.filter(s => s.clinic === h.name).length} students posted</p>
            <p style={{ fontSize: '13px' }}><b>Clinics/Wards:</b></p>
            {h.clinics.map(c => <span key={c} style={{ display: 'inline-block', background: '#ecfdf5', color: '#064e3b', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', margin: '0 5px 5px 0' }}>{c}</span>)}
            {user?.role === 'Admin' && (
              <button onClick={() => addClinic(h.id)} style={{ display: 'block', marginTop: '12px', background: 'white', color: '#064e3b', border: '1px solid #064e3b', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>+ Add Clinic</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Placements;