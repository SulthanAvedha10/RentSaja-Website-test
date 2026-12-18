import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Grid,
  Receipt,
  CreditCard,
  AlertTriangle,
  Star,
  Bell,
  FileText,
  Settings,
  LogOut,
  LifeBuoy,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Trash2,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import FileUploadDropzone from './FileUploadDropzone';

export function AdminLogin({ users, onAdminLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('superadmin@rentsaja.id');
  const [password, setPassword] = useState('AdminRent#2026');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found || found.password !== password) {
      setError('Email atau password administrator tidak valid.');
      return;
    }
    if (found.role !== 'ADMIN' && found.role !== 'SUPER_ADMIN') {
      setError('Akses ditolak: Akun USER tidak memiliki hak akses ke Admin Portal.');
      return;
    }
    onAdminLoginSuccess(found);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#123B82]/10 px-3 py-1 text-xs font-bold text-[#123B82] dark:bg-[#18C6AD]/15 dark:text-[#18C6AD]">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal (/admin/login)
          </span>
          <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
            Masuk menggunakan akun Administrator terotorisasi.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#64748B]">Email Administrator</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#123B82] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#64748B]">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] py-2.5 pl-3.5 pr-10 text-sm focus:border-[#123B82] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#123B82]"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#123B82] py-3 text-sm font-bold text-white transition hover:bg-[#1D4F91]"
          >
            Masuk ke Admin Dashboard
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-slate-50 p-3 text-[11px] text-[#64748B] dark:bg-slate-800/70 dark:text-slate-300">
          <p className="font-bold text-[#123B82] dark:text-[#18C6AD]">Akun Demo Development:</p>
          <p>Super Admin: superadmin@rentsaja.id / AdminRent#2026</p>
          <p>Admin Mod: admin@rentsaja.id / ModRent#2026</p>
        </div>

        <button
          onClick={onBackToSite}
          className="mt-5 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#123B82]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Marketplace RentSaja
        </button>
      </div>
    </div>
  );
}

export default function AdminPanel({
  adminUser,
  users,
  items,
  categories,
  transactions,
  complaints,
  reviews,
  supportTickets,
  adminNotifications,
  auditLogs,
  platformSettings,
  formatCurrency,
  onLogout,
  onBackToSite,
  onUpdateUserStatus,
  onUpdateItemStatus,
  onAddCategory,
  onToggleCategory,
  onDeleteCategory,
  onUpdateComplaint,
  onToggleReviewHidden,
  onReplySupportTicket,
  onMarkNotifRead,
  onUpdatePlatformSettings,
}) {
  const [section, setSection] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [period, setPeriod] = useState('30d');
  const [searchQ, setSearchQ] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('');
  const [replyText, setReplyText] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);

  const regularUsers = users.filter((u) => u.role === 'USER');
  const completedTrx = transactions.filter((t) => t.rentalStatus === 'Completed' || t.paymentStatus === 'Paid');
  const totalGMV = transactions.reduce((s, t) => s + t.subtotal, 0);
  const totalPlatformRev = completedTrx.reduce((s, t) => s + t.serviceFee, 0);
  const pendingTrx = transactions.filter((t) => t.rentalStatus === 'Pending').length;
  const pendingItems = items.filter((i) => i.status === 'Pending Review').length;
  const unreadNotifs = adminNotifications.filter((n) => !n.read).length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Manajemen Pengguna', icon: Users },
    { id: 'items', label: 'Manajemen Barang', icon: Package },
    { id: 'categories', label: 'Kategori Barang', icon: Grid },
    { id: 'transactions', label: 'Transaksi', icon: Receipt },
    { id: 'payments', label: 'Pembayaran', icon: CreditCard },
    { id: 'complaints', label: 'Pengaduan', icon: AlertTriangle },
    { id: 'support', label: 'Customer Support', icon: LifeBuoy },
    { id: 'reviews', label: 'Review', icon: Star },
    { id: 'notifications', label: 'Notifikasi', icon: Bell, badge: unreadNotifs },
    ...(adminUser.role === 'SUPER_ADMIN'
      ? [{ id: 'logs', label: 'Activity Log', icon: FileText }]
      : []),
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const stats = [
    { label: 'Total Pengguna', value: regularUsers.length },
    { label: 'Total Barang', value: items.length },
    { label: 'Total Transaksi', value: transactions.length },
    { label: 'Transaksi Berhasil', value: completedTrx.length },
    { label: 'Pendapatan Platform', value: formatCurrency(totalPlatformRev) },
    { label: 'Sewa Pending', value: pendingTrx },
    { label: 'Menunggu Moderasi', value: pendingItems },
    { label: 'Total Pengaduan', value: complaints.length },
  ];

  const categoryCounts = categories.map((c) => ({
    name: c.name,
    count: items.filter((i) => i.category === c.name).length,
  }));

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#1E293B] dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar */}
      <aside
        className={`flex flex-col border-r border-[#E2E8F0] bg-[#123B82] text-white transition-all dark:border-slate-800 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          {!collapsed && <BrandLogo size="sm" lightText />}
          <button
            onClick={() => setCollapsed((p) => !p)}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {menuItems.map((m) => {
            const Icon = m.icon;
            const active = section === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSection(m.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-[#18C6AD] text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{m.label}</span>}
                </span>
                {!collapsed && m.badge > 0 && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {m.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1">
          <button
            onClick={onBackToSite}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Lihat Marketplace</span>}
          </button>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout Admin</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Admin Panel / {menuItems.find((m) => m.id === section)?.label}
            </p>
            <h1 className="text-lg font-extrabold text-[#123B82] dark:text-white">
              {menuItems.find((m) => m.id === section)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSection('notifications')}
              className="relative rounded-xl border border-[#E2E8F0] p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {unreadNotifs}
                </span>
              )}
            </button>
            <div className="flex items-center gap-2.5">
              <img src={adminUser.avatar} alt={adminUser.name} className="h-9 w-9 rounded-full object-cover" />
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold">{adminUser.name}</p>
                <p className="text-[11px] font-semibold text-[#18C6AD]">{adminUser.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold">Ringkasan Performa Platform</h2>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="7d">7 hari terakhir</option>
                  <option value="30d">30 hari terakhir</option>
                  <option value="3m">3 bulan terakhir</option>
                  <option value="6m">6 bulan terakhir</option>
                  <option value="1y">1 tahun terakhir</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">{st.label}</p>
                    <p className="mt-2 text-2xl font-extrabold text-[#123B82] dark:text-white">{st.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-bold">Distribusi Kategori Barang</h3>
                  <div className="mt-4 space-y-3">
                    {categoryCounts.slice(0, 6).map((c) => (
                      <div key={c.name}>
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{c.name}</span>
                          <span>{c.count} barang</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#123B82] to-[#18C6AD]"
                            style={{ width: `${Math.max(10, (c.count / Math.max(1, items.length)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-bold">Aktivitas Terbaru</h3>
                  <div className="mt-4 space-y-3">
                    {auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70"
                      >
                        <div>
                          <p className="font-bold text-[#123B82] dark:text-[#18C6AD]">{log.action}</p>
                          <p className="mt-0.5 text-[#64748B] dark:text-slate-300">{log.description}</p>
                        </div>
                        <span className="shrink-0 text-[11px] text-slate-400">{log.createdAt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. USERS */}
          {section === 'users' && (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Cari nama atau email pengguna..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs text-[#64748B] dark:border-slate-800 dark:bg-slate-800/60">
                    <tr>
                      <th className="px-4 py-3">ID & Nama</th>
                      <th className="px-4 py-3">Email & Telepon</th>
                      <th className="px-4 py-3">Verifikasi</th>
                      <th className="px-4 py-3">Barang</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                    {regularUsers
                      .filter(
                        (u) =>
                          u.name.toLowerCase().includes(searchQ.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchQ.toLowerCase())
                      )
                      .map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3">
                            <p className="font-bold">{u.name}</p>
                            <p className="text-xs text-[#64748B]">{u.id}</p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p>{u.email}</p>
                            <p className="text-[#64748B]">{u.phone}</p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {u.emailVerified ? (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-700">
                                Verified
                              </span>
                            ) : (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-700">
                                Unverified
                              </span>
                            )}
                            {u.deletionRequested && (
                              <p className="mt-1 font-semibold text-rose-600">Ajukan Hapus Akun</p>
                            )}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {items.filter((i) => i.ownerId === u.id).length}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                u.status === 'Active'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => setSelectedUser(u)}
                                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                              >
                                Detail
                              </button>
                              <button
                                onClick={() =>
                                  onUpdateUserStatus(u.id, u.status === 'Active' ? 'Suspended' : 'Active')
                                }
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold text-white ${
                                  u.status === 'Active' ? 'bg-rose-600' : 'bg-emerald-600'
                                }`}
                              >
                                {u.status === 'Active' ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {selectedUser && (
                <div className="rounded-2xl border border-[#123B82]/30 bg-white p-5 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">Detail Pengguna: {selectedUser.name}</h3>
                    <button onClick={() => setSelectedUser(null)} className="text-xs font-semibold text-rose-600">
                      Tutup
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#64748B]">
                    Lokasi: {selectedUser.location} • Bergabung: {selectedUser.joinedAt} • Rating: {selectedUser.rating}
                  </p>
                  {selectedUser.deletionRequested && (
                    <p className="mt-2 text-xs font-semibold text-rose-600">
                      Alasan Pengajuan Hapus Akun: {selectedUser.deletionReason}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. ITEMS */}
          {section === 'items' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs text-[#64748B] dark:border-slate-800 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-3">Barang</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Harga/Hari</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Aksi Moderasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p className="text-xs text-[#64748B]">{item.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{item.category}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(item.pricePerDay)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            item.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : item.status === 'Pending Review'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => onUpdateItemStatus(item.id, 'Active', 'Disetujui admin')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Aktifkan
                          </button>
                          <button
                            onClick={() => onUpdateItemStatus(item.id, 'Suspended', 'Ditangguhkan oleh moderasi')}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Suspend
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. CATEGORIES */}
          {section === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold">Tambah Kategori Baru</h3>
                <div className="mt-4 space-y-3">
                  <input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Nama kategori..."
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <FileUploadDropzone
                    compact
                    label="Ikon Kategori (Opsional)"
                    value={newCatIcon}
                    onChange={(val) => setNewCatIcon(val)}
                  />
                  <button
                    onClick={() => {
                      if (!newCatName.trim()) return;
                      onAddCategory(newCatName.trim(), newCatIcon);
                      setNewCatName('');
                      setNewCatIcon('');
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#123B82] py-2.5 text-sm font-semibold text-white hover:bg-[#1D4F91]"
                  >
                    <Plus className="h-4 w-4" /> Tambah Kategori
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-sm font-bold">Daftar Kategori ({categories.length})</h3>
                <div className="space-y-2.5">
                  {categories.map((cat) => {
                    const used = items.some((i) => i.category === cat.name);
                    return (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-3">
                          {cat.customIcon && (
                            <img src={cat.customIcon} alt={cat.name} className="h-7 w-7 rounded-lg object-cover" />
                          )}
                          <div>
                            <p className="text-sm font-bold">{cat.name}</p>
                            <p className="text-xs text-[#64748B]">
                              {cat.active ? 'Aktif di Katalog' : 'Nonaktif'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onToggleCategory(cat.id)}
                            className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-semibold dark:border-slate-700"
                          >
                            {cat.active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                          {!used && (
                            <button
                              onClick={() => onDeleteCategory(cat.id)}
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. TRANSACTIONS */}
          {section === 'transactions' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs text-[#64748B] dark:border-slate-800 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-3">ID Transaksi</th>
                    <th className="px-4 py-3">Barang</th>
                    <th className="px-4 py-3">Durasi</th>
                    <th className="px-4 py-3">Total Harga</th>
                    <th className="px-4 py-3">Pembayaran</th>
                    <th className="px-4 py-3">Status Sewa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-bold">{t.id}</td>
                      <td className="px-4 py-3 text-xs font-semibold">{t.itemName}</td>
                      <td className="px-4 py-3 text-xs">
                        {t.days} hari ({t.startDate})
                      </td>
                      <td className="px-4 py-3 font-bold">{formatCurrency(t.totalPrice)}</td>
                      <td className="px-4 py-3 text-xs">{t.paymentStatus}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#123B82]/10 px-2.5 py-0.5 text-xs font-bold text-[#123B82] dark:bg-[#18C6AD]/20 dark:text-[#18C6AD]">
                          {t.rentalStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 6. PAYMENTS */}
          {section === 'payments' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                Mode Simulasi Pembayaran Aktif: Data nominal di bawah merupakan simulasi transaksi, bukan pemrosesan dana sungguhan.
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs text-[#64748B]">Total Nilai Transaksi (GMV)</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#123B82] dark:text-white">
                    {formatCurrency(totalGMV)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs text-[#64748B]">Pendapatan Bersih Platform ({platformSettings.serviceFeePercent}%)</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#18C6AD]">
                    {formatCurrency(totalPlatformRev)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs text-[#64748B]">Pembayaran Berhasil</p>
                  <p className="mt-1 text-2xl font-extrabold">{completedTrx.length}</p>
                </div>
              </div>
            </div>
          )}

          {/* 7. COMPLAINTS */}
          {section === 'complaints' && (
            <div className="space-y-4">
              {complaints.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        {c.id} — {c.category} ({c.transactionId})
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">{c.description}</p>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) => onUpdateComplaint(c.id, e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                    >
                      {['New', 'Under Review', 'In Progress', 'Resolved', 'Rejected'].map((st) => (
                        <option key={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. CUSTOMER SUPPORT */}
          {section === 'support' && (
            <div className="space-y-4">
              {supportTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold">
                      {t.id} — {t.subject} ({t.category})
                    </p>
                    <span className="rounded-full bg-[#18C6AD]/15 px-3 py-0.5 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                      {t.status}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/70">
                    {t.messages.map((m) => (
                      <p key={m.id}>
                        <strong>{m.senderName}:</strong> {m.text}
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      value={replyText[t.id] || ''}
                      onChange={(e) => setReplyText((p) => ({ ...p, [t.id]: e.target.value }))}
                      placeholder="Balas tiket pengguna..."
                      className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      onClick={() => {
                        if (!replyText[t.id]?.trim()) return;
                        onReplySupportTicket(t.id, replyText[t.id].trim(), 'Resolved');
                        setReplyText((p) => ({ ...p, [t.id]: '' }));
                      }}
                      className="rounded-xl bg-[#123B82] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Balas & Selesaikan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 9. REVIEWS */}
          {section === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="text-sm font-bold">
                      {r.itemName} • ⭐ {r.rating}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">{r.comment}</p>
                  </div>
                  <button
                    onClick={() => onToggleReviewHidden(r.id)}
                    className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                  >
                    {r.hidden ? 'Tampilkan Ulasan' : 'Sembunyikan'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 10. NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="space-y-3">
              {adminNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => onMarkNotifRead(n.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    n.read
                      ? 'border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900'
                      : 'border-[#18C6AD] bg-[#18C6AD]/10'
                  }`}
                >
                  <div className="flex justify-between">
                    <p className="text-sm font-bold">{n.title}</p>
                    <span className="text-xs text-[#64748B]">{n.createdAt}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-300">{n.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* 11. AUDIT LOGS */}
          {section === 'logs' && adminUser.role === 'SUPER_ADMIN' && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-3">Waktu</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Aktivitas</th>
                    <th className="px-4 py-3">Deskripsi</th>
                    <th className="px-4 py-3">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 text-[#64748B]">{l.createdAt}</td>
                      <td className="px-4 py-3 font-bold">{l.adminName}</td>
                      <td className="px-4 py-3 font-semibold text-[#123B82] dark:text-[#18C6AD]">{l.action}</td>
                      <td className="px-4 py-3">{l.description}</td>
                      <td className="px-4 py-3">{l.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 12. PLATFORM SETTINGS */}
          {section === 'settings' && (
            <div className="max-w-xl space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold">Pengaturan Platform RentSaja</h3>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                  Biaya Layanan Platform (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={platformSettings.serviceFeePercent}
                  onChange={(e) =>
                    onUpdatePlatformSettings({
                      ...platformSettings,
                      serviceFeePercent: Number(e.target.value),
                    })
                  }
                  className="w-32 rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm dark:border-slate-700">
                <span>Wajibkan moderasi admin sebelum listing baru tayang</span>
                <input
                  type="checkbox"
                  checked={platformSettings.requireListingModeration}
                  onChange={(e) =>
                    onUpdatePlatformSettings({
                      ...platformSettings,
                      requireListingModeration: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#18C6AD]"
                />
              </label>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">
                  Pengumuman Banner Platform
                </label>
                <textarea
                  rows={2}
                  value={platformSettings.announcement}
                  onChange={(e) =>
                    onUpdatePlatformSettings({
                      ...platformSettings,
                      announcement: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
