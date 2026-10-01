'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

type EmployeeProfile = { name: string; email: string };

export default function EmployeeProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<EmployeeProfile>({ name: '', email: '' });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.replace('/admin/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Unable to load profile.');
        setProfile(data.profile);
      })
      .catch((error: unknown) => {
        setProfileMessage(error instanceof Error ? error.message : 'Unable to load profile.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage('');
    setProfileSaved(false);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setProfileMessage(data.error || 'Unable to save your profile.');
        return;
      }

      setProfile(data.profile);
      const userData = localStorage.getItem('adminUser');
      if (userData) {
        const user = JSON.parse(userData);
        localStorage.setItem('adminUser', JSON.stringify({ ...user, ...data.profile }));
      }
      setProfileSaved(true);
      setProfileMessage('Your profile has been updated.');
    } catch {
      setProfileMessage('Unable to save your profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordSaved(false);

    if (newPassword !== confirmPassword) {
      setPasswordMessage('The new passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setPasswordMessage(data.error || 'Unable to change your password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSaved(true);
      setPasswordMessage(data.message || 'Password changed successfully.');
    } catch {
      setPasswordMessage('Unable to change your password. Please try again.');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass = 'w-full max-w-xl px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none';

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      <header className="border-b border-gray-700 bg-gray-800">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase text-amber-400">Employee account</p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">Profile</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-sm font-semibold text-gray-300 hover:text-white">
              Back to dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-3 py-2 text-sm font-semibold text-red-300 transition hover:border-red-400 hover:bg-red-500/10 hover:text-red-200"
            >
              <LogOut size={16} aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {loading ? (
          <p className="text-sm text-gray-400" role="status">Loading profile...</p>
        ) : (
          <>
            <section aria-labelledby="contact-heading" className="pb-9">
              <h2 id="contact-heading" className="text-lg font-bold">Contact details</h2>
              <p className="mt-1 text-sm leading-6 text-gray-400">
                Your email is used to sign in and receive account communications. Changing it updates your login email.
              </p>

              <form onSubmit={handleProfileSubmit} className="mt-6 max-w-2xl space-y-5">
                <div className="space-y-2">
                  <label htmlFor="profile-name" className="block text-sm font-medium text-gray-300">
                  Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={profile.name}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                    className={`block ${inputClass}`}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="profile-email" className="block text-sm font-medium text-gray-300">
                  Email for sign-in and communications
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={profile.email}
                    onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                    className={`block ${inputClass}`}
                  />
                </div>

                {profileMessage && (
                  <p className={`text-sm ${profileSaved ? 'text-green-400' : 'text-red-400'}`} role={profileSaved ? 'status' : 'alert'}>
                    {profileMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full rounded-lg bg-amber-500 px-5 py-3 font-bold text-gray-950 transition hover:bg-amber-400 disabled:opacity-50 sm:w-auto"
                >
                  {savingProfile ? 'Saving...' : 'Save contact details'}
                </button>
              </form>
            </section>

            <section aria-labelledby="password-heading" className="border-t border-gray-700 pt-8">
              <h2 id="password-heading" className="text-lg font-bold">Change password</h2>
              <p className="mt-1 text-sm leading-6 text-gray-400">
                Replace the temporary password with a new password of at least 8 characters.
              </p>

              <form onSubmit={handlePasswordSubmit} className="mt-6 max-w-2xl space-y-5">
                <div className="space-y-2">
                  <label htmlFor="current-password" className="block text-sm font-medium text-gray-300">
                  Current password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    className={`block ${inputClass}`}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="new-password" className="block text-sm font-medium text-gray-300">
                  New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    className={`block ${inputClass}`}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300">
                  Confirm new password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className={`block ${inputClass}`}
                  />
                </div>

                {passwordMessage && (
                  <p className={`text-sm ${passwordSaved ? 'text-green-400' : 'text-red-400'}`} role={passwordSaved ? 'status' : 'alert'}>
                    {passwordMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full rounded-lg bg-amber-500 px-5 py-3 font-bold text-gray-950 transition hover:bg-amber-400 disabled:opacity-50 sm:w-auto"
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </section>

            {!profile.name && profileMessage && (
              <button onClick={() => router.push('/admin/login')} className="mt-6 text-sm text-amber-400 hover:text-amber-300">
                Return to sign in
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}