// REAL USERS - Only these people can login
export const USERS = [
  { username: 'admin', password: 'admin123', role: 'Admin', name: 'System Admin', avatar: 'https://i.pravatar.cc/150?img=12' },
  { username: 'mrs.bello', password: 'sup123', role: 'Supervisor', name: 'Mrs. Bello', avatar: 'https://i.pravatar.cc/150?img=47' },
  { username: 'mr.okafor', password: 'sup123', role: 'Supervisor', name: 'Mr. Okafor', avatar: 'https://i.pravatar.cc/150?img=13' },
  { username: 'aisha', password: 'stu123', role: 'Student', name: 'Aisha Musa', avatar: 'https://i.pravatar.cc/150?img=32' },
  { username: 'john', password: 'stu123', role: 'Student', name: 'John Eze', avatar: 'https://i.pravatar.cc/150?img=33' },
  { username: 'fatima', password: 'stu123', role: 'Student', name: 'Fatima Ali', avatar: 'https://i.pravatar.cc/150?img=45' },
];

// STUDENTS WITH ASSIGNED SUPERVISOR
export const INITIAL_STUDENTS = [
  { id: 1, name: 'Aisha Musa', regNo: 'ECONS/2023/001', level: 'ND II', clinic: 'General Hospital', supervisor: 'mrs.bello', phone: '0803...', avatar: 'https://i.pravatar.cc/150?img=32' },
  { id: 2, name: 'John Eze', regNo: 'ECONS/2023/002', level: 'ND II', clinic: 'General Hospital', supervisor: 'mrs.bello', phone: '0805...', avatar: 'https://i.pravatar.cc/150?img=33' },
  { id: 3, name: 'Fatima Ali', regNo: 'ECONS/2023/003', level: 'ND I', clinic: 'Federal Medical Centre', supervisor: 'mr.okafor', phone: '0806...', avatar: 'https://i.pravatar.cc/150?img=45' },
  { id: 4, name: 'Emeka Obi', regNo: 'ECONS/2023/004', level: 'ND I', clinic: 'Federal Medical Centre', supervisor: 'mr.okafor', phone: '0807...', avatar: 'https://i.pravatar.cc/150?img=68' },
];