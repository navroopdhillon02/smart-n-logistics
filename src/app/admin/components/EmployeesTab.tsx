'use client';

import { useEffect, useState } from 'react';

type Employee = {
  _id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
};

export default function EmployeesTab() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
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

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Create employee */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6">
        <h3 className="text-white font-bold text-base sm:text-lg mb-4">Add Employee</h3>
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <input
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-gray-400 text-sm sm:text-base"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-gray-400 text-sm sm:text-base"
          />
          <input
            type="password"
            placeholder="Temporary password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-gray-400 text-sm sm:text-base"
          />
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
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <h3 className="text-white font-bold text-base sm:text-lg p-4 sm:p-6 pb-0">Employees</h3>
        {loading ? (
          <p className="text-gray-500 p-4 sm:p-6">Loading...</p>
        ) : employees.length === 0 ? (
          <p className="text-gray-500 p-4 sm:p-6">No employees yet.</p>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left min-w-[560px]">
              <thead>
                <tr className="text-gray-400 text-xs uppercase border-t border-gray-800">
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Name</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Email</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-3 whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id} className="border-t border-gray-800">
                    <td className="px-4 sm:px-6 py-4 text-white font-medium whitespace-nowrap">{emp.name}</td>
                    <td className="px-4 sm:px-6 py-4 text-gray-400 whitespace-nowrap">{emp.email}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          emp.active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {emp.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <button
                        onClick={() => toggleActive(emp._id, !emp.active)}
                        className="text-sm text-gray-400 hover:text-white underline whitespace-nowrap"
                      >
                        {emp.active ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}