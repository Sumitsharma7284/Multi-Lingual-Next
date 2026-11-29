'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Building2,
  Plus,
  Edit3,
  Trash2,
  Search,
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  UserCheck,
  UserX,
  ChevronDown,
  X,
  Save
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

type UserRole = 'SUPER_ADMIN' | 'DEPT_ADMIN' | 'OFFICER' | 'REVIEWER' | 'CITIZEN';

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  department?: { _id: string; name: string };
  createdAt: string;
  lastLogin?: string;
}

interface DepartmentRecord {
  _id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  head?: string;
  officerCount?: number;
  createdAt: string;
}

const ROLE_COLORS: Record<UserRole, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-800 border-purple-200',
  DEPT_ADMIN: 'bg-blue-100 text-blue-800 border-blue-200',
  OFFICER: 'bg-teal-100 text-teal-800 border-teal-200',
  REVIEWER: 'bg-amber-100 text-amber-800 border-amber-200',
  CITIZEN: 'bg-slate-100 text-slate-700 border-slate-200',
};

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: '👑 Super Admin',
  DEPT_ADMIN: '🏢 Dept Admin',
  OFFICER: '✍️ Officer',
  REVIEWER: '🔍 Reviewer',
  CITIZEN: '👤 Citizen',
};

// ─── Department Modal ────────────────────────────────────────────────────────
function DepartmentModal({
  dept,
  onClose,
  onSave
}: {
  dept: DepartmentRecord | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const isEdit = !!dept;
  const [name, setName] = useState(dept?.name || '');
  const [code, setCode] = useState(dept?.code || '');
  const [description, setDescription] = useState(dept?.description || '');
  const [head, setHead] = useState(dept?.head || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim() || !code.trim()) {
      setError('Name and Code are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await api.put(`/departments/${dept!._id}`, { name, code, description, head });
      } else {
        await api.post('/departments', { name, code, description, head });
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save department.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-gov-800" />
            <h2 className="text-sm font-bold text-slate-900">
              {isEdit ? 'Edit Department' : 'Create New Department'}
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department Name *</label>
            <input
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ministry of Finance"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department Code *</label>
            <input
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none font-mono uppercase"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. FIN"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief description of department's function"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Head of Department</label>
            <input
              className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none"
              value={head}
              onChange={(e) => setHead(e.target.value)}
              placeholder="e.g. Secretary, Dept of Finance"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-gov-900 hover:bg-gov-800 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving…' : isEdit ? 'Update Department' : 'Create Department'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Edit User Modal ─────────────────────────────────────────────────────────
function EditUserModal({
  user,
  departments,
  onClose,
  onSave
}: {
  user: UserRecord;
  departments: DepartmentRecord[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [role, setRole] = useState<UserRole>(user.role);
  const [deptId, setDeptId] = useState(user.department?._id || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await api.put(`/users/${user._id}`, { role, department: deptId || undefined });
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-sm mx-4">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Edit3 className="w-5 h-5 text-gov-800" />
            <h2 className="text-sm font-bold text-slate-900">Edit User Role</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-xs font-bold text-slate-900">{user.name}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{user.email}</p>
          </div>

          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Role</label>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none appearance-none bg-white"
              >
                <option value="CITIZEN">👤 Citizen (Public)</option>
                <option value="OFFICER">✍️ Government Officer</option>
                <option value="REVIEWER">🔍 Document Reviewer</option>
                <option value="DEPT_ADMIN">🏢 Department Administrator</option>
                <option value="SUPER_ADMIN">👑 Super Administrator</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {(role === 'OFFICER' || role === 'REVIEWER' || role === 'DEPT_ADMIN') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Department</label>
              <div className="relative">
                <select
                  value={deptId}
                  onChange={(e) => setDeptId(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gov-700 focus:outline-none appearance-none bg-white"
                >
                  <option value="">— No Department —</option>
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-gov-900 hover:bg-gov-800 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving…' : 'Update User'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Page ──────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'users' | 'departments'>('users');
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');

  // Modals
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editingDept, setEditingDept] = useState<DepartmentRecord | null | undefined>(undefined);
  // undefined = closed, null = creating new, DepartmentRecord = editing existing

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Guard: Super Admin only ──
  useEffect(() => {
    if (user && user.role !== 'SUPER_ADMIN') {
      router.replace('/dashboard');
    }
  }, [user, router]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ users: UserRecord[] }>('/users');
      setUsers(res.users || []);
    } catch {
      showToast('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ departments: DepartmentRecord[] }>('/departments');
      setDepartments(res.departments || []);
    } catch {
      showToast('Failed to load departments.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    else fetchDepartments();
  }, [activeTab, fetchUsers, fetchDepartments]);

  const toggleUserActive = async (u: UserRecord) => {
    try {
      await api.put(`/users/${u._id}`, { isActive: !u.isActive });
      setUsers((prev) =>
        prev.map((x) => (x._id === u._id ? { ...x, isActive: !u.isActive } : x))
      );
      showToast(`User ${!u.isActive ? 'activated' : 'deactivated'} successfully.`);
    } catch {
      showToast('Failed to update user status.', 'error');
    }
  };

  const deleteDepartment = async (d: DepartmentRecord) => {
    if (!confirm(`Delete department "${d.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/departments/${d._id}`);
      setDepartments((prev) => prev.filter((x) => x._id !== d._id));
      showToast('Department deleted.');
    } catch {
      showToast('Failed to delete department.', 'error');
    }
  };

  // ── Filtered views ──
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchSearch && matchRole;
  });

  const filteredDepts = departments.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.code.toLowerCase().includes(search.toLowerCase())
  );

  if (!user || user.role !== 'SUPER_ADMIN') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-2">
          <Shield className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Access Restricted</p>
          <p className="text-xs text-slate-400">Super Administrator access required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {/* ── Toast ── */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] flex items-center space-x-2 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold transition-all border
            ${toast.type === 'success'
              ? 'bg-teal-50 text-teal-800 border-teal-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
        >
          {toast.type === 'success'
            ? <CheckCircle className="w-4 h-4" />
            : <AlertCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ── Modals ── */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          departments={departments}
          onClose={() => setEditingUser(null)}
          onSave={() => { fetchUsers(); showToast('User updated successfully.'); }}
        />
      )}
      {editingDept !== undefined && (
        <DepartmentModal
          dept={editingDept}
          onClose={() => setEditingDept(undefined)}
          onSave={() => { fetchDepartments(); showToast(editingDept ? 'Department updated.' : 'Department created.'); }}
        />
      )}

      {/* ── Header ── */}
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-gov-900 flex items-center justify-center">
            <Shield className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">Administration Panel</h1>
            <p className="text-xs text-slate-500">Manage platform users and government departments</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Active Users', value: users.filter((u) => u.isActive).length, icon: UserCheck, color: 'text-teal-600 bg-teal-50' },
            { label: 'Departments', value: departments.length, icon: Building2, color: 'text-purple-600 bg-purple-50' },
            { label: 'Officers', value: users.filter((u) => u.role === 'OFFICER').length, icon: Shield, color: 'text-amber-600 bg-amber-50' },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center space-x-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900">{s.value}</p>
                <p className="text-[11px] text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200">
          {(['users', 'departments'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSearch(''); setRoleFilter(''); }}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 text-xs font-semibold transition-colors
                ${activeTab === tab
                  ? 'text-gov-900 bg-gov-50 border-b-2 border-gov-800'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
            >
              {tab === 'users' ? <Users className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              <span className="capitalize">{tab === 'users' ? 'User Management' : 'Department Management'}</span>
            </button>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-700 focus:outline-none bg-white"
              placeholder={activeTab === 'users' ? 'Search by name or email…' : 'Search by name or code…'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {activeTab === 'users' && (
            <div className="relative">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
                className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 pr-7 focus:ring-2 focus:ring-gov-700 focus:outline-none appearance-none bg-white"
              >
                <option value="">All Roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="DEPT_ADMIN">Dept Admin</option>
                <option value="OFFICER">Officer</option>
                <option value="REVIEWER">Reviewer</option>
                <option value="CITIZEN">Citizen</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
            </div>
          )}

          <button
            onClick={() => activeTab === 'users' ? fetchUsers() : fetchDepartments()}
            className="p-1.5 border border-slate-300 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {activeTab === 'departments' && (
            <button
              onClick={() => setEditingDept(null)}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-gov-900 text-white text-xs font-semibold rounded-lg hover:bg-gov-800 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Department</span>
            </button>
          )}
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center space-y-3">
              <div className="w-8 h-8 border-2 border-gov-800 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500">Loading…</p>
            </div>
          </div>
        ) : activeTab === 'users' ? (
          /* ── Users Table ── */
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Name / Email</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Role</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Department</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Joined</th>
                  <th className="text-right px-4 py-3 font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${ROLE_COLORS[u.role]}`}>
                          {ROLE_LABELS[u.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {u.department?.name || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {u.isActive ? (
                          <span className="inline-flex items-center space-x-1 text-teal-700 font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-slate-400 font-semibold">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => setEditingUser(u)}
                            title="Edit Role"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-gov-800 hover:bg-gov-50 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => toggleUserActive(u)}
                            title={u.isActive ? 'Deactivate User' : 'Activate User'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.isActive
                                ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                                : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50'
                            }`}
                          >
                            {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* ── Departments Table ── */
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Code</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Head</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Created</th>
                  <th className="text-right px-4 py-3 font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDepts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
                      No departments found.
                    </td>
                  </tr>
                ) : (
                  filteredDepts.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-7 h-7 rounded-lg bg-gov-100 flex items-center justify-center">
                            <Building2 className="w-4 h-4 text-gov-800" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{d.name}</p>
                            {d.description && (
                              <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{d.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-gov-800 bg-gov-50 px-2 py-0.5 rounded">
                          {d.code}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {d.head || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {d.isActive !== false ? (
                          <span className="inline-flex items-center space-x-1 text-teal-700 font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-slate-400 font-semibold">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(d.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => setEditingDept(d)}
                            title="Edit Department"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-gov-800 hover:bg-gov-50 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteDepartment(d)}
                            title="Delete Department"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer row count */}
        <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-400">
          {activeTab === 'users'
            ? `Showing ${filteredUsers.length} of ${users.length} users`
            : `Showing ${filteredDepts.length} of ${departments.length} departments`}
        </div>
      </div>
    </div>
  );
}
