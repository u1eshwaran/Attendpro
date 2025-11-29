import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import EmployeeDashboard from './pages/EmployeeDashboard.jsx';
import ManagerDashboard from './pages/ManagerDashboard.jsx';
import AttendanceHistory from './pages/AttendanceHistory.jsx';
import Reports from './pages/Reports.jsx';
import { useAuthStore } from './store/auth.js';

function Nav() {
  const { user, logout } = useAuthStore();
  return (
    <nav style={{display:'flex',gap:12,padding:12,borderBottom:'1px solid #ddd'}}>
      <Link to="/">Home</Link>
      {user?.role === 'employee' && <Link to="/employee">Employee Dashboard</Link>}
      {user?.role === 'manager' && <>
        <Link to="/manager">Manager Dashboard</Link>
        <Link to="/reports">Reports</Link>
      </>}
      <Link to="/history">History</Link>
      <span style={{flex:1}} />
      {user ? <button onClick={logout}>Logout</button> : <Link to="/login">Login</Link>}
    </nav>
  );
}

function Home() {
  const { user } = useAuthStore();
  if (user?.role === 'manager') return <Navigate to="/manager"/>;
  if (user?.role === 'employee') return <Navigate to="/employee"/>;
  return <Navigate to="/login"/>;
}

export default function App(){
  return (
    <div>
      <Nav />
      <div style={{padding:16}}>
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/employee" element={<EmployeeDashboard/>} />
          <Route path="/manager" element={<ManagerDashboard/>} />
          <Route path="/history" element={<AttendanceHistory/>} />
          <Route path="/reports" element={<Reports/>} />
        </Routes>
      </div>
    </div>
  );
}
