import { Router } from 'express';
import dayjs from 'dayjs';
import { requireAuth, requireManager } from '../middleware/auth.js';
import { listAttendanceByUser, listAllAttendance, getUsers } from '../db.js';

const router = Router();

router.get('/employee', requireAuth, async (req, res) => {
  const today = dayjs().format('YYYY-MM-DD');
  const month = dayjs().format('YYYY-MM');
  const recent = await listAttendanceByUser(req.userId, { start: dayjs().subtract(7,'day').format('YYYY-MM-DD'), end: today });
  const monthly = await listAttendanceByUser(req.userId, { month });
  const summary = monthly.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; acc.totalHours = (acc.totalHours || 0) + (r.totalHours || 0); return acc; }, { present: 0, late: 0, absent: 0, 'half-day': 0, totalHours: 0 });
  res.json({ todayStatus: monthly.find(r => r.date === today) ? 'Checked In' : 'Not Checked In', month, summary, recent });
});

router.get('/manager', requireAuth, requireManager, async (req, res) => {
  const today = dayjs().format('YYYY-MM-DD');
  const users = await getUsers();
  const allToday = await listAllAttendance({ start: today, end: today });
  const present = allToday.length;
  const absent = users.filter(u => u.role === 'employee').length - present;
  const lateArrivals = allToday.filter(r => r.status === 'late').length;
  const weekly = await listAllAttendance({ start: dayjs().subtract(6,'day').format('YYYY-MM-DD'), end: today });
  const trend = {}; weekly.forEach(r => { trend[r.date] = (trend[r.date] || 0) + (r.status === 'absent' ? 0 : 1); });
  const deptWise = {}; weekly.forEach(r => { const user = users.find(u => u.id === r.userId); const dept = user?.department || 'General'; deptWise[dept] = (deptWise[dept] || 0) + (r.status === 'absent' ? 0 : 1); });
  const absentList = users.filter(u => u.role === 'employee' && !allToday.find(r => r.userId === u.id));
  res.json({ totalEmployees: users.filter(u => u.role === 'employee').length, today: { present, absent }, lateArrivals, weeklyTrend: trend, departmentWise: deptWise, absentToday: absentList });
});

export default router;
