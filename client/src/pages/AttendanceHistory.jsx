import React, { useEffect, useState } from 'react';
import { apiClient } from '../store/auth.js';
import dayjs from 'dayjs';

export default function AttendanceHistory(){
  const [month,setMonth]=useState(dayjs().format('YYYY-MM'));
  const [records,setRecords]=useState([]);
  const [selected,setSelected] = useState(null);
  useEffect(()=>{ apiClient.get(`/api/attendance/my-history?month=${month}`).then(({data})=>setRecords(data)); },[month]);
  const colors = { present: 'green', late: 'orange', absent: 'red', 'half-day': 'yellow' };
  return (
    <div>
      <h2>Attendance History</h2>
      <label>Month: <input type="month" value={month} onChange={e=>setMonth(e.target.value)} /></label>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:8,marginTop:12}}>
        {records.map(r=> (
          <div
            key={r.id}
            onClick={()=>setSelected(r)}
            style={{border:'1px solid #ccc',padding:8,cursor:'pointer',background:colors[r.status]||'#fff',color:colors[r.status]? '#fff':'#000'}}>
            <strong>{r.date}</strong><br/>{r.status} {r.totalHours?`(${r.totalHours}h)`:''}
          </div>
        ))}
      </div>
      {selected && (
        <div style={{marginTop:16,padding:12,border:'1px solid #aaa',borderRadius:6}}>
          <h3 style={{marginTop:0}}>Details for {selected.date}</h3>
          <div>Status: {selected.status}</div>
          <div>Check In: {selected.checkInTime ? dayjs(selected.checkInTime).format('HH:mm') : '-'}</div>
          <div>Check Out: {selected.checkOutTime ? dayjs(selected.checkOutTime).format('HH:mm') : '-'}</div>
          <div>Total Hours: {selected.totalHours || 0}</div>
          <button style={{marginTop:8}} onClick={()=>setSelected(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
