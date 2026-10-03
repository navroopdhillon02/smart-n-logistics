'use client';

import { useEffect, useState } from 'react';

type EmployeeSummary = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  bookings: number;
  trackingUpdates: number;
  edits: number;
  podUploads: number;
  estimatedActiveMinutes: number;
  pendingPods: Array<{ cnsNumber: string }>;
};

type ActivityItem = {
  employeeName: string;
  cnsNumber: string;
  action: string;
  timestamp: string;
};

function localDateValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function dayBounds(dateValue: string) {
  const start = new Date(`${dateValue}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

function formatActiveTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
}

export default function EmployeeActivityTab({ theme }: { theme: 'light' | 'dark' }) {
  const dark = theme === 'dark';
  const panel = dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const heading = dark ? 'text-white' : 'text-gray-900';
  const muted = dark ? 'text-gray-400' : 'text-gray-600';
  const [date, setDate] = useState(() => localDateValue(new Date()));
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadActivity = async () => {
      setLoading(true);
      setError('');
      setEmployees([]);
      setActivity([]);
      try {
        const bounds = dayBounds(date);
        const token = localStorage.getItem('adminToken');
        const response = await fetch(
          `/api/admin/employee-activity?start=${encodeURIComponent(bounds.start)}&end=${encodeURIComponent(bounds.end)}`,
          { headers: { Authorization: `Bearer ${token || ''}` } }
        );
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Failed to load employee activity');
        if (!cancelled) {
          setEmployees(data.employees);
          setActivity(data.activity);
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'Failed to load employee activity');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadActivity();
    return () => { cancelled = true; };
  }, [date]);

  const pendingPodCount = employees.reduce((total, employee) => total + employee.pendingPods.length, 0);
  const totalBookings = employees.reduce((total, employee) => total + employee.bookings, 0);
  const totalUpdates = employees.reduce((total, employee) => total + employee.trackingUpdates, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className={`${panel} rounded-xl border p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className={`text-lg font-bold ${heading}`}>Employee Activity</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Daily work is summarized from recorded consignment actions. Active time is an estimate that counts no more than 15 minutes between actions; it is not background or idle-time monitoring. Older tracking records use their saved update times; detailed edit auditing starts when this feature is deployed.
            </p>
          </div>
          <label className={`flex items-center gap-2 text-sm font-semibold ${heading}`}>
            Day
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value || localDateValue(new Date()))}
              className={`rounded-lg border px-3 py-2 ${dark ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'}`}
            />
          </label>
        </div>
      </section>

      {error && <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-500" role="alert">{error}</p>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Consignments booked', value: totalBookings, color: 'text-blue-500' },
          { label: 'Tracking updates', value: totalUpdates, color: 'text-amber-500' },
          { label: 'PODs pending (all time)', value: pendingPodCount, color: 'text-red-500' },
        ].map((metric) => (
          <div key={metric.label} className={`${panel} rounded-xl border p-4`}>
            <p className={`text-xs font-semibold uppercase ${muted}`}>{metric.label}</p>
            <p className={`mt-2 text-3xl font-bold ${metric.color}`}>{loading ? '—' : metric.value}</p>
          </div>
        ))}
      </div>

      <section className={`${panel} overflow-hidden rounded-xl border`}>
        <h3 className={`p-4 text-base font-bold sm:p-5 ${heading}`}>Daily employee summary</h3>
        {loading ? (
          <p className={`px-4 pb-5 text-sm ${muted}`}>Loading activity…</p>
        ) : employees.length === 0 ? (
          <p className={`px-4 pb-5 text-sm ${muted}`}>No employee accounts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className={dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}>
                <tr>
                  {['Employee', 'Status', 'Booked', 'Tracking updates', 'Other edits', 'POD updates', 'Est. active', 'POD pending (booker)'].map((label) => (
                    <th key={label} className="px-4 py-3 text-xs font-semibold uppercase">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${dark ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className={`px-4 py-3 ${heading}`}>
                      <p className="font-semibold">{employee.name}</p>
                      <p className={`text-xs ${muted}`}>{employee.email}</p>
                    </td>
                    <td className={`px-4 py-3 ${employee.active ? 'text-green-500' : muted}`}>{employee.active ? 'Active account' : 'Inactive account'}</td>
                    <td className={`px-4 py-3 ${heading}`}>{employee.bookings}</td>
                    <td className={`px-4 py-3 ${heading}`}>{employee.trackingUpdates}</td>
                    <td className={`px-4 py-3 ${heading}`}>{employee.edits}</td>
                    <td className={`px-4 py-3 ${heading}`}>{employee.podUploads}</td>
                    <td className={`px-4 py-3 ${heading}`}>{formatActiveTime(employee.estimatedActiveMinutes)}</td>
                    <td className={`px-4 py-3 ${employee.pendingPods.length ? 'font-semibold text-red-500' : heading}`}>
                      {employee.pendingPods.length
                        ? employee.pendingPods.map((pod) => pod.cnsNumber).join(', ')
                        : 'None'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={`${panel} overflow-hidden rounded-xl border`}>
        <h3 className={`p-4 text-base font-bold sm:p-5 ${heading}`}>Recent recorded actions</h3>
        {loading ? (
          <p className={`px-4 pb-5 text-sm ${muted}`}>Loading activity…</p>
        ) : activity.length === 0 ? (
          <p className={`px-4 pb-5 text-sm ${muted}`}>No employee actions recorded for this day.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className={dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}>
                <tr>
                  {['Time', 'Employee', 'Action', 'CNS No.'].map((label) => (
                    <th key={label} className="px-4 py-3 text-xs font-semibold uppercase">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${dark ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {activity.map((item, index) => (
                  <tr key={`${item.cnsNumber}-${item.timestamp}-${index}`}>
                    <td className={`whitespace-nowrap px-4 py-3 ${muted}`}>
                      {new Date(item.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className={`px-4 py-3 ${heading}`}>{item.employeeName}</td>
                    <td className={`px-4 py-3 ${heading}`}>{item.action}</td>
                    <td className={`px-4 py-3 font-semibold ${heading}`}>{item.cnsNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
