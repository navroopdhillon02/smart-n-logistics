// 📁 FILE LOCATION: src/app/components/ConsignmentsTab.tsx
// Mobile-responsive pass — layout/spacing only, no logic changed.
// Added: Edit (pencil) and Delete (trash) icons in the list Action column.

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, FileText, X, Pencil, Trash2, Download, CalendarDays, ChevronDown } from 'lucide-react';


const STATUS_COLORS: Record<string, string> = {
  'Booked': 'bg-blue-100 text-blue-800',
  'In Transit': 'bg-yellow-100 text-yellow-800',
  'Out for Delivery': 'bg-orange-100 text-orange-800',
  'Delivered': 'bg-green-100 text-green-800',
  'Delayed': 'bg-red-100 text-red-800',
};

const STATUSES = ['Booked', 'In Transit', 'Out for Delivery', 'Delivered', 'Delayed'];
const MAX_POD_IMAGES = 6;

function localDateTimeValue(date = new Date()): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function bookingDateTimeValue(value?: string | Date): string {
  if (!value) return localDateTimeValue();
  const bookingDate = value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
  return `${bookingDate}T00:00`;
}

function formatUpdateDateTime(value?: string | Date): string {
  if (!value) return 'Date and time unavailable';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function authHeaders() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function nameOf(who: any): string {
  if (!who) return 'Unknown';
  if (typeof who === 'string') return who;
  return who.name || 'Unknown';
}

function podImagesOf(c: any): string[] {
  if (!c) return [];
  if (Array.isArray(c.podImages) && c.podImages.length > 0) return c.podImages;
  if (c.podImage) return [c.podImage];
  return [];
}

export default function ConsignmentsTab({
  theme,
  adminName,
  role,
}: {
  theme: 'light' | 'dark';
  adminName: string;
  role: 'head' | 'employee';
}) {
  const dark = theme === 'dark';
  const isHead = role === 'head';
  const card = dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const text = dark ? 'text-white' : 'text-gray-900';
  const sub = dark ? 'text-gray-400' : 'text-gray-600';
  const input = dark
    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400';

  const [consignments, setConsignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<'list' | 'create' | 'update' | 'edit'>('list');
  const [editingCns, setEditingCns] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [podFilter, setPodFilter] = useState('');
  const [hasNextPage, setHasNextPage] = useState(false);
  const [page, setPage] = useState(1);
  const [openingCns, setOpeningCns] = useState('');
  const [listError, setListError] = useState('');
  const [submitMsg, setSubmitMsg] = useState('');
  const [reportDownloading, setReportDownloading] = useState(false);
  const [reportError, setReportError] = useState('');

  const [editingLorry, setEditingLorry] = useState(false);
  const [lorryValue, setLorryValue] = useState('');
  const [lorryMsg, setLorryMsg] = useState('');
  const [lorrySaving, setLorrySaving] = useState(false);

  const [editingEmail, setEditingEmail] = useState(false);
  const [emailValue, setEmailValue] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailSaving, setEmailSaving] = useState(false);

  const [showPodForm, setShowPodForm] = useState(false);
  const [podImages, setPodImages] = useState<string[]>([]);
  const [podRemarksValue, setPodRemarksValue] = useState('');
  const [podSaving, setPodSaving] = useState(false);
  const [podMsg, setPodMsg] = useState('');
  const [openPodOnSelect, setOpenPodOnSelect] = useState(false);

  const podCameraInputRef = useRef<HTMLInputElement>(null);
  const podGalleryInputRef = useRef<HTMLInputElement>(null);
  const dateFilterInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
const [deleting, setDeleting] = useState(false);
const [deleteError, setDeleteError] = useState('');

  const [createForm, setCreateForm] = useState({
    cnsNumber: '',
    date: new Date().toISOString().split('T')[0],
    fromLocation: '',
    toLocation: '',
    consignorName: '',
    fromAddress: '',
    fromState: '',
    consignorPhone: '',
    consignorEmail: '',
    consignorGSTNo: '',
    consigneeName: '',
    toAddress: '',
    toState: '',
    consigneePhone: '',
    consigneeGSTNo: '',
    packages: '',
    packing: '',
    actualWeight: '',
    chargedWeight: '',
    declaredValue: '',
    description: '',
    lorryNo: '',
    eWayBillNo: '',
    invoiceNo: '',
    freight: '',
    grandTotal: '',
    basisOfBooking: 'To Pay',
    typeOfLoad: 'Part Load',
  });

  const [updateForm, setUpdateForm] = useState({
    location: '',
    status: 'In Transit',
    remarks: '',
    timestamp: localDateTimeValue(),
  });

  const deliveryUpdate = [...(selected?.trackingUpdates || [])]
    .reverse()
    .find((update: any) => update.status === 'Delivered');

  const fetchConsignments = useCallback(async (requestedPage = page, search = searchTerm) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(requestedPage),
        search,
        status: statusFilter,
        date: dateFilter,
        pod: podFilter,
      });
      const res = await fetch(`/api/consignments?${params}`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not load consignments');
      }
      setConsignments(data.consignments);
      setHasNextPage(data.pagination.hasNextPage);
      setListError('');
    } catch (err) {
      console.error(err);
      setListError(err instanceof Error ? err.message : 'Could not load consignments');
    } finally {
      setLoading(false);
    }
  }, [dateFilter, page, podFilter, searchTerm, statusFilter]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchConsignments(page, searchTerm);
    }, searchTerm ? 250 : 0);
    return () => clearTimeout(debounce);
  }, [fetchConsignments, page, searchTerm]);

  const openConsignment = async (c: any, openPod = false) => {
    setOpeningCns(c.cnsNumber);
    setListError('');
    try {
      const res = await fetch(`/api/consignments/${encodeURIComponent(c.cnsNumber)}`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not load consignment details');
      }
      setOpenPodOnSelect(openPod);
      setSelected(data.consignment);
      setUpdateForm(current => ({
        ...current,
        timestamp: bookingDateTimeValue(data.consignment.date),
      }));
      setView('update');
    } catch (err) {
      console.error(err);
      setListError(err instanceof Error ? err.message : 'Could not load consignment details');
    } finally {
      setOpeningCns('');
    }
  };

  useEffect(() => {
    setLorryValue(selected?.lorryNo || '');
    setEditingLorry(false);
    setLorryMsg('');

    setEmailValue(selected?.consignorEmail || selected?.consigneeEmail || '');
    setEditingEmail(false);
    setEmailMsg('');
  }, [selected?._id]);

  useEffect(() => {
    setPodImages(podImagesOf(selected));
    setPodRemarksValue(selected?.podRemarks || '');
    setPodMsg('');
    if (openPodOnSelect) {
      setShowPodForm(true);
      setOpenPodOnSelect(false);
    } else {
      setShowPodForm(false);
    }
  }, [selected?._id]);

// Phone camera photos are often 3-8MB; base64-encoding adds ~33% on top of
// that, and with up to 6 photos the PUT request body can easily exceed
// Vercel's default serverless body size limit (~4.5MB) — causing a request
// failure that surfaces as a generic "Something went wrong" error. Resizing
// down to a reasonable max width and re-encoding as JPEG at moderate quality
// keeps each photo to a few hundred KB, comfortably under the limit, with
// no meaningful loss in usefulness for a delivery-proof photo.
const MAX_POD_IMAGE_DIMENSION = 1280;
const POD_IMAGE_QUALITY = 0.7;

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Could not read image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > MAX_POD_IMAGE_DIMENSION) {
          height = Math.round((height * MAX_POD_IMAGE_DIMENSION) / width);
          width = MAX_POD_IMAGE_DIMENSION;
        } else if (height > MAX_POD_IMAGE_DIMENSION) {
          width = Math.round((width * MAX_POD_IMAGE_DIMENSION) / height);
          height = MAX_POD_IMAGE_DIMENSION;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          // Fallback: if canvas isn't available for some reason, just use
          // the original image rather than failing the whole upload.
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', POD_IMAGE_QUALITY));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const addPodFiles = async (fileList: FileList | null) => {
  if (!fileList) return;
  const files = Array.from(fileList).slice(0, MAX_POD_IMAGES - podImages.length);
  for (const file of files) {
    try {
      const resized = await resizeImageFile(file);
      setPodImages((prev) => [...prev, resized]);
    } catch (err) {
      console.error('Failed to process photo:', err);
      setPodMsg('❌ One of the photos could not be processed. Please try a different photo.');
    }
  }
};

  const removePodImage = (index: number) => {
    setPodImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSavePod = async () => {
    if (!selected) return;
    if (podImages.length === 0 && !podRemarksValue.trim()) {
      setPodMsg('❌ Add a photo or a note before saving');
      return;
    }
    setPodSaving(true);
    setPodMsg('');
    try {
      const res = await fetch(`/api/consignments/${selected.cnsNumber}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          onlyPodUpdate: true,
          podImages,
          podRemarks: podRemarksValue.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelected(data.consignment);
        fetchConsignments();
        setShowPodForm(false);
        setPodMsg('✅ POD saved');
        setTimeout(() => setPodMsg(''), 2500);
      } else {
        setPodMsg(`❌ ${data.error}`);
      }
    } catch {
      setPodMsg('❌ Something went wrong');
    } finally {
      setPodSaving(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMsg('');
    try {
      const res = await fetch('/api/consignments', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitMsg('✅ Consignment created successfully!');
        fetchConsignments();
        setTimeout(() => {
          setSubmitMsg('');
          setView('list');
        }, 2000);
      } else {
        setSubmitMsg(`❌ ${data.error}`);
      }
    } catch {
      setSubmitMsg('❌ Something went wrong');
    }
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitMsg('');
    try {
      const res = await fetch(`/api/consignments/${selected.cnsNumber}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          ...updateForm,
          fromLocation: selected.fromLocation,
          toLocation: selected.toLocation,
          timestamp: new Date(updateForm.timestamp).toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitMsg('✅ Tracking updated!');
        setSelected(data.consignment);
        fetchConsignments();
        setUpdateForm({ location: '', status: 'In Transit', remarks: '', timestamp: localDateTimeValue() });
        setTimeout(() => setSubmitMsg(''), 3000);
      } else {
        setSubmitMsg(`❌ ${data.error}`);
      }
    } catch {
      setSubmitMsg('❌ Something went wrong');
    }
  };

  const handleDownloadReport = async () => {
    if (!selected) return;
    setReportDownloading(true);
    setReportError('');
    try {
      const res = await fetch(`/api/consignments/${encodeURIComponent(selected.cnsNumber)}/report`, {
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Could not generate the delivery report.');
      }

      const pdf = await res.blob();
      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consignment-${selected.cnsNumber}-delivery-report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Could not download the delivery report.');
    } finally {
      setReportDownloading(false);
    }
  };

  const handleSaveLorry = async () => {
    if (!selected) return;
    if (!lorryValue.trim()) {
      setLorryMsg('❌ Lorry number cannot be empty');
      return;
    }
    setLorrySaving(true);
    setLorryMsg('');
    try {
      const res = await fetch(`/api/consignments/${selected.cnsNumber}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ onlyLorryUpdate: true, lorryNo: lorryValue.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setSelected(data.consignment);
        fetchConsignments();
        setEditingLorry(false);
        setLorryMsg('✅ Lorry number updated');
        setTimeout(() => setLorryMsg(''), 2500);
      } else {
        setLorryMsg(`❌ ${data.error}`);
      }
    } catch {
      setLorryMsg('❌ Something went wrong');
    } finally {
      setLorrySaving(false);
    }
  };

  const handleSaveEmail = async () => {
    if (!selected) return;
    const trimmed = emailValue.trim();
    if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailMsg('❌ Enter a valid email address');
      return;
    }
    setEmailSaving(true);
    setEmailMsg('');
    try {
      const res = await fetch(`/api/consignments/${selected.cnsNumber}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ onlyEmailUpdate: true, consignorEmail: trimmed }),
      });
      const data = await res.json();
      if (data.success) {
        setSelected(data.consignment);
        fetchConsignments();
        setEditingEmail(false);
        setEmailMsg('✅ Email updated');
        setTimeout(() => setEmailMsg(''), 2500);
      } else {
        setEmailMsg(`❌ ${data.error}`);
      }
    } catch {
      setEmailMsg('❌ Something went wrong');
    } finally {
      setEmailSaving(false);
    }
  };

  const getEmptyForm = () => ({
    cnsNumber: '',
    date: new Date().toISOString().split('T')[0],
    fromLocation: '', toLocation: '',
    consignorName: '', fromAddress: '', fromState: '', consignorPhone: '', consignorEmail: '', consignorGSTNo: '',
    consigneeName: '', toAddress: '', toState: '', consigneePhone: '', consigneeGSTNo: '',
    packages: '', packing: '', actualWeight: '', chargedWeight: '', declaredValue: '',
    description: '', lorryNo: '', eWayBillNo: '', invoiceNo: '', freight: '', grandTotal: '',
    basisOfBooking: 'To Pay', typeOfLoad: 'Part Load',
  });

  // Make sure "+ New Consignment" always opens a blank form (not leftover edit data)
  useEffect(() => {
    if (view === 'create') setCreateForm(getEmptyForm());
  }, [view]);

  const startEdit = (c: any) => {
    const empty = getEmptyForm();
    const filled: any = { ...empty };
    for (const key of Object.keys(empty)) {
      filled[key] = c[key] === undefined || c[key] === null ? (empty as any)[key] : String(c[key]);
    }
    filled.consignorEmail = String(c.consignorEmail || c.consigneeEmail || '');
    const routeSnapshot = [...(c.trackingUpdates || [])].reverse()
      .find((update: any) => update.fromLocation || update.toLocation);
    filled.fromLocation = String(c.fromLocation || routeSnapshot?.fromLocation || '').toUpperCase();
    filled.toLocation = String(c.toLocation || routeSnapshot?.toLocation || '').toUpperCase();
    filled.date = c.date ? new Date(c.date).toISOString().split('T')[0] : empty.date;
    setCreateForm(filled);
    setEditingCns(c.cnsNumber);
    setSubmitMsg('');
    setView('edit');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMsg('');
    try {
      const res = await fetch(`/api/consignments/${editingCns}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          ...createForm,
          fromLocation: createForm.fromLocation.trim().toUpperCase(),
          toLocation: createForm.toLocation.trim().toUpperCase(),
          onlyFullEdit: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitMsg('✅ Consignment updated successfully!');
        setSelected(data.consignment);
        setConsignments(prev => prev.map(item =>
          item._id === data.consignment._id ? data.consignment : item
        ));
        fetchConsignments();
        setTimeout(() => {
          setSubmitMsg('');
          setView('list');
        }, 1500);
      } else {
        setSubmitMsg(`❌ ${data.error}`);
      }
    } catch {
      setSubmitMsg('❌ Something went wrong');
    }
  };

    // Trash icon just opens the confirmation box
  const handleDelete = (c: any) => {
    setDeleteError('');
    setDeleteTarget(c);
  };

  // "Yes, Delete" button inside the box does the real delete
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/consignments/${deleteTarget.cnsNumber}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setDeleteTarget(null);
        fetchConsignments();
      } else {
        setDeleteError(data.error || 'Could not delete consignment');
      }
    } catch {
      setDeleteError('Something went wrong');
    } finally {
      setDeleting(false);
    }
  };

  if (view === 'list') return (
    <div>
            {isHead && deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className={`${card} border rounded-xl shadow-2xl w-full max-w-sm p-6 text-center`}
            onClick={e => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h3 className={`text-lg font-bold mb-2 ${text}`}>Delete Consignment?</h3>
            <p className={`text-sm mb-1 ${sub}`}>Do you want to delete this CNS number?</p>
            <p className={`text-base font-bold mb-2 ${text}`}>{deleteTarget.cnsNumber}</p>
            

            {deleteError && (
              <p className="text-xs font-semibold text-red-600 mb-3">❌ {deleteError}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className={`flex-1 py-2.5 rounded-lg border text-sm font-semibold transition disabled:opacity-50 ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold transition"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search CNS number, consignor, consignee..."
          value={searchTerm}
          onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
          className={`flex-1 px-4 py-2 rounded-lg border text-sm ${input}`}
        />
        <button
          onClick={() => setView('create')}
          className="w-full lg:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg transition text-sm whitespace-nowrap"
        >
          + New Consignment
        </button>
      </div>

      {listError && (
        <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
          {listError}
        </p>
      )}

      {loading ? (
        <p className={sub}>Loading...</p>
      ) : consignments.length === 0 ? (
        <div className={`${card} border rounded-lg p-6 sm:p-10 text-center`}>
          <p className={`${sub} text-base sm:text-lg`}>
            {searchTerm || statusFilter || dateFilter || podFilter ? 'No consignments match these filters' : 'No consignments found'}
          </p>
          {(searchTerm || statusFilter || dateFilter || podFilter) ? (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setDateFilter('');
                setPodFilter('');
                setPage(1);
              }}
              className={`mt-4 rounded-lg border px-4 py-2 text-sm font-semibold ${
                dark
                  ? 'border-gray-400 text-white hover:bg-gray-700'
                  : 'border-gray-400 text-gray-900 hover:bg-gray-100'
              }`}
            >
              Clear filters
            </button>
          ) : (
            <button onClick={() => setView('create')} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              Create First Consignment
            </button>
          )}
        </div>
      ) : (
        <div className={`${card} border rounded-lg overflow-hidden`}>
          {/* mobile fix: horizontal scroll so columns don't get crushed */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className={dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">CNS No.</th>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">From</th>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">To</th>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    <label className="relative inline-flex cursor-pointer items-center">
                      <select
                        aria-label="Filter consignments by status"
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        style={{ width: `${(statusFilter || 'Status').length + 3}ch` }}
                        className={`cursor-pointer appearance-none bg-transparent py-0 pl-0 pr-5 text-sm font-semibold outline-none ${dark ? 'text-gray-200' : 'text-gray-700'}`}
                      >
                        <option className={dark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} value="">Status</option>
                        {STATUSES.map(status => (
                          <option className={dark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className={`pointer-events-none absolute right-0 ${dark ? 'text-gray-200' : 'text-gray-700'}`} aria-hidden="true" />
                    </label>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>Date</span>
                      <button
                        type="button"
                        aria-label={dateFilter ? `Filter date: ${dateFilter}` : 'Filter consignments by date'}
                        onClick={() => {
                          const inputElement = dateFilterInputRef.current;
                          if (!inputElement) return;
                          if (typeof inputElement.showPicker === 'function') inputElement.showPicker();
                          else inputElement.click();
                        }}
                        className={`relative inline-flex h-7 w-7 items-center justify-center rounded transition-colors ${
                          dark ? 'text-gray-200 hover:bg-white/10' : 'text-gray-700 hover:bg-black/10'
                        }`}
                      >
                        <CalendarDays size={16} aria-hidden="true" />
                      </button>
                      <input
                        ref={dateFilterInputRef}
                        type="date"
                        tabIndex={-1}
                        value={dateFilter}
                        onChange={e => { setDateFilter(e.target.value); setPage(1); }}
                        style={{ colorScheme: dark ? 'dark' : 'light' }}
                        className="pointer-events-none absolute h-px w-px opacity-0"
                      />
                    </div>
                  </th>
                  {isHead && <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Booked By</th>}
                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    <label className="relative inline-flex cursor-pointer items-center">
                      <select
                        aria-label="Filter consignments by POD availability"
                        value={podFilter}
                        onChange={e => { setPodFilter(e.target.value); setPage(1); }}
                        style={{ width: `${(podFilter === 'uploaded' ? 'POD uploaded' : podFilter === 'missing' ? 'No POD' : 'Action').length + 3}ch` }}
                        className={`cursor-pointer appearance-none bg-transparent py-0 pl-0 pr-5 text-sm font-semibold outline-none ${dark ? 'text-gray-200' : 'text-gray-700'}`}
                      >
                        <option className={dark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} value="">Action</option>
                        <option className={dark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} value="uploaded">POD uploaded</option>
                        <option className={dark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'} value="missing">No POD</option>
                      </select>
                      <ChevronDown size={14} className={`pointer-events-none absolute right-0 ${dark ? 'text-gray-200' : 'text-gray-700'}`} aria-hidden="true" />
                    </label>
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${dark ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {consignments.map(c => {
                  const hasPod = !!c.podUploadedAt || !!c.podRemarks || podImagesOf(c).length > 0;
                  const routeSnapshot = [...(c.trackingUpdates || [])].reverse()
                    .find((update: any) => update.fromLocation || update.toLocation);
                  const fromLocation = c.fromLocation || routeSnapshot?.fromLocation;
                  const toLocation = c.toLocation || routeSnapshot?.toLocation;
                  return (
                    <tr key={c._id} className={dark ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}>
                      <td className={`px-4 py-3 font-bold whitespace-nowrap ${text}`}>{c.cnsNumber}</td>
                      <td className="px-4 py-3">
                        <div className={`text-base sm:text-lg font-semibold ${text}`}>{fromLocation || '—'}</div>
                        <div className={`mt-1 ${sub}`}>{c.consignorName}<br/><span className="text-xs">{c.fromState}</span></div>
                      </td>
                      <td className="px-4 py-3">
                        <div className={`text-base sm:text-lg font-semibold ${text}`}>{toLocation || '—'}</div>
                        <div className={`mt-1 ${sub}`}>{c.consigneeName}<br/><span className="text-xs">{c.toState}</span></div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${STATUS_COLORS[c.currentStatus] || ''}`}>
                          {c.currentStatus}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-xs whitespace-nowrap ${sub}`}>
                        {new Date(c.date).toLocaleDateString('en-IN')}
                      </td>
                      {isHead && (
                        <td className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${text}`}>
                          {nameOf(c.createdBy)}
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openConsignment(c)}
                            disabled={openingCns === c.cnsNumber}
                            className="bg-gray-900 hover:bg-gray-700 text-white text-xs px-3 py-1.5 rounded font-semibold transition whitespace-nowrap"
                          >
                            {openingCns === c.cnsNumber ? 'Loading...' : 'Update'}
                          </button>
                          {c.currentStatus === 'Delivered' && (
                            <button
                              onClick={() => openConsignment(c, true)}
                              disabled={openingCns === c.cnsNumber}
                              title={hasPod ? 'View / edit POD' : 'Add POD'}
                              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded border transition whitespace-nowrap ${
                                hasPod
                                  ? 'text-green-500 border-green-500/40 hover:bg-green-500/10'
                                  : `${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`
                              }`}
                            >
                              <FileText size={14} />
                              POD
                            </button>
                          )}
                          <button
                            onClick={() => startEdit(c)}
                            title="Edit consignment"
                            className={`p-1.5 rounded border transition ${dark ? 'border-gray-600 text-blue-400 hover:bg-gray-700' : 'border-gray-300 text-blue-600 hover:bg-gray-100'}`}
                          >
                            <Pencil size={14} />
                          </button>
                          {isHead && (
                            <button
                              onClick={() => handleDelete(c)}
                              title="Delete consignment"
                              className="p-1.5 rounded border border-red-500/40 text-red-500 hover:bg-red-500/10 transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={`flex items-center justify-between gap-3 border-t px-4 py-3 text-sm ${dark ? 'border-gray-700' : 'border-gray-200'}`}>
            <span className={sub}>
              {consignments.length === 0 ? 'No consignments' : `Page ${page}`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage(current => Math.max(1, current - 1))}
                disabled={page === 1 || loading}
                className={`rounded border px-3 py-1.5 font-semibold disabled:opacity-50 ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-700'}`}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage(current => current + 1)}
                disabled={!hasNextPage || loading}
                className={`rounded border px-3 py-1.5 font-semibold disabled:opacity-50 ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-700'}`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (view === 'create' || view === 'edit') return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setView('list')} className={`${sub} hover:${text} text-sm`}>
          ← Back
        </button>
        <h2 className={`font-bold text-lg sm:text-xl ${text}`}>{view === 'edit' ? `Edit Consignment ${editingCns}` : 'New Consignment'}</h2>
      </div>

      <form onSubmit={view === 'edit' ? handleEdit : handleCreate} className={`${card} border rounded-lg p-4 sm:p-6 space-y-6`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={`block text-xs font-bold mb-1 ${sub}`}>CNS NUMBER *</label>
            <input required value={createForm.cnsNumber}
              onChange={e => setCreateForm(p => ({ ...p, cnsNumber: e.target.value }))}
              placeholder="e.g. 11389"
              className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
          </div>
          <div>
            <label className={`block text-xs font-bold mb-1 ${sub}`}>DATE</label>
            <input type="date" value={createForm.date}
              onChange={e => setCreateForm(p => ({ ...p, date: e.target.value }))}
              className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
          </div>
        </div>

        <div>
          <p className="text-cyan-500 font-bold text-sm mb-3 uppercase tracking-wider">Shipment Route</p>
          <p className={`text-xs mb-3 ${sub}`}>Enter the shipment’s source and destination locations. These are separate from sender and receiver addresses.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>SOURCE LOCATION (FROM) *</label>
              <input
                required
                value={createForm.fromLocation}
                onChange={e => setCreateForm(p => ({ ...p, fromLocation: e.target.value.toUpperCase() }))}
                placeholder="SOURCE CITY, WAREHOUSE, OR PICKUP POINT"
                autoCapitalize="characters"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>DESTINATION LOCATION (TO) *</label>
              <input
                required
                value={createForm.toLocation}
                onChange={e => setCreateForm(p => ({ ...p, toLocation: e.target.value.toUpperCase() }))}
                placeholder="DESTINATION CITY, WAREHOUSE, OR DELIVERY POINT"
                autoCapitalize="characters"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
              />
            </div>
          </div>
        </div>

        <div>
          <p className="text-blue-500 font-bold text-sm mb-3 uppercase tracking-wider">Consignor (Sender)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>NAME *</label>
              <input required value={createForm.consignorName}
                onChange={e => setCreateForm(p => ({ ...p, consignorName: e.target.value }))}
                placeholder="Company or person name"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>PHONE</label>
              <input value={createForm.consignorPhone}
                onChange={e => setCreateForm(p => ({ ...p, consignorPhone: e.target.value }))}
                placeholder="+91 XXXXX XXXXX"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>EMAIL (for tracking update notifications)</label>
              <input type="email" value={createForm.consignorEmail}
                onChange={e => setCreateForm(p => ({ ...p, consignorEmail: e.target.value }))}
                placeholder="sender@example.com"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>ADDRESS</label>
              <input value={createForm.fromAddress}
                onChange={e => setCreateForm(p => ({ ...p, fromAddress: e.target.value }))}
                placeholder="Full address"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>STATE</label>
              <input value={createForm.fromState}
                onChange={e => setCreateForm(p => ({ ...p, fromState: e.target.value }))}
                placeholder="Maharashtra"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>GST NO.</label>
              <input value={createForm.consignorGSTNo}
                onChange={e => setCreateForm(p => ({ ...p, consignorGSTNo: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
          </div>
        </div>

        <div>
          <p className="text-green-500 font-bold text-sm mb-3 uppercase tracking-wider">Consignee (Receiver)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>NAME *</label>
              <input required value={createForm.consigneeName}
                onChange={e => setCreateForm(p => ({ ...p, consigneeName: e.target.value }))}
                placeholder="Company or person name"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>PHONE</label>
              <input value={createForm.consigneePhone}
                onChange={e => setCreateForm(p => ({ ...p, consigneePhone: e.target.value }))}
                placeholder="+91 XXXXX XXXXX"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>ADDRESS</label>
              <input value={createForm.toAddress}
                onChange={e => setCreateForm(p => ({ ...p, toAddress: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>STATE</label>
              <input value={createForm.toState}
                onChange={e => setCreateForm(p => ({ ...p, toState: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>GST NO.</label>
              <input value={createForm.consigneeGSTNo}
                onChange={e => setCreateForm(p => ({ ...p, consigneeGSTNo: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
          </div>
        </div>

        <div>
          <p className="text-yellow-500 font-bold text-sm mb-3 uppercase tracking-wider">Cargo Details</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>PACKAGES</label>
              <input type="number" value={createForm.packages}
                onChange={e => setCreateForm(p => ({ ...p, packages: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>PACKING</label>
              <input value={createForm.packing}
                onChange={e => setCreateForm(p => ({ ...p, packing: e.target.value }))}
                placeholder="Boxes, Pallets..."
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>ACTUAL WEIGHT (kg)</label>
              <input value={createForm.actualWeight}
                onChange={e => setCreateForm(p => ({ ...p, actualWeight: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>CHARGED WEIGHT (kg)</label>
              <input value={createForm.chargedWeight}
                onChange={e => setCreateForm(p => ({ ...p, chargedWeight: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>DECLARED VALUE (₹)</label>
              <input value={createForm.declaredValue}
                onChange={e => setCreateForm(p => ({ ...p, declaredValue: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>LORRY NO.</label>
              <input value={createForm.lorryNo}
                onChange={e => setCreateForm(p => ({ ...p, lorryNo: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>E-WAY BILL NO.</label>
              <input value={createForm.eWayBillNo}
                onChange={e => setCreateForm(p => ({ ...p, eWayBillNo: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>INVOICE NO.</label>
              <input value={createForm.invoiceNo}
                onChange={e => setCreateForm(p => ({ ...p, invoiceNo: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>BASIS OF BOOKING</label>
              <select value={createForm.basisOfBooking}
                onChange={e => setCreateForm(p => ({ ...p, basisOfBooking: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}>
                <option>To Pay</option>
                <option>TBB</option>
                <option>Paid</option>
              </select>
            </div>
          </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5 w-full">

  {/* Type of Load — 1/3 width */}
  <div className="min-w-0">
    <label className={`block text-xs font-bold mb-1 ${sub}`}>
      TYPE OF LOAD
    </label>
    <select
      value={createForm.typeOfLoad}
      onChange={e =>
        setCreateForm(p => ({
          ...p,
          typeOfLoad: e.target.value
        }))
      }
      className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
    >
      <option>Part Load</option>
      <option>Full Load</option>
    </select>
  </div>

  {/* Description — 2/3 width */}
  <div className="md:col-span-2 min-w-0">
    <label className={`block text-xs font-bold mb-1 ${sub}`}>
      DESCRIPTION OF GOODS
    </label>
    <input
      value={createForm.description}
      onChange={e =>
        setCreateForm(p => ({
          ...p,
          description: e.target.value
        }))
      }
      placeholder="What is being shipped?"
      className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
    />
  </div>

</div>
        </div>

        <div>
          <p className="text-purple-500 font-bold text-sm mb-3 uppercase tracking-wider">Charges</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>FREIGHT (₹)</label>
              <input type="number" value={createForm.freight}
                onChange={e => setCreateForm(p => ({ ...p, freight: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>GRAND TOTAL (₹)</label>
              <input type="number" value={createForm.grandTotal}
                onChange={e => setCreateForm(p => ({ ...p, grandTotal: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
          </div>
        </div>

        {submitMsg && (
          <div className={`px-4 py-3 rounded-lg text-sm font-semibold ${
            submitMsg.startsWith('✅')
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {submitMsg}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => setView('list')}
            className={`flex-1 py-3 rounded-lg font-semibold border text-sm ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-600'}`}>
            Cancel
          </button>
          <button type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-sm transition">
            {view === 'edit' ? 'Save Changes' : 'Create Consignment'}
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button onClick={() => { setView('list'); setSelected(null); }}
          className={`${sub} hover:${text} text-sm`}>
          ← Back
        </button>
        <h2 className={`font-bold text-lg sm:text-xl ${text}`}>CNS: {selected?.cnsNumber}</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[selected?.currentStatus] || ''}`}>
          {selected?.currentStatus}
        </span>
        {isHead && (
          <span className={`text-xs ${sub}`}>
            Booked by <span className={`font-semibold ${text}`}>{nameOf(selected?.createdBy)}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className={`${card} border rounded-lg p-4 sm:p-5`}>
          <h3 className={`font-bold mb-4 ${text}`}>Consignment Details</h3>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2">
              <div>
                <p className={`text-xs ${sub}`}>From</p>
                <p className={`font-semibold ${text}`}>{selected?.consignorName}</p>
                <p className={sub}>{selected?.fromAddress}</p>
                <p className={sub}>{selected?.fromState}</p>
              </div>
              <div>
                <p className={`text-xs ${sub}`}>To</p>
                <p className={`font-semibold ${text}`}>{selected?.consigneeName}</p>
                <p className={sub}>{selected?.toAddress}</p>
                <p className={sub}>{selected?.toState}</p>
              </div>
            </div>
            <hr className={dark ? 'border-gray-700' : 'border-gray-200'} />
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className={`text-xs ${sub}`}>Packages</p>
                <p className={`font-bold ${text}`}>{selected?.packages || '-'}</p>
              </div>
              <div>
                <p className={`text-xs ${sub}`}>Weight</p>
                <p className={`font-bold ${text}`}>{selected?.actualWeight ? `${selected.actualWeight} kg` : '-'}</p>
              </div>
              <div>
                <p className={`text-xs ${sub}`}>Total</p>
                <p className={`font-bold ${text}`}>{selected?.grandTotal ? `₹${selected.grandTotal}` : '-'}</p>
              </div>
            </div>

            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg ${dark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex-1 min-w-0">
                <p className={`text-xs ${sub} mb-1`}>Lorry No.</p>
                {editingLorry ? (
                  <input
                    autoFocus
                    value={lorryValue}
                    onChange={e => setLorryValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveLorry(); if (e.key === 'Escape') { setEditingLorry(false); setLorryValue(selected?.lorryNo || ''); } }}
                    placeholder="Enter lorry number"
                    className={`w-full px-2 py-1.5 rounded border text-sm font-semibold ${input}`}
                  />
                ) : (
                  <p className={`font-semibold ${text}`}>{selected?.lorryNo || 'Not set'}</p>
                )}
              </div>

              {editingLorry ? (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveLorry}
                    disabled={lorrySaving}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded transition"
                  >
                    {lorrySaving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingLorry(false); setLorryValue(selected?.lorryNo || ''); setLorryMsg(''); }}
                    className={`text-xs font-semibold px-3 py-1.5 rounded border transition ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-600'}`}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingLorry(true)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded border flex-shrink-0 self-start sm:self-auto transition ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                >
                  Edit
                </button>
              )}
            </div>
            {lorryMsg && (
              <p className={`text-xs font-semibold ${lorryMsg.startsWith('✅') ? 'text-green-600' : 'text-red-600'}`}>
                {lorryMsg}
              </p>
            )}

            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg ${dark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex-1 min-w-0">
                <p className={`text-xs ${sub} mb-1`}>Consignor Email (for update notifications)</p>
                {editingEmail ? (
                  <input
                    autoFocus
                    type="email"
                    value={emailValue}
                    onChange={e => setEmailValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveEmail(); if (e.key === 'Escape') { setEditingEmail(false); setEmailValue(selected?.consignorEmail || selected?.consigneeEmail || ''); } }}
                    placeholder="sender@example.com"
                    className={`w-full px-2 py-1.5 rounded border text-sm font-semibold ${input}`}
                  />
                ) : (
                  <p className={`font-semibold break-words ${text}`}>{selected?.consignorEmail || selected?.consigneeEmail || 'Not set'}</p>
                )}
              </div>

              {editingEmail ? (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveEmail}
                    disabled={emailSaving}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded transition"
                  >
                    {emailSaving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingEmail(false); setEmailValue(selected?.consignorEmail || selected?.consigneeEmail || ''); setEmailMsg(''); }}
                    className={`text-xs font-semibold px-3 py-1.5 rounded border transition ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-600'}`}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingEmail(true)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded border flex-shrink-0 self-start sm:self-auto transition ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                >
                  Edit
                </button>
              )}
            </div>
            {emailMsg && (
              <p className={`text-xs font-semibold ${emailMsg.startsWith('✅') ? 'text-green-600' : 'text-red-600'}`}>
                {emailMsg}
              </p>
            )}

            {selected?.description && (
              <p className={sub}> Goods: <span className={`font-semibold ${text}`}>{selected.description}</span></p>
            )}

            {selected?.currentStatus === 'Delivered' && (
              <div className={`p-3 rounded-lg ${dark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className={`flex items-center gap-1.5 text-xs font-bold ${sub}`}>
                    <FileText size={14} />
                    Proof of Delivery
                  </p>
                  {!showPodForm && (
                    <button
                      type="button"
                      onClick={() => setShowPodForm(true)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded border transition ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                    >
                      {podImagesOf(selected).length > 0 || selected?.podRemarks ? 'Edit POD' : '+ Add POD'}
                    </button>
                  )}
                </div>

                {!showPodForm && (podImagesOf(selected).length > 0 || selected?.podRemarks) && (
                  <div className="space-y-2">
                    {podImagesOf(selected).length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {podImagesOf(selected).map((img: string, i: number) => (
                          <img
                            key={i}
                            src={img}
                            alt={`Proof of delivery ${i + 1}`}
                            className="aspect-square w-full object-cover rounded-lg border border-gray-600"
                          />
                        ))}
                      </div>
                    )}
                    {selected.podRemarks && (
                      <p className={`text-sm ${text}`}>{selected.podRemarks}</p>
                    )}
                    {selected.podUploadedAt && (
                      <p className={`text-xs ${sub}`}>
                        Added {new Date(selected.podUploadedAt).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                )}

                {!showPodForm && podImagesOf(selected).length === 0 && !selected?.podRemarks && (
                  <p className={`text-xs ${sub}`}>No POD added yet.</p>
                )}

                {showPodForm && (
                  <div className="space-y-3">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${sub}`}>DELIVERY PHOTOS</label>

                      <input
                        ref={podCameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={e => { addPodFiles(e.target.files); e.target.value = ''; }}
                      />
                      <input
                        ref={podGalleryInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={e => { addPodFiles(e.target.files); e.target.value = ''; }}
                      />

                      <div className="flex flex-col sm:flex-row gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() => podCameraInputRef.current?.click()}
                          disabled={podImages.length >= MAX_POD_IMAGES}
                          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                        >
                          <Camera size={14} /> Take Photo
                        </button>
                        <button
                          type="button"
                          onClick={() => podGalleryInputRef.current?.click()}
                          disabled={podImages.length >= MAX_POD_IMAGES}
                          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${dark ? 'border-gray-600 text-gray-300 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                        >
                          <FileText size={14} /> Choose Photos
                        </button>
                      </div>

                      {podImages.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {podImages.map((img, i) => (
                            <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-gray-600">
                              <img src={img} alt={`POD ${i + 1}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => removePodImage(i)}
                                title="Remove photo"
                                className="absolute top-1 right-1 bg-black/70 hover:bg-black rounded-full p-1 transition"
                              >
                                <X size={12} className="text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className={`text-xs mt-1 ${sub}`}>{podImages.length}/{MAX_POD_IMAGES} photos</p>
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1 ${sub}`}>NOTES (receiver name, etc.)</label>
                      <input
                        value={podRemarksValue}
                        onChange={e => setPodRemarksValue(e.target.value)}
                        placeholder="Received by..."
                        className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
                      />
                    </div>
                    {podMsg && (
                      <p className={`text-xs font-semibold ${podMsg.startsWith('✅') ? 'text-green-600' : 'text-red-600'}`}>
                        {podMsg}
                      </p>
                    )}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={handleSavePod}
                        disabled={podSaving}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded transition"
                      >
                        {podSaving ? 'Saving...' : 'Save POD'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPodForm(false);
                          setPodMsg('');
                          setPodImages(podImagesOf(selected));
                          setPodRemarksValue(selected?.podRemarks || '');
                        }}
                        className={`text-xs font-semibold px-4 py-2 rounded border transition ${dark ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-600'}`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={`${card} border rounded-lg p-4 sm:p-5`}>
          {selected?.currentStatus === 'Delivered' ? (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-green-700">Delivery complete</p>
              <h3 className="mt-1 text-lg font-bold text-green-900">Delivered at</h3>
              <p className="mt-2 text-sm font-medium text-green-800">
                {formatUpdateDateTime(deliveryUpdate?.timestamp)}
              </p>
              {deliveryUpdate?.location && (
                <p className="mt-1 text-sm text-green-800">
                  Location: {deliveryUpdate.location}
                </p>
              )}
              <button
                type="button"
                onClick={handleDownloadReport}
                disabled={reportDownloading}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-wait disabled:opacity-60"
              >
                <Download size={16} aria-hidden="true" />
                {reportDownloading ? 'Preparing PDF...' : 'Download'}
              </button>
              {reportError && <p className="mt-2 text-sm text-red-700" role="alert">{reportError}</p>}
            </div>
          ) : (
          <>
          <h3 className={`font-bold mb-4 ${text}`}>Add Tracking Update</h3>
          <form onSubmit={handleAddUpdate} className="space-y-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>CURRENT LOCATION *</label>
              <input required value={updateForm.location}
                onChange={e => setUpdateForm(p => ({ ...p, location: e.target.value }))}
                placeholder="e.g. Nashik, Mumbai Highway, Destination Hub"
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>STATUS *</label>
              <select value={updateForm.status}
                onChange={e => setUpdateForm(p => ({ ...p, status: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>UPDATE DATE &amp; TIME *</label>
              <input
                type="datetime-local"
                required
                value={updateForm.timestamp}
                onChange={e => setUpdateForm(p => ({ ...p, timestamp: e.target.value }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${sub}`}>REMARKS</label>
              <input value={updateForm.remarks}
                onChange={e => setUpdateForm(p => ({ ...p, remarks: e.target.value }))}
                placeholder="Optional note..."
                className={`w-full px-3 py-2 rounded-lg border text-sm ${input}`} />
            </div>
            {submitMsg && (
              <div className={`px-3 py-2 rounded text-sm font-semibold ${
                submitMsg.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {submitMsg}
              </div>
            )}
            <button type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold text-sm transition">
              Add Update
            </button>
          </form>
          </>
          )}
        </div>
      </div>

      <div className={`${card} border rounded-lg p-4 sm:p-5 mt-6`}>
        <h3 className={`font-bold mb-4 ${text}`}>Tracking History</h3>
        <div className="space-y-3">
          {[...( selected?.trackingUpdates || [])].reverse().map((u: any, i: number) => (
            <div key={i} className={`flex gap-3 p-3 rounded-lg ${dark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${i === 0 ? 'bg-green-500' : 'bg-gray-400'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <div>
                    <span className={`font-semibold text-sm ${text}`}>{u.location}</span>
                    <span className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${STATUS_COLORS[u.status] || ''}`}>
                      {u.status}
                    </span>
                  </div>
                  <span className={`text-xs whitespace-nowrap ${sub}`}>
                    {new Date(u.timestamp).toLocaleString('en-IN', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                {u.remarks && <p className={`text-xs break-words ${sub} mt-1`}>{u.remarks}</p>}
                {isHead && (
                  <p className={`text-xs ${sub} mt-0.5`}>Updated by: {nameOf(u.updatedBy)}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}