import React, { useEffect, useState } from 'react';
import { apiClient } from '../store/auth.js';

export default function Reports(){
  const [start,setStart]=useState('');
  const [end,setEnd]=useState('');
  const [status,setStatus]=useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [rows,setRows]=useState([]);

  async function load(){
    const params = new URLSearchParams();
    if(start) params.append('start',start);
    if(end) params.append('end',end);
    if(status) params.append('status',status);
    if(employeeId) params.append('employeeId', employeeId);
    const { data } = await apiClient.get(`/api/attendance/all?${params.toString()}`);
    setRows(data);
    const ids = Array.from(new Set((data || []).map(r => r.employeeId))).filter(Boolean).sort();
    setEmployees(ids);
  }
  useEffect(()=>{ load(); },[]);

  function exportCsv(){
    const params = new URLSearchParams();
    if(start) params.append('start',start);
    if(end) params.append('end',end);
    if(status) params.append('status',status);
    if(employeeId) params.append('employeeId', employeeId);
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/attendance/export?${params.toString()}`;
  }

  return (
    <div>
      <h2>Reports</h2>
      <div style={{display:'flex',gap:8,marginBottom:12, flexWrap:'wrap'}}>
        <input type="date" value={start} onChange={e=>setStart(e.target.value)} placeholder="Start" />
        <input type="date" value={end} onChange={e=>setEnd(e.target.value)} placeholder="End" />
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="absent">Absent</option>
        </select>
        <select value={employeeId} onChange={e=>setEmployeeId(e.target.value)}>
          <option value="">All Employees</option>
          {employees.map(id => (
            <option key={id} value={id}>{id}</option>
          ))}
        </select>
        <button onClick={load}>Apply Filters</button>
        <button onClick={exportCsv}>Export CSV</button>
      </div>
      <table border="1" cellPadding="6">
        <thead>
          <tr><th>Date</th><th>EmployeeId</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Total Hours</th></tr>
        </thead>
        <tbody>
          {rows.map(r=> (
            <tr key={r.id}><td>{r.date}</td><td>{r.employeeId}</td><td>{r.status}</td><td>{r.checkInTime?.slice(11,16)||'-'}</td><td>{r.checkOutTime?.slice(11,16)||'-'}</td><td>{r.totalHours||0}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
