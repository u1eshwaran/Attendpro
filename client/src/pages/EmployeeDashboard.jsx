import React, { useEffect, useState } from 'react';
import { apiClient } from '../store/auth.js';

export default function EmployeeDashboard(){
  const [data,setData]=useState(null);
  const [checking,setChecking]=useState(false);

  useEffect(()=>{ apiClient.get('/api/dashboard/employee').then(({data})=>setData(data)); },[]);

  async function checkIn(){ setChecking(true); try{ await apiClient.post('/api/attendance/checkin',{}); const {data} = await apiClient.get('/api/dashboard/employee'); setData(data);} finally{ setChecking(false);} }
  async function checkOut(){ setChecking(true); try{ await apiClient.post('/api/attendance/checkout',{}); const {data} = await apiClient.get('/api/dashboard/employee'); setData(data);} finally{ setChecking(false);} }

  if(!data) return <div>Loading...</div>;

  return (
    <div>
      <h2>Employee Dashboard</h2>
      <p>Today: {data.todayStatus}</p>
      <p>Month: {data.month}</p>
      <p>Present: {data.summary.present} | Late: {data.summary.late} | Absent: {data.summary.absent}</p>
      <p>Total Hours: {data.summary.totalHours}</p>
      <button onClick={checkIn} disabled={checking}>Quick Check In</button>
      <button onClick={checkOut} disabled={checking} style={{marginLeft:8}}>Quick Check Out</button>
      <h3>Recent (7 days)</h3>
      <ul>
        {data.recent.map(r=> (
          <li key={r.id}>{r.date} — {r.status} — {r.totalHours}h</li>
        ))}
      </ul>
    </div>
  );
}
