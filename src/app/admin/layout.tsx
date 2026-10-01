'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: 'head' | 'employee';
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Login page itself doesn't need the guard
    if (pathname === '/admin/login') {
      setChecked(true);
      return;
    }

    const token = localStorage.getItem('adminToken');
    const userRaw = localStorage.getItem('adminUser');

    if (!token || !userRaw) {
      router.replace('/admin/login');
      return;
    }

    let user: AdminUser | null = null;
    try {
      user = JSON.parse(userRaw);
    } catch {
      user = null;
    }

    if (!user) {
      router.replace('/admin/login');
      return;
    }

    // Employees can never reach /admin/employees — head-only page
    if (pathname.startsWith('/admin/employees') && user.role !== 'head') {
      router.replace('/admin');
      return;
    }

    if (pathname === '/admin/profile' && user.role !== 'employee') {
      router.replace('/admin');
      return;
    }

    setChecked(true);
  }, [pathname, router]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gray-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}