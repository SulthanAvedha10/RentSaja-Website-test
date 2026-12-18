import React, { useState } from 'react';
import {
  User,
  Shield,
  Globe,
  Bell,
  Lock,
  Palette,
  LifeBuoy,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Trash2,
  Send,
  Star,
  MapPin,
  Calendar,
} from 'lucide-react';
import FileUploadDropzone from './FileUploadDropzone';
import { LOCATIONS } from '../data/initialData';

const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile Information', icon: User },
  { id: 'security', label: 'Account Security', icon: Shield },
  { id: 'language', label: 'Language & Region', icon: Globe },
  { id: 'notifications', label: 'Notification Preferences', icon: Bell },
  { id: 'privacy', label: 'Privacy Settings', icon: Lock },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'support', label: 'Help & Support', icon: LifeBuoy },
];

export default function ProfileSettingsPage({
  mode = 'settings',
  currentUser,
  users,
  supportTickets,
  onUpdateUser,
  onCreateSupportTicket,
  onRequestDeletion,
  onShowToast,
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    name: currentUser.name,
    username: currentUser.username,
    email: currentUser.email,
    phone: currentUser.phone,
    location: currentUser.location,
    bio: currentUser.bio || '',
    avatar: currentUser.avatar,
  });

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'Masalah Transaksi',
    message: '',
  });
  const [deleteReason, setDeleteReason] = useState('');

  const pwStrength =
    pwForm.next.length === 0
      ? 0
      : pwForm.next.length >= 10 && /[A-Z]/.test(pwForm.next) && /\d/.test(pwForm.next)
      ? 3
      : pwForm.next.length >= 6
      ? 2
      : 1;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const emailChanged = profileForm.email !== currentUser.email;
    onUpdateUser(currentUser.id, {
      ...profileForm,
      emailVerified: emailChanged ? false : currentUser.emailVerified,
    });
    onShowToast(
      emailChanged
        ? 'Profil diperbarui. Silakan verifikasi alamat email baru Anda.'
        : 'Profil berhasil diperbarui di seluruh platform!'
    );
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (pwForm.current !== currentUser.password) {
      onShowToast('Password lama tidak sesuai.', 'error');
      return;
    }
    if (pwForm.next.length < 8) {
      onShowToast('Password baru minimal 8 karakter.', 'error');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      onShowToast('Konfirmasi password tidak cocok.', 'error');
      return;
    }
    onUpdateUser(currentUser.id, { password: pwForm.next });
    setPwForm({ current: '', next: '', confirm: '' });
    onShowToast('Password berhasil diperbarui!');
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) return;
    onCreateSupportTicket(ticketForm);
    setTicketForm({ subject: '', category: 'Masalah Transaksi', message: '' });
    onShowToast('Tiket bantuan terkirim ke Customer Support RentSaja!');
  };

  const myTickets = supportTickets.filter((t) => t.userId === currentUser.id);

  if (mode === 'profile') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="h-32 bg-gradient-to-r from-[#123B82] via-[#1D4F91] to-[#18C6AD]" />
          <div className="px-6 pb-8">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-md dark:border-slate-900"
                />
                <div className="pb-1">
                  <h1 className="text-2xl font-extrabold text-[#1E293B] dark:text-white">
                    {currentUser.name}
                  </h1>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">@{currentUser.username}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18C6AD]/15 px-3.5 py-1.5 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                Rating {currentUser.rating} / 5.0
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#1E293B] dark:text-slate-300">
              {currentUser.bio || 'Belum ada bio singkat.'}
            </p>

            <div className="mt-6 grid gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5 text-sm text-[#64748B] dark:text-slate-300">
                <MapPin className="h-4 w-4 text-[#18C6AD]" />
                <span>{currentUser.location}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#64748B] dark:text-slate-300">
                <Calendar className="h-4 w-4 text-[#123B82] dark:text-[#18C6AD]" />
                <span>Bergabung {currentUser.joinedAt}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#64748B] dark:text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>{currentUser.emailVerified ? 'Email Terverifikasi' : 'Email Belum Verifikasi'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#123B82] dark:text-white">Pengaturan Akun</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Kelola profil, keamanan, bahasa, notifikasi, privasi, tampilan, dan bantuan RentSaja.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-[#123B82] text-white'
                      : 'text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Content */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-9 dark:border-slate-800 dark:bg-slate-900">
          {/* 1. Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Informasi Profil</h2>
              <FileUploadDropzone
                compact
                label="Foto Profil"
                value={profileForm.avatar}
                onChange={(val) => setProfileForm((p) => ({ ...p, avatar: val }))}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Nama Lengkap</label>
                  <input
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Username</label>
                  <input
                    value={profileForm.username}
                    onChange={(e) => setProfileForm((p) => ({ ...p, username: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Nomor Telepon</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">Lokasi</label>
                <select
                  value={profileForm.location}
                  onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">Bio Singkat</label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#123B82] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4F91]"
              >
                Simpan Perubahan Profil
              </button>
            </form>
          )}

          {/* 2. Security */}
          {activeTab === 'security' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Verifikasi Akun</h2>
                <div className="mt-3 flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm dark:border-slate-700">
                    {currentUser.emailVerified ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                    )}
                    <span>{currentUser.emailVerified ? 'Email Verified' : 'Email Not Verified'}</span>
                    {!currentUser.emailVerified && (
                      <button
                        onClick={() => {
                          onUpdateUser(currentUser.id, { emailVerified: true });
                          onShowToast('Email berhasil diverifikasi!');
                        }}
                        className="ml-2 rounded-lg bg-[#18C6AD] px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Verifikasi Sekarang
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4 border-t border-[#E2E8F0] pt-6 dark:border-slate-800">
                <h3 className="text-base font-bold">Ubah Password</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="password"
                    placeholder="Password lama"
                    value={pwForm.current}
                    onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    type="password"
                    placeholder="Password baru (min 8 karakter)"
                    value={pwForm.next}
                    onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    type="password"
                    placeholder="Konfirmasi password baru"
                    value={pwForm.confirm}
                    onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                {pwForm.next && (
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span>Kekuatan:</span>
                    <span className={pwStrength === 3 ? 'text-emerald-600' : pwStrength === 2 ? 'text-amber-500' : 'text-rose-500'}>
                      {pwStrength === 3 ? 'Kuat' : pwStrength === 2 ? 'Sedang' : 'Lemah'}
                    </span>
                  </div>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-[#123B82] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4F91]"
                >
                  Perbarui Password
                </button>
              </form>

              <div className="border-t border-[#E2E8F0] pt-6 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold">Sesi Aktif</h3>
                  <button
                    onClick={() => {
                      onUpdateUser(currentUser.id, {
                        sessions: (currentUser.sessions || []).filter((s) => s.current),
                      });
                      onShowToast('Berhasil logout dari semua perangkat lain.');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout Perangkat Lain
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {(currentUser.sessions || []).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm dark:border-slate-700"
                    >
                      <div>
                        <p className="font-semibold">
                          {s.device} — {s.browser}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {s.location} • {s.lastActive}
                        </p>
                      </div>
                      {s.current && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          Perangkat Ini
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900 dark:bg-rose-950/30">
                <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
                  <Trash2 className="h-4 w-4" /> Ajukan Penonaktifan / Penghapusan Akun
                </h3>
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-300">
                  Listing aktif akan disembunyikan. Riwayat transaksi tetap disimpan untuk keperluan audit dan hukum.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="Alasan penonaktifan akun..."
                    className="flex-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs dark:border-rose-800 dark:bg-slate-900"
                  />
                  <button
                    onClick={() => {
                      onRequestDeletion(currentUser.id, deleteReason || 'Permintaan pengguna');
                      setDeleteReason('');
                    }}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Ajukan ke Admin
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Language & Region */}
          {activeTab === 'language' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Bahasa & Wilayah</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Bahasa Interface (i18n)</label>
                  <select
                    value={currentUser.preferences.language}
                    onChange={(e) => {
                      onUpdateUser(currentUser.id, {
                        preferences: { ...currentUser.preferences, language: e.target.value },
                      });
                      onShowToast('Bahasa berhasil diperbarui!');
                    }}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="id">Bahasa Indonesia (Default)</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Zona Waktu</label>
                  <select
                    value={currentUser.preferences.timezone}
                    onChange={(e) =>
                      onUpdateUser(currentUser.id, {
                        preferences: { ...currentUser.preferences, timezone: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                    <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                    <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Mata Uang</label>
                  <input
                    readOnly
                    value="IDR (Rupiah Indonesia — Rp50.000/hari)"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Format Tanggal</label>
                  <select
                    value={currentUser.preferences.dateFormat}
                    onChange={(e) =>
                      onUpdateUser(currentUser.id, {
                        preferences: { ...currentUser.preferences, dateFormat: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 4. Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Preferensi Notifikasi</h2>
              {[
                ['newChat', 'Pesan chat baru'],
                ['rentalRequest', 'Permintaan penyewaan baru'],
                ['bookingStatus', 'Perubahan status booking'],
                ['payment', 'Status pembayaran'],
                ['returnReminder', 'Pengingat pengembalian barang'],
                ['newReview', 'Ulasan / review baru'],
                ['announcements', 'Pengumuman & promo RentSaja'],
                ['inApp', 'Notifikasi dalam website'],
                ['email', 'Notifikasi melalui Email'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm dark:border-slate-700"
                >
                  <span className="font-medium">{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(currentUser.notifications[key])}
                    onChange={(e) =>
                      onUpdateUser(currentUser.id, {
                        notifications: { ...currentUser.notifications, [key]: e.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-[#18C6AD]"
                  />
                </label>
              ))}
            </div>
          )}

          {/* 5. Privacy */}
          {activeTab === 'privacy' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Pengaturan Privasi</h2>
              <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm dark:border-slate-700">
                <span>Tampilkan profil ke publik</span>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.publicProfile}
                  onChange={(e) =>
                    onUpdateUser(currentUser.id, {
                      privacy: { ...currentUser.privacy, publicProfile: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#18C6AD]"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm dark:border-slate-700">
                <span>Tampilkan nomor telepon di halaman barang</span>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.showPhone}
                  onChange={(e) =>
                    onUpdateUser(currentUser.id, {
                      privacy: { ...currentUser.privacy, showPhone: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#18C6AD]"
                />
              </label>
              <div>
                <h3 className="text-sm font-bold">Daftar Pengguna Diblokir</h3>
                {(currentUser.blockedUsers || []).length === 0 ? (
                  <p className="mt-1 text-xs text-[#64748B]">Tidak ada pengguna yang diblokir.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {currentUser.blockedUsers.map((uid) => {
                      const u = users.find((x) => x.id === uid);
                      return (
                        <div
                          key={uid}
                          className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm dark:border-slate-700"
                        >
                          <span>{u?.name || uid}</span>
                          <button
                            onClick={() =>
                              onUpdateUser(currentUser.id, {
                                blockedUsers: currentUser.blockedUsers.filter((x) => x !== uid),
                              })
                            }
                            className="text-xs font-semibold text-[#18C6AD] hover:underline"
                          >
                            Buka Blokir
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. Appearance */}
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Tema Tampilan</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { id: 'light', title: 'Light Mode', desc: 'Putih bersih & profesional' },
                  { id: 'dark', title: 'Dark Mode', desc: 'Nyaman di ruangan redup' },
                  { id: 'system', title: 'System Default', desc: 'Mengikuti tema perangkat' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onUpdateUser(currentUser.id, {
                        preferences: { ...currentUser.preferences, theme: opt.id },
                      });
                      onShowToast(`Tema diubah ke ${opt.title}`);
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      currentUser.preferences.theme === opt.id
                        ? 'border-[#18C6AD] bg-[#18C6AD]/10'
                        : 'border-[#E2E8F0] hover:border-[#123B82] dark:border-slate-700'
                    }`}
                  >
                    <p className="font-bold">{opt.title}</p>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 7. Help & Support */}
          {activeTab === 'support' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-[#123B82] dark:text-white">Hubungi Customer Support</h2>
                <p className="text-xs text-[#64748B]">
                  Kirim pertanyaan, keluhan transaksi, atau permintaan bantuan langsung ke tim Admin RentSaja.
                </p>
              </div>
              <form onSubmit={handleTicketSubmit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Subjek bantuan..."
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm((p) => ({ ...p, category: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option>Masalah Transaksi</option>
                    <option>Pembayaran</option>
                    <option>Laporan Pengguna / Barang</option>
                    <option>Bantuan Akun</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Jelaskan kendala atau pertanyaan Anda..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#18C6AD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14b099]"
                >
                  <Send className="h-4 w-4" /> Kirim ke Customer Support
                </button>
              </form>

              <div className="border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
                <h3 className="mb-3 text-sm font-bold">Riwayat Tiket Bantuan Anda</h3>
                <div className="space-y-3">
                  {myTickets.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-[#E2E8F0] p-4 text-sm dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-bold">
                          {t.id} — {t.subject}
                        </p>
                        <span className="rounded-full bg-[#123B82]/10 px-2.5 py-0.5 text-xs font-bold text-[#123B82] dark:bg-[#18C6AD]/20 dark:text-[#18C6AD]">
                          {t.status}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1.5 text-xs text-[#64748B] dark:text-slate-300">
                        {t.messages.map((m) => (
                          <p key={m.id}>
                            <strong className={m.senderRole === 'ADMIN' ? 'text-[#18C6AD]' : ''}>
                              {m.senderName}:
                            </strong>{' '}
                            {m.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
