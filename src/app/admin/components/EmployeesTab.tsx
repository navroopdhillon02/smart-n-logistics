'use client';

import { Fragment, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

type Employee = {
  _id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
};

export default function EmployeesTab({ theme }: { theme: 'light' | 'dark' }) {
  const dark = theme === 'dark';
  const panel = dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const heading = dark ? 'text-white' : 'text-gray-900';
  const muted = dark ? 'text-gray-400' : 'text-gray-600';
  const field = dark
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:ring-gray-400'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-amber-500';
  const tableBorder = dark ? 'border-gray-800' : 'border-gray-200';
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [resetEmployeeId, setResetEmployeeId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [savingReset, setSavingReset] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetSucceeded, setResetSucceeded] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/employees', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setEmployees(data.employees);
      } else {
        setError(data.error || 'Failed to load employees');
      }
    } catch {
      setError('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setForm({ name: '', email: '', password: '' });
        loadEmployees();
      } else {
        setError(data.error || 'Failed to create employee');
      }
    } catch {
      setError('Failed to create employee');
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (employeeId: string, active: boolean) => {
    try {
      await fetch('/api/employees', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeId, active }),
      });
      loadEmployees();
    } catch {
      setError('Failed to update employee status');
    }
  };

  const deleteEmployee = async (employee: Employee) => {
    if (!window.confirm(`Permanently delete ${employee.name} (${employee.email})? This cannot be undone.`)) return;

    setError('');
    setDeletingId(employee._id);
    try {
      const res = await fetch('/api/employees', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeId: employee._id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to delete employee');
        return;
      }
      setEmployees((current) => current.filter((item) => item._id !== employee._id));
    } catch {
      setError('Failed to delete employee');
    } finally {
      setDeletingId(null);
    }
  };

  const resetEmployeePassword = async (event: React.FormEvent<HTMLFormElement>, employeeId: string) => {
    event.preventDefault();
    setSavingReset(true);
    setResetMessage('');
    setResetSucceeded(false);
    try {
      const res = await fetch('/api/employees', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ employeeId, newPassword: resetPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setResetMessage(data.error || 'Failed to reset password');
        return;
      }
      setResetSucceeded(true);
      setResetMessage('Password reset. Share this temporary password securely. It will disappear when this panel is closed or the page reloads.');
    } catch {
      setResetMessage('Failed to reset password');
    } finally {
      setSavingReset(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Create employee */}
      <div className={`${panel} border rounded-xl p-4 sm:p-6`}>
        <h3 className={`${heading} font-bold text-base sm:text-lg mb-4`}>Add Employee</h3>
        {error && <p className={`${dark ? 'text-red-400' : 'text-red-600'} text-sm mb-4`}>{error}</p>}
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <input
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className={`px-4 py-3 border rounded-lg outline-none focus:ring-2 text-sm sm:text-base ${field}`}
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className={`px-4 py-3 border rounded-lg outline-none focus:ring-2 text-sm sm:text-base ${field}`}
          />
          <div className="relative">
            <input
              type={showTemporaryPassword ? 'text' : 'password'}
              placeholder="Temporary password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className={`w-full px-4 py-3 pr-16 border rounded-lg outline-none focus:ring-2 text-sm sm:text-base ${field}`}
            />
            <button
              type="button"
              onClick={() => setShowTemporaryPassword((visible) => !visible)}
              aria-label={showTemporaryPassword ? 'Hide temporary password' : 'Show temporary password'}
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold ${dark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              {showTemporaryPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="sm:col-span-3 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold py-3 rounded-lg transition disabled:opacity-50 text-sm sm:text-base"
          >
            {creating ? 'Creating...' : 'Create Employee Account'}
          </button>
        </form>
      </div>

      {/* Employee list — mobile fix: horizontally scrollable table so
          columns don't get crushed on narrow screens */}
      <div className={`${panel} border rounded-xl overflow-hidden`}>
        <h3 className={`${heading} font-bold text-base sm:text-lg p-4 sm:p-6 pb-0`}>Employees</h3>
        {loading ? (
          <p className={`${muted} p-4 sm:p-6`}>Loading...</p>
        ) : employees.length === 0 ? (
          <p className={`${muted} p-4 sm:p-6`}>No employees yet.</p>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left min-w-[640px]">
              <thead>
                <tr className={`${muted} text-xs uppercase border-t ${tableBorder}`}>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Name</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Email</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Account actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <Fragment key={emp._id}>
                  <tr className={`border-t ${tableBorder}`}>
                    <td className={`px-4 sm:px-6 py-4 ${heading} font-medium whitespace-nowrap`}>{emp.name}</td>
                    <td className={`px-4 sm:px-6 py-4 ${muted} whitespace-nowrap`}>{emp.email}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          emp.active
                            ? dark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-700'
                            : dark ? 'bg-red-500/10 text-red-400' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {emp.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => toggleActive(emp._id, !emp.active)}
                          className={`text-sm underline whitespace-nowrap ${dark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
                        >
                          {emp.active ? 'Deactivate' : 'Reactivate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetEmployeeId(resetEmployeeId === emp._id ? null : emp._id);
                            setResetPassword('');
                            setResetMessage('');
                            setResetSucceeded(false);
                            setShowResetPassword(false);
                          }}
                          className={`text-sm underline whitespace-nowrap ${dark ? 'text-amber-400 hover:text-amber-300' : 'text-amber-700 hover:text-amber-900'}`}
                        >
                          {resetEmployeeId === emp._id ? 'Close password' : 'Reset password'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEmployee(emp)}
                          disabled={deletingId === emp._id}
                          aria-label={`Delete ${emp.name}`}
                          title="Delete employee"
                          className="inline-flex items-center justify-center rounded-md p-2 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-wait disabled:opacity-50"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {resetEmployeeId === emp._id && (
                    <tr className={`border-t ${tableBorder} ${dark ? 'bg-gray-950/60' : 'bg-gray-50'}`}>
                      <td colSpan={4} className="px-4 py-4 sm:px-6">
                        <form onSubmit={(event) => resetEmployeePassword(event, emp._id)} className="max-w-xl space-y-3">
                          <p className={`text-sm font-semibold ${heading}`}>Set a new temporary password for {emp.name}</p>
                          <div className="relative">
                            <input
                              type={showResetPassword ? 'text' : 'password'}
                              value={resetPassword}
                              onChange={(event) => setResetPassword(event.target.value)}
                              minLength={8}
                              required
                              autoComplete="new-password"
                              placeholder="New temporary password (minimum 8 characters)"
                              className={`w-full rounded-lg border px-4 py-3 pr-16 text-sm outline-none focus:ring-2 ${field}`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetPassword((visible) => !visible)}
                              aria-label={showResetPassword ? 'Hide new temporary password' : 'Show new temporary password'}
                              className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold ${dark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
                            >
                              {showResetPassword ? 'Hide' : 'Show'}
                            </button>
                          </div>
                          {resetMessage && (
                            <p className={`text-sm ${resetSucceeded ? dark ? 'text-green-400' : 'text-green-700' : dark ? 'text-red-400' : 'text-red-600'}`} role={resetSucceeded ? 'status' : 'alert'}>
                              {resetMessage}
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={savingReset}
                            className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-gray-950 transition hover:bg-amber-400 disabled:opacity-50"
                          >
                            {savingReset ? 'Saving...' : resetSucceeded ? 'Reset password again' : 'Save new password'}
                          </button>
                        </form>
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}