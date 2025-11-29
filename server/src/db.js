import fsExtra from 'fs-extra';
const { readJSON, writeJSON, pathExists, ensureFile } = fsExtra;
import path from 'path';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';

const dataDir = path.resolve('server', 'data');
const usersPath = path.join(dataDir, 'users.json');
const attendancePath = path.join(dataDir, 'attendance.json');

async function ensureFiles() {
  if (!(await pathExists(usersPath))) { await ensureFile(usersPath); await writeJSON(usersPath, [], { spaces: 2 }); }
  if (!(await pathExists(attendancePath))) { await ensureFile(attendancePath); await writeJSON(attendancePath, [], { spaces: 2 }); }
}

export async function getUsers() { await ensureFiles(); return readJSON(usersPath); }
export async function saveUsers(users) { await writeJSON(usersPath, users, { spaces: 2 }); }
export async function getAttendance() { await ensureFiles(); return readJSON(attendancePath); }
export async function saveAttendance(records) { await writeJSON(attendancePath, records, { spaces: 2 }); }

export async function findUserByEmail(email) { const users = await getUsers(); return users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
export async function findUserById(id) { const users = await getUsers(); return users.find(u => u.id === id); }
export async function addUser(user) { const users = await getUsers(); const created = { id: uuidv4(), createdAt: new Date().toISOString(), ...user }; users.push(created); await saveUsers(users); return created; }

export async function addAttendance(rec) { const records = await getAttendance(); const created = { id: uuidv4(), createdAt: new Date().toISOString(), ...rec }; records.push(created); await saveAttendance(records); return created; }
export async function updateAttendance(id, patch) { const records = await getAttendance(); const idx = records.findIndex(r => r.id === id); if (idx === -1) return null; records[idx] = { ...records[idx], ...patch }; await saveAttendance(records); return records[idx]; }

export async function listAttendanceByUser(userId, { start, end, month } = {}) { const records = await getAttendance(); let filtered = records.filter(r => r.userId === userId); if (month) filtered = filtered.filter(r => dayjs(r.date).format('YYYY-MM') === month); if (start) filtered = filtered.filter(r => dayjs(r.date).isAfter(dayjs(start).subtract(1, 'day'))); if (end) filtered = filtered.filter(r => dayjs(r.date).isBefore(dayjs(end).add(1, 'day'))); return filtered.sort((a,b)=>dayjs(a.date)-dayjs(b.date)); }
export async function listAllAttendance({ start, end, employeeId, status } = {}) { const records = await getAttendance(); let filtered = records; if (employeeId) filtered = filtered.filter(r => r.employeeId === employeeId); if (status) filtered = filtered.filter(r => r.status === status); if (start) filtered = filtered.filter(r => dayjs(r.date).isAfter(dayjs(start).subtract(1, 'day'))); if (end) filtered = filtered.filter(r => dayjs(r.date).isBefore(dayjs(end).add(1, 'day'))); return filtered.sort((a,b)=>dayjs(a.date)-dayjs(b.date)); }
export async function findTodayRecord(userId) { const records = await getAttendance(); const todayStr = dayjs().format('YYYY-MM-DD'); return records.find(r => r.userId === userId && r.date === todayStr); }
