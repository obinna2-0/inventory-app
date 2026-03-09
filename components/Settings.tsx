
import React, { useState } from 'react';
import { UserRole, StaffMember } from '../types';
import { importFromCSV } from '../src/utils/csv';

interface SettingsProps {
  user: StaffMember;
  importData: (data: any) => void;
  exportData: () => string;
  clearAllData: () => void;
  onChangePassword: (id: string, newPass: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, importData, exportData, clearAllData, onChangePassword }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csv = event.target?.result as string;
        const data = importFromCSV(csv);
        if (confirm('Restore Backup? This will overwrite all current data. This action cannot be undone.')) {
          importData(data);
        }
      } catch (err) {
        alert('Invalid backup file. Please provide a valid CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const csv = exportData();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `business_backup_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      alert('Password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    onChangePassword(user.id, newPassword);
    setNewPassword('');
    setConfirmPassword('');
    alert('Password changed successfully!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
        <p className="text-sm text-slate-500">Manage your account and system configuration</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-8">
        <section>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Account Security</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">New Password</label>
              <input 
                type="password"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Confirm Password</label>
              <input 
                type="password"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-slate-900 text-white py-3 rounded-xl font-black text-sm shadow-lg active:scale-95 transition-all"
            >
              Update Password
            </button>
          </form>
        </section>

        {isAdmin && (
          <section className="pt-8 border-t border-slate-100">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Data Management</h3>
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-indigo-900 mb-1">Backup & Restore</p>
                  <p className="text-xs text-indigo-700">Export your data to CSV or restore from a backup file.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all active:scale-95 shadow-md"
                  >
                    <i className="fas fa-file-export"></i> Export CSV
                  </button>
                  <label className="inline-flex items-center gap-2 bg-white text-indigo-600 border border-indigo-200 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer hover:bg-indigo-50 transition-all active:scale-95 shadow-sm">
                    <i className="fas fa-file-import"></i> Restore CSV
                    <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
                  </label>
                </div>
              </div>

              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                <p className="text-sm font-bold text-rose-900 mb-1">Factory Reset</p>
                <p className="text-xs text-rose-700 mb-4">Wipe all inventory, sales, and ledger data. This action is permanent.</p>
                <button 
                  onClick={clearAllData}
                  className="inline-flex items-center gap-2 bg-rose-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-rose-700 transition-all active:scale-95 shadow-md"
                >
                  <i className="fas fa-trash-alt"></i> Clear All Data
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-2">About</h3>
          <p className="text-xs text-slate-400 font-medium">Business Ledger Pro v1.3.0</p>
          <p className="text-[10px] text-slate-400 mt-1 italic">Designed for local-first, privacy-focused business management.</p>
        </section>
      </div>
    </div>
  );
};

export default Settings;
