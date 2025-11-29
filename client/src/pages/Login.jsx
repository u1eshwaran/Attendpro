import React, { useState } from 'react';
import { useAuthStore } from '../store/auth.js';
import { Navigate } from 'react-router-dom';

export default function Login(){
  const { user, login } = useAuthStore();
  const [email,setEmail]=useState('manager@example.com');
  const [password,setPassword]=useState('password123');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');

  if (user) return <Navigate to="/"/>;

  async function onSubmit(e){
    e.preventDefault(); setLoading(true); setError('');
    try{ await login(email,password); }
    catch(err){ setError(err.response?.data?.error||'Login failed'); }
    finally{ setLoading(false); }
  }

  return (
    <form onSubmit={onSubmit} style={{maxWidth:360,margin:'24px auto',display:'grid',gap:12}}>
      <h2>Login</h2>
      {error && <div style={{color:'red'}}>{error}</div>}
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/>
      <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password"/>
      <button disabled={loading}>{loading?'Logging in...':'Login'}</button>
      <p>Use manager@example.com or emp2@example.com etc. Password: password123</p>
    </form>
  );
}
