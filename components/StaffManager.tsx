
import React, { useState } from 'react';
import { StaffMember, View, UserRole } from '../types';
import { downloadCSV } from '../src/utils/csv';

interface StaffManagerProps {
  staffList: StaffMember[];
  addStaff: (name: string, role: UserRole) => void;
  updateStaffPermissions: (id: string, perms: View[]) => void;
  deleteStaff: (id: string) => void;
}

const StaffManager: React.FC<StaffManagerProps> = ({ staffList, addStaff, updateStaffPermissions, deleteStaff }) => {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.EMPLOYEE);

  const togglePermission = (staff: StaffMember, view: View) => {
    const newPerms = staff.permissions.includes(view)
      ? staff.permissions.filter(v => v !== view)
      : [...staff.permissions, view];
    updateStaffPermissions(staff.id, newPerms);
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Role', 'Password', 'Password Changed', 'Permissions'];
    const rows = staffList.map(staff => [
      staff.name,
      staff.role,
      staff.password,
      staff.passwordChanged ? 'Yes' : 'No',
      staff.permissions.join('; ')
    ]);

    downloadCSV(`staff_passwords_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Staff Management</h2>
          <p className="text-sm text-slate-500">Add employees and control access</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all flex items-center gap-2 border border-slate-200"
        >
          <i className="fas fa-download"></i>
          Export CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <label className="block text-xs font-black text-slate-600 uppercase mb-2">Add New User</label>
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input 
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
              placeholder="Full Name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
            />
            <button 
              onClick={() => { if (newName.trim()) { addStaff(newName.trim(), newRole); setNewName(''); } }}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-md"
            >
              Add
            </button>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-64">
            <button 
              onClick={() => setNewRole(UserRole.EMPLOYEE)}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${newRole === UserRole.EMPLOYEE ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
            >
              Staff
            </button>
            <button 
              onClick={() => setNewRole(UserRole.ADMIN)}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${newRole === UserRole.ADMIN ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
            >
              Admin
            </button>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 font-medium">* Default password: 1234</p>
      </div>

      <div className="space-y-4">
        {staffList.map(staff => (
          <div key={staff.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-lg">{staff.name}</h3>
                  <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${staff.role === UserRole.ADMIN ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                    {staff.role}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password:</span>
                  <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                    {staff.password}
                  </span>
                  {staff.passwordChanged && (
                    <span className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded uppercase tracking-tighter">
                      Changed
                    </span>
                  )}
                </div>
              </div>
              {staff.id !== 'admin' && (
                <button 
                  onClick={() => { if (confirm(`Delete ${staff.name}?`)) deleteStaff(staff.id); }} 
                  className="text-rose-500 text-sm font-bold hover:underline"
                >
                  Delete
                </button>
              )}
              {staff.id === 'admin' && (
                <span className="text-slate-400 text-[10px] font-bold uppercase">System Admin</span>
              )}
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Permissions</p>
              <div className="flex flex-wrap gap-2">
                {(['inventory', 'debtors', 'history', 'analysis', 'ledger', 'settings', 'manual_entry'] as View[]).map(v => (
                  <button 
                    key={v}
                    onClick={() => {
                      if (staff.role === UserRole.ADMIN) return; // Admin permissions are locked
                      togglePermission(staff, v);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      staff.permissions.includes(v) 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' 
                        : 'bg-slate-50 border-slate-100 text-slate-400'
                    } ${staff.role === UserRole.ADMIN ? 'cursor-not-allowed opacity-80' : ''}`}
                  >
                    {v.replace('_', ' ').charAt(0).toUpperCase() + v.replace('_', ' ').slice(1)}
                  </button>
                ))}
                <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 border border-emerald-100 text-emerald-600 opacity-60">
                  Sales (Auto)
                </span>
                {staff.role === UserRole.ADMIN && (
                  <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 border border-indigo-100 text-indigo-600 opacity-60">
                    Staff (Auto)
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StaffManager;
