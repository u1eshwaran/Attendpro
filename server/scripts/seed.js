import { addUser, saveAttendance, getUsers } from '../src/db.js';
import bcrypt from 'bcryptjs';
import dayjs from 'dayjs';

async function seed() {
  const users = await getUsers();
  if (!users.length) {
    await addUser({ name: 'Manager One', email: 'manager@example.com', password: await bcrypt.hash('password123', 10), role: 'manager', department: 'Admin', employeeId: 'EMP001' });
    for (let i = 2; i <= 8; i++) {
      await addUser({ name: `Employee ${i}`, email: `emp${i}@example.com`, password: await bcrypt.hash('password123', 10), role: 'employee', department: i % 2 === 0 ? 'Engineering' : 'Design', employeeId: `EMP00${i}` });
    }
    console.log('Seeded users');
  } else {
    console.log('Users already exist, skipping user seed.');
  }

  const allUsers = await getUsers();
  const employees = allUsers.filter(u => u.role === 'employee');
  const start = dayjs().startOf('month');
  const today = dayjs();
  const records = [];
  employees.forEach(u => {
    for (let d = 0; d <= today.date() - 1; d++) {
      const date = start.add(d, 'day');
      const statusPool = ['present','late','absent'];
      const status = statusPool[(u.employeeId.charCodeAt(5) + d) % statusPool.length];
      if (status === 'absent') {
        records.push({ id: `seed-${u.id}-${date.format('YYYY-MM-DD')}`, userId: u.id, employeeId: u.employeeId, date: date.format('YYYY-MM-DD'), checkInTime: null, checkOutTime: null, status: 'absent', totalHours: 0, createdAt: new Date().toISOString() });
      } else {
        const inTime = date.hour(status==='late'?10:9).minute(status==='late'?30:0).second(0);
        const outTime = inTime.add(8,'hour');
        records.push({ id: `seed-${u.id}-${date.format('YYYY-MM-DD')}`, userId: u.id, employeeId: u.employeeId, date: date.format('YYYY-MM-DD'), checkInTime: inTime.toISOString(), checkOutTime: outTime.toISOString(), status, totalHours: 8, createdAt: new Date().toISOString() });
      }
    }
  });
  await saveAttendance(records);
  console.log('Seeded attendance');
}

seed();
