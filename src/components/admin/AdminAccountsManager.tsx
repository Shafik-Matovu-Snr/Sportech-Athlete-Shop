import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Mail,
  User,
  Shield,
  Key,
  Lock,
  Building,
  ToggleLeft,
  ToggleRight,
  Sparkles,
} from 'lucide-react';
import { adminAccountsService, AdminAccount, MASTER_ADMIN_EMAIL } from '../../services/adminAccounts';
import { useAuth } from '../../context/AuthContext';

export const AdminAccountsManager: React.FC = () => {
  const { user, isDemoAdminMode, setDemoAdminMode } = useAuth();
  const [accounts, setAccounts] = useState<AdminAccount[]>(() => adminAccountsService.getLocalAccounts());
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New staff form state
  const [isAdding, setIsAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'store_manager' | 'inventory_staff' | 'super_admin'>('store_manager');
  const [newDepartment, setNewDepartment] = useState('Lugogo Dispatch & Sales');

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const list = await adminAccountsService.getAdminAccounts();
      setAccounts(list);
    } catch (err) {
      console.warn('Error loading admin accounts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
    const handleUpdate = () => {
      setAccounts(adminAccountsService.getLocalAccounts());
    };
    window.addEventListener('sportech_admin_registry_updated', handleUpdate);
    return () => window.removeEventListener('sportech_admin_registry_updated', handleUpdate);
  }, []);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!newEmail.trim() || !newEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    try {
      await adminAccountsService.addAdminAccount({
        email: newEmail.trim(),
        fullName: newName.trim() || 'Store Administrator',
        role: newRole,
        department: newDepartment.trim() || 'Operations',
      });

      setSuccessMsg(`Admin access successfully granted to ${newEmail.trim()}!`);
      setNewEmail('');
      setNewName('');
      setIsAdding(false);
      await loadAccounts();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add admin account.');
    }
  };

  const handleToggleStatus = async (account: AdminAccount) => {
    setErrorMsg(null);
    try {
      await adminAccountsService.toggleAdminStatus(account.email, !account.isActive);
      setSuccessMsg(
        `Account ${account.email} is now ${!account.isActive ? 'Active (Admin Enabled)' : 'Deactivated'}.`
      );
      await loadAccounts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleDelete = async (email: string) => {
    if (!window.confirm(`Are you sure you want to revoke admin privileges and delete ${email}?`)) {
      return;
    }
    setErrorMsg(null);
    try {
      await adminAccountsService.deleteAdminAccount(email);
      setSuccessMsg(`Admin privileges for ${email} have been revoked.`);
      await loadAccounts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-700">
              Security &amp; Permissions
            </span>
            <span className="text-xs text-slate-400">Restricted Admin Area</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 mt-1">Store Administrators &amp; Staff Roles</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Only authorized administrators listed here can access this console, manage products, view customer orders, and alter settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 btn-vivid-blue text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isAdding ? 'Cancel' : 'Add New Admin / Staff'}</span>
        </button>
      </div>

      {/* Add New Staff / Admin Form */}
      {isAdding && (
        <form onSubmit={handleAddAccount} className="p-5 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-4 animate-in fade-in">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-950">
            <Shield className="w-4 h-4 text-[#245BFF]" />
            <span>Grant Admin Rights to a New Account</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Email Address (Login ID)</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="e.g. manager@sportech.ug or gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
              <p className="text-[10px] text-slate-400">The account holder will automatically receive admin console access upon sign in.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. John Okello"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Role &amp; Permissions</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
              >
                <option value="store_manager">Store Manager (Products, Orders, CMS)</option>
                <option value="inventory_staff">Inventory Staff (Stock &amp; Dispatch)</option>
                <option value="super_admin">Super Admin (Full Access &amp; Settlement)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Department / Location</label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Lugogo Sports Precinct Counter"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-blue-100">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 btn-secondary text-xs rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 btn-vivid-blue text-xs font-bold rounded-xl cursor-pointer shadow-xs"
            >
              Authorize Account
            </button>
          </div>
        </form>
      )}

      {/* Accounts List */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
          Authorized Store Personnel ({accounts.length})
        </div>

        {accounts.map((acc) => {
          const isMaster = acc.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
          return (
            <div
              key={acc.id}
              className={`p-4 rounded-2xl border transition-all bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isMaster
                  ? 'border-blue-200 shadow-2xs bg-gradient-to-r from-blue-50/30 to-white'
                  : acc.isActive
                  ? 'border-slate-200 shadow-2xs'
                  : 'border-slate-200/60 bg-slate-50/60 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isMaster
                      ? 'bg-[#245BFF] text-white shadow-xs'
                      : acc.isActive
                      ? 'bg-blue-100 text-[#245BFF]'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900">{acc.fullName}</span>
                    {isMaster && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 text-[#245BFF]">
                        Master Owner
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                      {acc.role.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="font-mono text-slate-700">{acc.email}</span>
                    <span>•</span>
                    <span>{acc.department || 'Operations'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                {isMaster ? (
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    Root Privileges Permanent
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(acc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                        acc.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {acc.isActive ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Enabled</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(acc.email)}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Revoke Admin Access"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Internal Developer Mode Toggle - Only inside the admin dashboard */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Developer &amp; Testing Mode</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Allows running in preview simulation mode during development. This control is private to this admin panel.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDemoAdminMode(!isDemoAdminMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              isDemoAdminMode
                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {isDemoAdminMode ? 'Preview Simulation ON' : 'Standard Mode'}
          </button>
        </div>
      </div>
    </div>
  );
};
