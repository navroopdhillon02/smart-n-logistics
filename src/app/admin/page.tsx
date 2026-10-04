'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { UserRound, Trash2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import ConsignmentsTab from '../components/ConsignmentsTab';
import EmployeesTab from '../admin/components/EmployeesTab';
import EmployeeActivityTab from '../admin/components/EmployeeActivityTab';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingQuoteId, setDeletingQuoteId] = useState<string | null>(null);
  const [quotePendingDelete, setQuotePendingDelete] = useState<any>(null);
  const [deleteQuoteError, setDeleteQuoteError] = useState('');
  const [activeTab, setActiveTab] = useState<'quotes' | 'consignments' | 'employees' | 'activity'>('consignments');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'reviewed' | 'responded'>('all');
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyStatus, setReplyStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [replyStatusMessage, setReplyStatusMessage] = useState('');
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const userData = localStorage.getItem('adminUser');
    if (!token || !userData) {
      router.push('/admin/login');
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    if (parsedUser.role === 'head') {
      setLoading(true);
      fetch('/api/quotes', { headers: { Authorization: `Bearer ${token}` } })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to load quotes');
          setQuotes(data.quotes || []);
        })
        .catch((error) => console.error('Error fetching quotes:', error))
        .finally(() => setLoading(false));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/admin/login');
  };

  const handleDeleteQuote = async () => {
    if (!quotePendingDelete) return;
    const quote = quotePendingDelete;
    setDeletingQuoteId(quote._id);
    setDeleteQuoteError('');
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/quotes', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quoteId: quote._id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDeleteQuoteError(data.error || 'Failed to delete quote request. Please try again.');
        return;
      }
      setQuotes((current) => current.filter((item) => item._id !== quote._id));
      setSelectedQuote((current: any) => current?._id === quote._id ? null : current);
      setQuotePendingDelete(null);
    } catch {
      setDeleteQuoteError('Failed to delete quote request. Please try again.');
    } finally {
      setDeletingQuoteId(null);
    }
  };

  const handleSendReply = async () => {
    if (!selectedQuote || !replyMessage.trim()) return;
    setSendingReply(true);
    setReplyStatus('idle');
    try {
      const res = await fetch('/api/quotes/send-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: selectedQuote._id,
          email: selectedQuote.email,
          message: replyMessage,
        }),
      });
      if (res.ok) {
        setReplyStatus('success');
        setReplyStatusMessage('Email sent successfully!');
        setReplyMessage('');
        const updated = { ...selectedQuote, status: 'responded', response: replyMessage };
        setSelectedQuote(updated);
        setQuotes(quotes.map(q => q._id === selectedQuote._id ? updated : q));
        setTimeout(() => setReplyStatus('idle'), 3000);
      } else {
        setReplyStatus('error');
        setReplyStatusMessage('Failed to send email. Please try again.');
      }
    } catch (error) {
      setReplyStatus('error');
      setReplyStatusMessage('An error occurred while sending the email.');
    } finally {
      setSendingReply(false);
    }
  };

  const filteredQuotes = statusFilter === 'all'
    ? quotes
    : quotes.filter(q => q.status === statusFilter);

  const totalQuotes = quotes.length;
  const pendingCount = quotes.filter(q => q.status === 'pending').length;
  const reviewedCount = quotes.filter(q => q.status === 'reviewed').length;
  const respondedCount = quotes.filter(q => q.status === 'responded').length;
  const responseRate = totalQuotes > 0 ? Math.round((respondedCount / totalQuotes) * 100) : 0;

  const isHead = user?.role === 'head';

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
        Loading...
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>

      {/* ── Navbar ──
          Mobile fix: wraps to two rows on narrow screens instead of
          squashing/overflowing — logo+title on row 1, controls on row 2. */}
      <nav className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap gap-y-3 justify-between items-center">
          <div className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/logo1.svg"
              alt="Smart N Logistics"
              width={32}
              height={32}
              className={`rounded-md transition-all w-8 h-8 sm:w-9 sm:h-9 ${theme === 'light' ? 'invert' : ''}`}
            />
            <h1 className={`font-bold text-base sm:text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {isHead ? 'Admin Dashboard' : 'SNLS Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
            <div className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              <span>Welcome, </span>
              <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {isHead ? 'Admin' : user.name}
              </span>
            </div>
            {!isHead && (
              <Link
                href="/admin/profile"
                aria-label="Open employee profile"
                title="Profile"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${theme === 'dark' ? 'border-gray-600 text-gray-300 hover:border-amber-400 hover:text-amber-300' : 'border-gray-300 text-gray-600 hover:border-amber-500 hover:text-amber-600'}`}
              >
                <UserRound size={19} aria-hidden="true" />
              </Link>
            )}
            <ThemeToggle theme={theme} setTheme={setTheme} />
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-semibold transition text-xs sm:text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main Tabs: Quotes vs Consignments vs Employees ──
          Mobile fix: horizontally scrollable instead of wrapping awkwardly
          or overflowing the screen edge. */}
      <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto no-scrollbar">
          {isHead && (
            <button
              onClick={() => setActiveTab('quotes')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm whitespace-nowrap transition border-b-2 flex-shrink-0 ${
                activeTab === 'quotes'
                  ? `border-blue-500 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
                  : `border-transparent ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
              }`}
            >
              Quote Requests
            </button>
          )}
          <button
            onClick={() => setActiveTab('consignments')}
            className={`px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm whitespace-nowrap transition border-b-2 flex-shrink-0 ${
              activeTab === 'consignments'
                ? `border-blue-500 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
                : `border-transparent ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
            }`}
          >
            Consignments
          </button>

          {/* Head-only tab — employees never see this */}
          {isHead && (
            <button
              onClick={() => setActiveTab('employees')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm whitespace-nowrap transition border-b-2 flex-shrink-0 ${
                activeTab === 'employees'
                  ? `border-blue-500 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
                  : `border-transparent ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
              }`}
            >
              Employees
            </button>
          )}
          {isHead && (
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm whitespace-nowrap transition border-b-2 flex-shrink-0 ${
                activeTab === 'activity'
                  ? `border-blue-500 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
                  : `border-transparent ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
              }`}
            >
              Security
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6">

        {/* ══════════════════════════════════════
            QUOTES TAB
        ══════════════════════════════════════ */}
        {activeTab === 'quotes' && (
          <>
            {/* Stats Row — mobile fix: 2 columns on phones instead of a
                single stacked column that pushes everything else way down */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-3 sm:p-4 border`}>
                <p className={`text-[10px] sm:text-xs font-semibold mb-1 uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Total Quotes</p>
                <h3 className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{totalQuotes}</h3>
                <p className="text-gray-500 text-[10px] sm:text-xs mt-1">All time</p>
              </div>
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-3 sm:p-4 border`}>
                <p className={`text-[10px] sm:text-xs font-semibold mb-1 uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Pending</p>
                <h3 className="text-yellow-500 text-2xl sm:text-3xl font-bold">{pendingCount}</h3>
                <p className="text-gray-500 text-[10px] sm:text-xs mt-1">Awaiting review</p>
              </div>
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-3 sm:p-4 border`}>
                <p className={`text-[10px] sm:text-xs font-semibold mb-1 uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Reviewed</p>
                <h3 className="text-sky-500 text-2xl sm:text-3xl font-bold">{reviewedCount}</h3>
                <p className="text-gray-500 text-[10px] sm:text-xs mt-1">Under review</p>
              </div>
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-3 sm:p-4 border`}>
                <p className={`text-[10px] sm:text-xs font-semibold mb-1 uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Responded</p>
                <h3 className="text-emerald-500 text-2xl sm:text-3xl font-bold">{respondedCount}</h3>
                <p className="text-gray-500 text-[10px] sm:text-xs mt-1">Replied</p>
              </div>
              <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-3 sm:p-4 border col-span-2 sm:col-span-1`}>
                <p className={`text-[10px] sm:text-xs font-semibold mb-1 uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Response Rate</p>
                <h3 className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{responseRate}%</h3>
                <div className={`w-full rounded-full h-2 mt-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`}>
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all"
                    style={{ width: `${responseRate}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Status Filter Tabs — mobile fix: horizontally scrollable
                instead of wrapping into a cramped multi-row mess */}
            <div className={`mb-6 flex gap-1 sm:gap-2 border-b pb-0 overflow-x-auto no-scrollbar ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`}>
              {(['all', 'pending', 'reviewed', 'responded'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm whitespace-nowrap flex-shrink-0 transition capitalize ${
                    statusFilter === filter
                      ? filter === 'all'
                        ? `border-b-2 ${theme === 'dark' ? 'text-white border-gray-400' : 'text-gray-900 border-gray-800'}`
                        : filter === 'pending'
                        ? 'text-yellow-500 border-b-2 border-yellow-500'
                        : filter === 'reviewed'
                        ? 'text-sky-500 border-b-2 border-sky-500'
                        : 'text-emerald-500 border-b-2 border-emerald-500'
                      : `${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'}`
                  }`}
                >
                  {filter === 'all' ? `All (${totalQuotes})`
                    : filter === 'pending' ? `Pending (${pendingCount})`
                    : filter === 'reviewed' ? `Reviewed (${reviewedCount})`
                    : `Responded (${respondedCount})`}
                </button>
              ))}
            </div>

            {/* Quotes List + Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* List */}
              <div className="lg:col-span-2">
                <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg border overflow-hidden`}>
                  <div className={`px-4 sm:px-6 py-3 sm:py-4 border-b flex flex-wrap gap-y-1 justify-between items-center ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'}`}>
                    <h2 className={`font-bold text-base sm:text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Quote Requests</h2>
                    <span className={`text-[11px] sm:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Last updated: {lastRefresh.toLocaleTimeString()}
                    </span>
                  </div>
                  {loading ? (
                    <div className={`p-8 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Loading...</div>
                  ) : filteredQuotes.length === 0 ? (
                    <div className={`p-8 text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No quotes in this category</div>
                  ) : (
                    <div className={`divide-y max-h-96 overflow-y-auto ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-200'}`}>
                      {filteredQuotes.map((quote) => (
                        <div
                          key={quote._id}
                          onClick={() => setSelectedQuote(quote)}
                          className={`p-4 sm:p-6 cursor-pointer transition ${
                            selectedQuote?._id === quote._id
                              ? `${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} border-l-4 border-blue-500`
                              : `${theme === 'dark' ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`
                          }`}
                        >
                          <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                            <div className="min-w-0">
                              <h3 className={`font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{quote.fullName}</h3>
                              <p className={`text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{quote.email}</p>
                            </div>
                            <span className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
                              quote.status === 'pending'
                                ? theme === 'dark' ? 'bg-yellow-600/20 text-yellow-400' : 'bg-yellow-100 text-yellow-800'
                                : quote.status === 'reviewed'
                                ? theme === 'dark' ? 'bg-sky-600/20 text-sky-400' : 'bg-sky-100 text-sky-800'
                                : theme === 'dark' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {quote.status.toUpperCase()}
                            </span>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setQuotePendingDelete(quote);
                                setDeleteQuoteError('');
                              }}
                              disabled={deletingQuoteId === quote._id}
                              aria-label={`Delete quote from ${quote.fullName}`}
                              title="Delete quote request"
                              className="inline-flex items-center justify-center rounded-md p-2 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>{quote.serviceType}</span>
                            <span className="text-gray-500">{new Date(quote.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Detail / Reply Panel — mobile fix: not sticky on small
                  screens (sticky positioning inside a mobile-scrolled page
                  was part of what made this feel broken), and a bounded
                  scroll height instead of max-h-screen. */}
              <div className="lg:col-span-1">
                {selectedQuote ? (
                  <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg border overflow-hidden lg:sticky lg:top-24`}>
                    <div className={`px-4 sm:px-6 py-3 sm:py-4 border-b ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'}`}>
                      <h2 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Quote Details</h2>
                    </div>
                    <div className="p-4 sm:p-6 space-y-4 max-h-[70vh] lg:max-h-[calc(100vh-8rem)] overflow-y-auto">
                      <div className="space-y-3">
                        {[
                          { label: 'Name', value: selectedQuote.fullName },
                          { label: 'Email', value: selectedQuote.email },
                          { label: 'Phone', value: selectedQuote.phone },
                          ...(selectedQuote.company ? [{ label: 'Company', value: selectedQuote.company }] : []),
                          { label: 'Service Type', value: selectedQuote.serviceType },
                          { label: 'Message', value: selectedQuote.message },
                        ].map(({ label, value }) => (
                          <div key={label} className="min-w-0">
                            <p className={`text-xs uppercase font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{label}</p>
                            <p className={`text-sm break-words ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${label === 'Message' ? 'whitespace-pre-wrap max-h-24 overflow-y-auto' : ''}`}>{value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Status */}
                      <div className={`border-t pt-4 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                        <p className={`text-xs uppercase font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Status</p>
                        <select
                          value={selectedQuote.status}
                          onChange={(e) => {
                            const updated = { ...selectedQuote, status: e.target.value };
                            setSelectedQuote(updated);
                            setQuotes(quotes.map(q => q._id === selectedQuote._id ? updated : q));
                          }}
                          className={`w-full px-3 py-2 rounded text-sm font-semibold border-0 ${
                            selectedQuote.status === 'pending' ? 'bg-yellow-500 text-white'
                            : selectedQuote.status === 'reviewed' ? 'bg-sky-500 text-white'
                            : 'bg-emerald-500 text-white'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="responded">Responded</option>
                        </select>
                      </div>

                      {/* Reply */}
                      {selectedQuote.status !== 'responded' && (
                        <div className={`border-t pt-4 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                          <p className={`text-xs uppercase font-semibold mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Draft Reply</p>
                          <textarea
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            placeholder="Write your response here..."
                            rows={5}
                            className={`w-full rounded px-3 py-2 text-sm border focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none resize-none ${
                              theme === 'dark' ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-50 text-gray-900 border-gray-300'
                            }`}
                          />
                          <button
                            onClick={handleSendReply}
                            disabled={!replyMessage.trim() || sendingReply}
                            className="w-full mt-3 bg-white hover:bg-gray-100 disabled:bg-gray-200 text-gray-800 border border-gray-300 py-2 rounded font-semibold transition text-sm"
                          >
                            {sendingReply ? 'Sending...' : 'Send Email'}
                          </button>
                          {replyStatus === 'success' && (
                            <div className={`mt-3 p-3 rounded text-sm font-semibold ${theme === 'dark' ? 'bg-emerald-600/20 border border-emerald-600 text-emerald-400' : 'bg-emerald-100 border border-emerald-300 text-emerald-800'}`}>
                              {replyStatusMessage}
                            </div>
                          )}
                          {replyStatus === 'error' && (
                            <div className={`mt-3 p-3 rounded text-sm font-semibold ${theme === 'dark' ? 'bg-red-600/20 border border-red-600 text-red-400' : 'bg-red-100 border border-red-300 text-red-800'}`}>
                              {replyStatusMessage}
                            </div>
                          )}
                        </div>
                      )}

                      {selectedQuote.status === 'responded' && selectedQuote.response && (
                        <div className={`border-t pt-4 p-4 rounded ${theme === 'dark' ? 'border-gray-700 bg-emerald-600/10' : 'border-gray-200 bg-emerald-50'}`}>
                          <p className={`text-xs uppercase font-semibold mb-2 ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-800'}`}>✓ Email Sent</p>
                          <p className={`text-sm whitespace-pre-wrap break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{selectedQuote.response}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-4 sm:p-6 border`}>
                      <h3 className={`font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Quote Status Distribution</h3>
                      <div className="space-y-3">
                        {[
                          { label: 'Pending', count: pendingCount, color: 'bg-yellow-500', textColor: 'text-yellow-500' },
                          { label: 'Reviewed', count: reviewedCount, color: 'bg-sky-500', textColor: 'text-sky-500' },
                          { label: 'Responded', count: respondedCount, color: 'bg-emerald-500', textColor: 'text-emerald-500' },
                        ].map(({ label, count, color, textColor }) => (
                          <div key={label}>
                            <div className="flex justify-between mb-1">
                              <span className={`${textColor} text-sm font-semibold`}>{label}</span>
                              <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{count}</span>
                            </div>
                            <div className={`w-full rounded-full h-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`}>
                              <div className={`${color} h-2 rounded-full`} style={{ width: totalQuotes > 0 ? `${(count / totalQuotes) * 100}%` : '0%' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg p-4 sm:p-6 border`}>
                      <h3 className={`font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Quick Actions</h3>
                      <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Click a quote to view details and send replies.</p>
                      <div className={`space-y-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        <div className="flex items-center gap-2"><span className="text-yellow-500">●</span><span>Select Pending to review new quotes</span></div>
                        <div className="flex items-center gap-2"><span className="text-sky-500">●</span><span>Mark as Reviewed while processing</span></div>
                        <div className="flex items-center gap-2"><span className="text-emerald-500">●</span><span>Auto-marked Responded after email sent</span></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ══════════════════════════════════════
            CONSIGNMENTS TAB
        ══════════════════════════════════════ */}
        {activeTab === 'consignments' && (
          <ConsignmentsTab theme={theme} adminName={user?.name || 'Admin'} role={user?.role || 'employee'} />
        )}

        {/* ══════════════════════════════════════
            EMPLOYEES TAB — head only
        ══════════════════════════════════════ */}
        {activeTab === 'employees' && isHead && (
          <EmployeesTab theme={theme} />
        )}

        {activeTab === 'activity' && isHead && (
          <EmployeeActivityTab theme={theme} />
        )}

      </div>

        {quotePendingDelete && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !deletingQuoteId) {
                setQuotePendingDelete(null);
                setDeleteQuoteError('');
              }
            }}
          >
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-quote-title"
              aria-describedby="delete-quote-description"
              className={`${theme === 'dark' ? 'border-gray-700 bg-gray-800 text-white' : 'border-gray-200 bg-white text-gray-900'} w-full max-w-md rounded-xl border p-5 shadow-2xl sm:p-6`}
            >
              <h2 id="delete-quote-title" className="text-lg font-bold">Delete quote request?</h2>
              <p id="delete-quote-description" className={`mt-2 text-sm leading-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                This will permanently delete the quote request from <span className="font-semibold">{quotePendingDelete.fullName}</span>. This action cannot be undone.
              </p>
              {deleteQuoteError && <p className="mt-3 text-sm text-red-500" role="alert">{deleteQuoteError}</p>}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={!!deletingQuoteId}
                  onClick={() => {
                    setQuotePendingDelete(null);
                    setDeleteQuoteError('');
                  }}
                  className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${theme === 'dark' ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!!deletingQuoteId}
                  onClick={handleDeleteQuote}
                  className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-50"
                >
                  {deletingQuoteId ? 'Deleting...' : 'Delete quote'}
                </button>
              </div>
            </section>
          </div>
        )}
    </div>
  );
}