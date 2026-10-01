'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from "next/image";
export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        })
      });

      const data = await response.json();

      if (data.success) {
        // Store token in localStorage
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        router.push('/admin');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch {
      setError('Error logging in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center pr-12">
        <div className="max-w-md">

  <div className="flex items-center gap-4">

  <Image
    src="/logo1.svg"
    alt="Smart N Logistics"
    width={60}
    height={60}
    className="object-contain"
  />

  <h1 className="text-4xl font-bold text-white">
    Smart N Logistics
  </h1>

</div>


          <p className="text-gray-400 text-lg mb-8">Professional logistics management system</p>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-gray-400 mt-1">✓</span>
              <div>
                <p className="text-white font-semibold">Secure Admin Access</p>
                <p className="text-gray-500 text-sm">Protected dashboard with JWT authentication</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-gray-400 mt-1">✓</span>
              <div>
                <p className="text-white font-semibold">Real-time Analytics</p>
                <p className="text-gray-500 text-sm">Monitor quotes and responses in real-time</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-gray-400 mt-1">✓</span>
              <div>
                <p className="text-white font-semibold">Email Management</p>
                <p className="text-gray-500 text-sm">Send and track customer communications</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 max-w-md">
        {/* Header */}
        <div className="text-center mb-8 lg:text-left">
          <Link href="/" className="flex items-center gap-2 mb-6 lg:justify-start justify-center">

              <Image
    src="/logo1.svg"   // or /logo.png
    alt="Smart N Logistics"
    width={36}
    height={36}
    className="rounded-md"
  />


            <span className="text-white font-bold text-lg">Admin Panel</span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-gray-400">Sign in to your admin account</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl p-8 shadow-2xl border border-gray-800">
          {/* Email */}
          <div className="mb-6">
            <label className="block text-gray-300 font-semibold text-sm mb-3">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@example.com"
              required
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gray-400 focus:border-transparent outline-none transition"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-gray-300 font-semibold text-sm mb-3">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 pr-12 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gray-400 focus:border-transparent outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition text-sm font-semibold"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 border border-gray-700 hover:border-gray-600"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Back Link */}
        <div className="text-center mt-8">
          <Link href="/" className="text-gray-500 hover:text-gray-300 text-sm transition">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}