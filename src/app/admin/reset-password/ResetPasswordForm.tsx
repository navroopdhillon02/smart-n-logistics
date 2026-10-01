'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

export default function ResetPasswordForm({ initialToken }: { initialToken: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsSuccess, setMessageIsSuccess] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setMessageIsSuccess(false);

    if (initialToken && password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${initialToken ? 'reset-password' : 'forgot-password'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initialToken ? { token: initialToken, password } : { email }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.error || 'Unable to complete this request.');
        return;
      }

      setMessage(data.message);
      setMessageIsSuccess(true);
      if (initialToken) setComplete(true);
    } catch {
      setMessage('Unable to complete this request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none';

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <section className="w-full max-w-md border border-gray-800 bg-gray-900 p-6 sm:p-8">
        <Link href="/admin/login" className="text-sm text-gray-400 hover:text-white">Back to sign in</Link>
        <h1 className="mt-6 text-2xl font-bold text-white">
          {initialToken ? 'Set a new password' : 'Forgot password'}
        </h1>

        {complete ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm text-green-400" role="status">{message}</p>
            <Link href="/admin/login" className="block w-full bg-amber-500 py-3 text-center font-bold text-gray-950 hover:bg-amber-400">
              Go to sign in
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              {initialToken
                ? 'Choose a password with at least 8 characters.'
                : 'Enter your employee account email. If it is registered, we will send a password reset link.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!initialToken ? (
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Employee email address"
                  className={inputClass}
                />
              ) : (
                <>
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="New password"
                    className={inputClass}
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Confirm new password"
                    className={inputClass}
                  />
                </>
              )}

              {message && (
                <p className={`text-sm ${messageIsSuccess ? 'text-green-400' : 'text-red-400'}`} role={messageIsSuccess ? 'status' : 'alert'}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-amber-500 py-3 font-bold text-gray-950 hover:bg-amber-400 disabled:opacity-50"
              >
                {busy ? 'Please wait...' : initialToken ? 'Update password' : 'Send reset link'}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}