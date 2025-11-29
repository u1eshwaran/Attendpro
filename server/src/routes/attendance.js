import { Router } from 'express';
import dayjs from 'dayjs';
import { Parser } from 'json2csv';
import { addAttendance, findTodayRecord, listAttendanceByUser, updateAttendance, listAllAttendance, getUsers } from '../db.js';
import { requireAuth, requireManager } from '../middleware/auth.js';

const router = Router();

function computeStatus(checkInTime) {
  const t = dayjs(checkInTime);
  const threshold = t.hour(9).minute(15).second(0);
  return dayjs(checkInTime).isAfter(threshold) ? 'late' : 'present';
}

router.post('/checkin', requireAuth, async (req, res) => {
  const existing = await findTodayRecord(req.userId);
  if (existing) return res.status(400).json({ error: 'Already checked in today' });
  const now = new Date();
  const record = await addAttendance({ userId: req.userId, employeeId: req.body.employeeId || undefined, date: dayjs(now).format('YYYY-MM-DD'), checkInTime: now.toISOString(), checkOutTime: null, status: computeStatus(now.toISOString()), totalHours: 0 });
  res.json(record);
});

router.post('/checkout', requireAuth, async (req, res) => {
  const record = await findTodayRecord(req.userId);
  if (!record) return res.status(400).json({ error: 'Not checked in yet' });
  if (record.checkOutTime) return res.status(400).json({ error: 'Already checked out' });
  const now = new Date();
  const hours = dayjs(now).diff(dayjs(record.checkInTime), 'minute') / 60;
  const updated = await updateAttendance(record.id, { checkOutTime: now.toISOString(), totalHours: Number(hours.toFixed(2)) });
  res.json(updated);
});

router.get('/my-history', requireAuth, async (req, res) => { const { month, start, end } = req.query; const list = await listAttendanceByUser(req.userId, { month, start, end }); res.json(list); });
router.get('/my-summary', requireAuth, async (req, res) => { const { month = dayjs().format('YYYY-MM') } = req.query; const list = await listAttendanceByUser(req.userId, { month }); const summary = list.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; acc.totalHours = (acc.totalHours || 0) + (r.totalHours || 0); return acc; }, { present: 0, late: 0, absent: 0, 'half-day': 0, totalHours: 0 }); res.json({ month, ...summary }); });
router.get('/today', requireAuth, async (req, res) => { const record = await findTodayRecord(req.userId); res.json({ checkedIn: !!record, record }); });

router.get('/all', requireAuth, requireManager, async (req, res) => { const { start, end, employeeId, status } = req.query; const all = await listAllAttendance({ start, end, employeeId, status }); res.json(all); });
router.get('/employee/:id', requireAuth, requireManager, async (req, res) => { const { start, end } = req.query; const list = await listAttendanceByUser(req.params.id, { start, end }); res.json(list); });
router.get('/summary', requireAuth, requireManager, async (req, res) => { const { start, end } = req.query; const all = await listAllAttendance({ start, end }); const summary = all.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; acc.totalHours = (acc.totalHours || 0) + (r.totalHours || 0); return acc; }, { present: 0, late: 0, absent: 0, 'half-day': 0, totalHours: 0 }); res.json(summary); });
router.get('/export', requireAuth, requireManager, async (req, res) => { const all = await listAllAttendance(req.query); const parser = new Parser(); const csv = parser.parse(all); res.header('Content-Type', 'text/csv'); res.attachment(`attendance-${dayjs().format('YYYYMMDD-HHmm')}.csv`); return res.send(csv); });
router.get('/today-status', requireAuth, requireManager, async (req, res) => { const all = await listAllAttendance({ start: dayjs().format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }); const users = await getUsers(); const presentIds = new Set(all.map(r => r.userId)); const present = users.filter(u => presentIds.has(u.id)); const absent = users.filter(u => u.role === 'employee' && !presentIds.has(u.id)); res.json({ present, absent }); });

export default router;
