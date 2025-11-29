import React, { useEffect, useState } from 'react';
import { apiClient } from '../store/auth.js';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';

export default function ManagerDashboard(){
  const [data,setData]=useState(null);
  useEffect(()=>{ apiClient.get('/api/dashboard/manager').then(({data})=>setData(data)); },[]);
  if(!data) return <div>Loading...</div>;
  const trend = Object.entries(data.weeklyTrend).map(([date,count])=>({date,count}));
  const depts = Object.entries(data.departmentWise).map(([dept,count])=>({dept,count}));
  return (
    <div>
      <h2>Manager Dashboard</h2>
      <p>Total employees: {data.totalEmployees}</p>
      <p>Today: {data.today.present} present, {data.today.absent} absent</p>
      <p>Late arrivals today: {data.lateArrivals}</p>
      <h3>Weekly Trend</h3>
      <LineChart width={600} height={250} data={trend}>
        <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Line type="monotone" dataKey="count" stroke="#8884d8" />
      </LineChart>
      <h3>Department-wise Attendance</h3>
      <BarChart width={600} height={250} data={depts}>
        <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="dept" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#82ca9d" />
      </BarChart>
      <h3>Absent Today</h3>
      <ul>
        {data.absentToday.map(u=> (<li key={u.id}>{u.name} ({u.department})</li>))}
      </ul>
    </div>
  );
}
