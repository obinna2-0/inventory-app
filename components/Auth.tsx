
import React, { useState, useEffect } from 'react';
import { Company, StaffMember } from '../types';

interface AuthProps {
  company: Company | null;
  staffList: StaffMember[];
  onRegister: (name: string, pass: string) => void;
  onLogin: (id: string, pass: string) => boolean;
}

const AuthView: React.FC<AuthProps> = ({ company, staffList, onRegister, onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(!company);
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [error, setError] = useState('');

  // Set default selected user when list changes
  useEffect(() => {
    if (staffList.length > 0 && !selectedUser) {
      setSelectedUser(staffList[0].id);
    }
  }, [staffList, selectedUser]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !password.trim()) return;
    onRegister(companyName, password);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = onLogin(selectedUser, password);
    if (!success) {
      setError('Invalid password. Default is 1234 for staff.');
    }
  };

  return (
    <div className="min-h-screen bg-indigo-600 flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="inline-block bg-indigo-50 p-4 rounded-2xl mb-4">
            <i className="fas fa-store text-3xl text-indigo-600"></i>
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            {isRegistering ? 'Register Your Business' : company?.name}
          </h1>
          <p className="text-slate-500 text-sm mt-1">Inventory App & POS</p>
        </div>

        {isRegistering ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Company Name</label>
              <input 
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
                placeholder="e.g. Alaba Electronics"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Admin Password</label>
              <input 
                required
                type="password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
                placeholder="Set your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-700 active:scale-95 transition-all mt-4">
              Get Started
            </button>
            {!company && (
               <p className="text-[10px] text-slate-400 text-center mt-4">Welcome! Start by naming your company and setting a password.</p>
            )}
            {company && (
               <button 
                 type="button" 
                 onClick={() => setIsRegistering(false)} 
                 className="w-full text-indigo-600 text-sm font-bold mt-2"
               >
                 Go to Login
               </button>
            )}
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Select User</label>
              <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold"
                value={selectedUser}
                onChange={e => setSelectedUser(e.target.value)}
              >
                {staffList.map(s => (
                  <option key={s.id} value={s.id} className="text-slate-900">
                    {s.name} ({s.role === 'ADMIN' ? 'Admin' : 'Staff'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Password</label>
              <input 
                required
                type="password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl">
                <p className="text-rose-500 text-xs font-bold text-center">{error}</p>
              </div>
            )}
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-700 active:scale-95 transition-all mt-4">
              Sign In
            </button>
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-6 cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => setIsRegistering(true)}>
              Register New Company
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthView;