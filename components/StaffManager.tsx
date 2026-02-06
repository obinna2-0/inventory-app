
import React, { useState } from 'react';
import { StaffMember, View } from '../types';

interface StaffManagerProps {
  staffList: StaffMember[];
  addStaff: (name: string) => void;
  updateStaffPermissions: (id: string, perms: View[]) => void;
  deleteStaff: (id: string) => void;
}

const StaffManager: React.FC<StaffManagerProps> = ({ staffList, addStaff, updateStaffPermissions, deleteStaff }) => {
  const [newName, setNewName] = useState('');

  const togglePermission = (staff: StaffMember, view: View) => {
    const newPerms = staff.permissions.includes(view)
      ? staff.permissions.filter(v => v !== view)
      : [...staff.permissions, view];
    updateStaffPermissions(staff.id, newPerms);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Staff Management</h2>
        <p className="text-sm text-slate-500">Add employees and control access</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <label className="block text-xs font-black text-slate-600 uppercase mb-2">Add New Employee</label>
        <div className="flex gap-2">
          <input 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
            placeholder="Full Name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <button 
            onClick={() => { if (newName.trim()) { addStaff(newName.trim()); setNewName(''); } }}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-md"
          >
            Add
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 font-medium">* Default password: 1234</p>
      </div>

      <div className="space-y-4">
        {staffList.filter(s => s.id !== 'admin').map(staff => (
          <div key={staff.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 text-lg">{staff.name}</h3>
              <button 
                onClick={() => { if (confirm(`Delete ${staff.name}?`)) deleteStaff(staff.id); }} 
                className="text-rose-500 text-sm font-bold hover:underline"
              >
                Delete
              </button>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Permissions</p>
              <div className="flex flex-wrap gap-2">
                {(['inventory', 'debtors', 'history', 'analysis'] as View[]).map(v => (
                  <button 
                    key={v}
                    onClick={() => togglePermission(staff, v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      staff.permissions.includes(v) 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' 
                        : 'bg-slate-50 border-slate-100 text-slate-400'
                    }`}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
                <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 border border-emerald-100 text-emerald-600 opacity-60">
                  Sales (Auto)
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StaffManager;
