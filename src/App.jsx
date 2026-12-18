import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Star,
  Laptop,
  Camera,
  Bike,
  Home,
  Tent,
  Shirt,
  Dumbbell,
  Music,
  Package,
  MessageSquare,
  Bell,
  User,
  LayoutDashboard,
  Settings,
  LifeBuoy,
  LogOut,
  PlusCircle,
  Check,
  X,
  Scale,
  ShieldCheck,
  Calendar,
  Menu,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

import BrandLogo from './components/BrandLogo';
import FileUploadDropzone from './components/FileUploadDropzone';
import ChatPage from './components/ChatPage';
import ProfileSettingsPage from './components/ProfileSettingsPage';
import AdminPanel, { AdminLogin } from './components/AdminPanel';
import {
  I18N,
  LOCATIONS,
  INITIAL_CATEGORIES,
  INITIAL_USERS,
  INITIAL_ITEMS,
  INITIAL_TRANSACTIONS,
  INITIAL_COMPLAINTS,
  INITIAL_REVIEWS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_ADMIN_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_PLATFORM_SETTINGS,
} from './data/initialData';

const ICON_MAP = { Laptop, Camera, Bike, Home, Tent, Shirt, Dumbbell, Music, Package };

const formatCurrency = (val) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val || 0);

export default function App() {
  const [view, setView] = useState('home'); // home | explore | list-item | dashboard | chat | profile | settings | admin-login | admin-dashboard
  const [users, setUsers] = useState(INITIAL_USERS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [conversations, setConversations] = useState([]);
  const [supportTickets, setSupportTickets] = useState(INITIAL_SUPPORT_TICKETS);
  const [adminNotifications, setAdminNotifications] = useState(INITIAL_ADMIN_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [platformSettings, setPlatformSettings] = useState(INITIAL_PLATFORM_SETTINGS);

  const [currentUserId, setCurrentUserId] = useState(null);
  const [adminUserId, setAdminUserId] = useState(null);
  const [activeConvId, setActiveConvId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [authModal, setAuthModal] = useState(null); // null | 'login' | 'register'
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Rent Calculator Modal State
  const [rentDays, setRentDays] = useState(2);
  const [rentStartDate, setRentStartDate] = useState('2026-12-20');

  // List Item Form State
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Elektronik',
    pricePerDay: '',
    deposit: '',
    location: 'Jakarta Pusat',
    condition: 'Sangat Baik',
    description: '',
    image: '',
  });

  // Auth Form State
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const adminUser = users.find((u) => u.id === adminUserId) || null;
  const lang = currentUser?.preferences?.language || 'id';
  const t = I18N[lang] || I18N.id;

  // Apply Theme (Light / Dark / System)
  useEffect(() => {
    const theme = currentUser?.preferences?.theme || 'light';
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.remove('dark');
    }
  }, [currentUser?.preferences?.theme]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addAuditLog = (adminName, action, description, target) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setAuditLogs((prev) => [
      { id: `LOG-${Date.now()}`, adminName, action, description, target, createdAt: now },
      ...prev,
    ]);
  };

  // Unread messages for current user
  const unreadChatCount = currentUser
    ? conversations
        .filter((c) => c.participants.includes(currentUser.id))
        .reduce(
          (sum, c) =>
            sum + c.messages.filter((m) => m.senderId !== currentUser.id && !m.read).length,
          0
        )
    : 0;

  // Filtered active catalog items
  const activeCategoryNames = categories.filter((c) => c.active).map((c) => c.name);
  const filteredItems = items.filter((item) => {
    if (item.status !== 'Active') return false;
    if (!activeCategoryNames.includes(item.category)) return false;
    if (selectedCategory && item.category !== selectedCategory) return false;
    if (selectedLocation && item.location !== selectedLocation) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Start chat with item owner
  const handleStartChat = (item) => {
    if (!currentUser) {
      setAuthModal('login');
      showToast('Silakan login terlebih dahulu untuk menghubungi pemilik barang.', 'error');
      return;
    }
    if (item.ownerId === currentUser.id) {
      showToast('Anda tidak dapat mengirim pesan ke barang milik sendiri.', 'error');
      return;
    }
    const existing = conversations.find(
      (c) =>
        c.itemId === item.id &&
        c.participants.includes(currentUser.id) &&
        c.participants.includes(item.ownerId)
    );
    if (existing) {
      setActiveConvId(existing.id);
    } else {
      const newConv = {
        id: `CONV-${Date.now()}`,
        participants: [currentUser.id, item.ownerId],
        itemId: item.id,
        updatedAt: 'Baru saja',
        messages: [],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newConv.id);
    }
    setSelectedItem(null);
    setView('chat');
  };

  // Rent item submission
  const handleConfirmRent = () => {
    if (!currentUser) {
      setAuthModal('login');
      return;
    }
    if (!selectedItem) return;
    if (selectedItem.ownerId === currentUser.id) {
      showToast('Anda tidak dapat menyewa barang milik sendiri.', 'error');
      return;
    }
    const subtotal = selectedItem.pricePerDay * rentDays;
    const serviceFee = Math.round((subtotal * platformSettings.serviceFeePercent) / 100);
    const newTrx = {
      id: `TRX-${Date.now().toString().slice(-6)}`,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      renterId: currentUser.id,
      ownerId: selectedItem.ownerId,
      startDate: rentStartDate,
      endDate: rentStartDate,
      days: rentDays,
      subtotal,
      serviceFee,
      totalPrice: subtotal + serviceFee,
      paymentId: `PAY-${Date.now().toString().slice(-4)}`,
      paymentMethod: 'Simulasi QRIS',
      paymentStatus: 'Pending',
      rentalStatus: 'Pending',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      statusHistory: [{ status: 'Pending', at: 'Baru saja', note: 'Permintaan sewa diajukan.' }],
    };
    setTransactions((prev) => [newTrx, ...prev]);
    setSelectedItem(null);
    setView('dashboard');
    showToast('Permintaan sewa berhasil dikirim ke pemilik barang!');
  };

  // Create new item listing (with File Explorer image)
  const handleCreateItem = (e) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModal('login');
      return;
    }
    if (!newItem.image) {
      showToast('Silakan unggah foto barang dari File Explorer terlebih dahulu.', 'error');
      return;
    }
    const status = platformSettings.requireListingModeration ? 'Pending Review' : 'Active';
    const created = {
      id: `ITM-${Date.now().toString().slice(-4)}`,
      name: newItem.name,
      category: newItem.category,
      pricePerDay: Number(newItem.pricePerDay),
      deposit: Number(newItem.deposit || 0),
      location: newItem.location,
      ownerId: currentUser.id,
      rating: 5.0,
      reviewCount: 0,
      condition: newItem.condition,
      status,
      suspicious: false,
      moderationNote: '',
      image: newItem.image,
      description: newItem.description,
      specs: [newItem.condition, newItem.location],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setItems((prev) => [created, ...prev]);
    if (status === 'Pending Review') {
      setAdminNotifications((prev) => [
        {
          id: `NOTIF-${Date.now()}`,
          type: 'listing',
          title: 'Listing baru menunggu moderasi',
          description: `${created.name} diunggah oleh ${currentUser.name}.`,
          createdAt: 'Baru saja',
          read: false,
        },
        ...prev,
      ]);
    }
    setNewItem({
      name: '',
      category: 'Elektronik',
      pricePerDay: '',
      deposit: '',
      location: currentUser.location || 'Jakarta Pusat',
      condition: 'Sangat Baik',
      description: '',
      image: '',
    });
    setView('dashboard');
    showToast(
      status === 'Pending Review'
        ? 'Barang berhasil diunggah dan menunggu persetujuan Admin.'
        : 'Barang berhasil dipublikasikan di katalog RentSaja!'
    );
  };

  // Handle User Login / Register
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (authModal === 'login') {
      const found = users.find(
        (u) => u.email.toLowerCase() === authForm.email.toLowerCase() && u.password === authForm.password
      );
      if (!found) {
        showToast('Email atau password salah.', 'error');
        return;
      }
      if (found.status !== 'Active') {
        showToast('Akun Anda sedang dinonaktifkan oleh administrator.', 'error');
        return;
      }
      setCurrentUserId(found.id);
      setAuthModal(null);
      showToast(`Selamat datang kembali, ${found.name}!`);
    } else {
      const created = {
        ...INITIAL_USERS[0],
        id: `USR-${Date.now().toString().slice(-3)}`,
        name: authForm.name || 'Pengguna Baru',
        username: (authForm.name || 'user').toLowerCase().replace(/\s+/g, ''),
        email: authForm.email,
        password: authForm.password,
        phone: authForm.phone || '+62 812 0000 0000',
        role: 'USER',
        emailVerified: false,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setUsers((prev) => [...prev, created]);
      setCurrentUserId(created.id);
      setAuthModal(null);
      showToast('Pendaftaran berhasil! Selamat datang di RentSaja.');
    }
  };

  // Admin Views
  if (view === 'admin-login') {
    return (
      <AdminLogin
        users={users}
        onAdminLoginSuccess={(adm) => {
          setAdminUserId(adm.id);
          addAuditLog(adm.name, 'ADMIN_LOGIN', 'Berhasil masuk ke Admin Portal.', 'Auth');
          setView('admin-dashboard');
        }}
        onBackToSite={() => setView('home')}
      />
    );
  }

  if (view === 'admin-dashboard' && adminUser) {
    return (
      <AdminPanel
        adminUser={adminUser}
        users={users}
        items={items}
        categories={categories}
        transactions={transactions}
        complaints={complaints}
        reviews={reviews}
        supportTickets={supportTickets}
        adminNotifications={adminNotifications}
        auditLogs={auditLogs}
        platformSettings={platformSettings}
        formatCurrency={formatCurrency}
        onLogout={() => {
          addAuditLog(adminUser.name, 'ADMIN_LOGOUT', 'Keluar dari Admin Portal.', 'Auth');
          setAdminUserId(null);
          setView('home');
        }}
        onBackToSite={() => setView('home')}
        onUpdateUserStatus={(uid, status) => {
          setUsers((prev) => prev.map((u) => (u.id === uid ? { ...u, status } : u)));
          addAuditLog(adminUser.name, 'USER_STATUS', `Mengubah status ${uid} menjadi ${status}.`, uid);
        }}
        onUpdateItemStatus={(iid, status, note) => {
          setItems((prev) => prev.map((i) => (i.id === iid ? { ...i, status, moderationNote: note } : i)));
          addAuditLog(adminUser.name, 'ITEM_MODERATION', `Status barang ${iid} -> ${status}.`, iid);
        }}
        onAddCategory={(name, customIcon) => {
          setCategories((prev) => [
            ...prev,
            { id: `cat-${Date.now()}`, name, icon: 'Package', active: true, customIcon },
          ]);
          addAuditLog(adminUser.name, 'CATEGORY_ADD', `Menambahkan kategori ${name}.`, name);
        }}
        onToggleCategory={(cid) => {
          setCategories((prev) => prev.map((c) => (c.id === cid ? { ...c, active: !c.active } : c)));
          addAuditLog(adminUser.name, 'CATEGORY_TOGGLE', `Mengubah status aktif kategori ${cid}.`, cid);
        }}
        onDeleteCategory={(cid) => {
          setCategories((prev) => prev.filter((c) => c.id !== cid));
          addAuditLog(adminUser.name, 'CATEGORY_DELETE', `Menghapus kategori ${cid}.`, cid);
        }}
        onUpdateComplaint={(cid, status) => {
          setComplaints((prev) => prev.map((c) => (c.id === cid ? { ...c, status } : c)));
          addAuditLog(adminUser.name, 'COMPLAINT_UPDATE', `Status pengaduan ${cid} -> ${status}.`, cid);
        }}
        onToggleReviewHidden={(rid) => {
          setReviews((prev) => prev.map((r) => (r.id === rid ? { ...r, hidden: !r.hidden } : r)));
          addAuditLog(adminUser.name, 'REVIEW_MODERATION', `Mengubah visibilitas review ${rid}.`, rid);
        }}
        onReplySupportTicket={(tid, text, status) => {
          setSupportTickets((prev) =>
            prev.map((tk) =>
              tk.id === tid
                ? {
                    ...tk,
                    status,
                    messages: [
                      ...tk.messages,
                      {
                        id: `SMSG-${Date.now()}`,
                        senderRole: 'ADMIN',
                        senderName: adminUser.name,
                        text,
                        createdAt: new Date().toTimeString().slice(0, 5),
                      },
                    ],
                  }
                : tk
            )
          );
          addAuditLog(adminUser.name, 'SUPPORT_REPLY', `Membalas tiket ${tid}.`, tid);
        }}
        onMarkNotifRead={(nid) =>
          setAdminNotifications((prev) => prev.map((n) => (n.id === nid ? { ...n, read: true } : n)))
        }
        onUpdatePlatformSettings={(next) => {
          setPlatformSettings(next);
          addAuditLog(adminUser.name, 'PLATFORM_SETTINGS', 'Memperbarui pengaturan platform.', 'Settings');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#123B82]'
          }`}
        >
          <Check className="h-4 w-4 text-[#18C6AD]" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Platform Announcement */}
      {platformSettings.announcement && (
        <div className="bg-[#123B82] px-4 py-2 text-center text-xs font-medium text-white">
          {platformSettings.announcement}
        </div>
      )}

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <button onClick={() => setView('home')} className="text-left">
            <BrandLogo size="sm" />
          </button>

          <nav className="hidden items-center gap-6 md:flex">
            {[
              { id: 'home', label: t.navHome },
              { id: 'explore', label: t.navExplore },
              { id: 'list-item', label: t.navListItem },
            ].map((nav) => (
              <button
                key={nav.id}
                onClick={() => setView(nav.id)}
                className={`text-sm font-semibold transition ${
                  view === nav.id
                    ? 'text-[#123B82] dark:text-[#18C6AD]'
                    : 'text-[#64748B] hover:text-[#123B82] dark:text-slate-300'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <>
                <button
                  onClick={() => setView('chat')}
                  className="relative rounded-xl border border-[#E2E8F0] p-2 text-[#1E293B] hover:border-[#18C6AD] dark:border-slate-700 dark:text-slate-200"
                  title={t.navChat}
                >
                  <MessageSquare className="h-4 w-4" />
                  {unreadChatCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#18C6AD] px-1 text-[10px] font-bold text-white">
                      {unreadChatCount}
                    </span>
                  )}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen((p) => !p)}
                    className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white py-1.5 pl-2 pr-3 text-sm font-semibold hover:border-[#123B82] dark:border-slate-700 dark:bg-slate-800"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span className="hidden max-w-[100px] truncate sm:inline">{currentUser.name}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      {[
                        { id: 'profile', label: t.myProfile, icon: User },
                        { id: 'dashboard', label: t.myDashboard, icon: LayoutDashboard },
                        { id: 'chat', label: t.navChat, icon: MessageSquare },
                        { id: 'settings', label: t.settings, icon: Settings },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setView(item.id);
                              setProfileMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Icon className="h-4 w-4 text-[#123B82] dark:text-[#18C6AD]" />
                            {item.label}
                          </button>
                        );
                      })}
                      <div className="my-1 border-t border-[#E2E8F0] dark:border-slate-800" />
                      <button
                        onClick={() => {
                          setCurrentUserId(null);
                          setProfileMenuOpen(false);
                          setView('home');
                          showToast('Anda telah keluar dari akun.');
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <LogOut className="h-4 w-4" /> {t.logout}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setAuthModal('login')}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-[#123B82] hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800"
                >
                  {t.navLogin}
                </button>
                <button
                  onClick={() => setAuthModal('register')}
                  className="rounded-xl bg-[#18C6AD] px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-[#14b099]"
                >
                  {t.navRegister}
                </button>
              </>
            )}

            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="rounded-xl border border-[#E2E8F0] p-2 md:hidden dark:border-slate-700"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-2">
              <button onClick={() => { setView('home'); setMobileMenuOpen(false); }} className="py-2 text-left text-sm font-semibold">{t.navHome}</button>
              <button onClick={() => { setView('explore'); setMobileMenuOpen(false); }} className="py-2 text-left text-sm font-semibold">{t.navExplore}</button>
              <button onClick={() => { setView('list-item'); setMobileMenuOpen(false); }} className="py-2 text-left text-sm font-semibold">{t.navListItem}</button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN VIEWS */}
      {(view === 'home' || view === 'explore') && (
        <main>
          {view === 'home' && (
            <section className="border-b border-[#E2E8F0] bg-white py-14 sm:py-20 dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18C6AD]/15 px-3.5 py-1 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                  <Sparkles className="h-3.5 w-3.5" /> Butuh Barang? RentSaja!
                </span>
                <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-[#123B82] sm:text-5xl sm:leading-tight dark:text-white">
                  {t.heroHeadline}
                </h1>
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-slate-300">
                  {t.heroSubheadline}
                </p>

                {/* Floating Search Bar */}
                <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-lg shadow-slate-200/60 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800 dark:shadow-none">
                  <div className="flex flex-1 items-center gap-2 px-3">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full bg-transparent py-2 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 border-t border-[#E2E8F0] px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0 dark:border-slate-700">
                    <MapPin className="h-4 w-4 text-[#18C6AD]" />
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="bg-transparent py-2 text-sm font-medium focus:outline-none dark:bg-slate-800"
                    >
                      <option value="">{t.allLocations}</option>
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => setView('explore')}
                    className="rounded-xl bg-[#123B82] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1D4F91]"
                  >
                    {t.searchBtn}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Categories */}
          <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#123B82] dark:text-white">{t.categoriesTitle}</h2>
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory('')}
                  className="text-xs font-bold text-[#18C6AD] hover:underline"
                >
                  Reset Kategori
                </button>
              )}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
              {categories
                .filter((c) => c.active)
                .map((cat) => {
                  const Icon = ICON_MAP[cat.icon] || Package;
                  const active = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(active ? '' : cat.name)}
                      className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                        active
                          ? 'border-[#123B82] bg-[#123B82] text-white shadow-sm'
                          : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#18C6AD] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {cat.customIcon ? (
                        <img src={cat.customIcon} alt={cat.name} className="h-6 w-6 rounded object-cover" />
                      ) : (
                        <Icon className={`h-5 w-5 ${active ? 'text-[#18C6AD]' : 'text-[#123B82] dark:text-[#18C6AD]'}`} />
                      )}
                      <span className="mt-2 line-clamp-2 text-[11px] font-semibold">{cat.name}</span>
                    </button>
                  );
                })}
            </div>
          </section>

          {/* Popular Items Grid */}
          <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#123B82] dark:text-white">{t.popularTitle}</h2>
                <p className="text-xs text-[#64748B]">{filteredItems.length} barang tersedia</p>
              </div>
              {compareIds.length > 0 && (
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#18C6AD] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#14b099]"
                >
                  <Scale className="h-4 w-4" /> {t.compare} ({compareIds.length}/3)
                </button>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredItems.map((item) => {
                const compared = compareIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        onClick={() => setSelectedItem(item)}
                        className="h-full w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#123B82] shadow-xs">
                        {item.category}
                      </span>
                      <button
                        onClick={() =>
                          setCompareIds((prev) =>
                            prev.includes(item.id)
                              ? prev.filter((x) => x !== item.id)
                              : prev.length < 3
                              ? [...prev, item.id]
                              : prev
                          )
                        }
                        className={`absolute right-3 top-3 rounded-lg p-1.5 text-xs font-bold shadow-xs transition ${
                          compared ? 'bg-[#18C6AD] text-white' : 'bg-white/90 text-[#123B82] hover:bg-white'
                        }`}
                        title="Bandingkan barang"
                      >
                        <Scale className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#18C6AD]" /> {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B] dark:text-slate-200">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {item.rating}
                        </span>
                      </div>

                      <h3
                        onClick={() => setSelectedItem(item)}
                        className="mt-2 line-clamp-2 cursor-pointer text-sm font-bold text-[#1E293B] group-hover:text-[#123B82] dark:text-white"
                      >
                        {item.name}
                      </h3>

                      <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-[#E2E8F0] pt-3.5 dark:border-slate-800">
                        <div className="min-w-0">
                          <span className="whitespace-nowrap text-sm font-extrabold text-[#123B82] dark:text-[#18C6AD]">
                            {formatCurrency(item.pricePerDay)}
                          </span>
                          <span className="ml-1 whitespace-nowrap text-xs text-[#64748B]">{t.perDay}</span>
                        </div>
                        <button
                          onClick={() => setSelectedItem(item)}
                          className="whitespace-nowrap rounded-xl bg-[#123B82] px-2.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#1D4F91]"
                        >
                          {t.rentNow}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {/* LIST ITEM VIEW (File Explorer Image Upload) */}
      {view === 'list-item' && (
        <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-2xl font-extrabold text-[#123B82] dark:text-white">Sewakan Barang Anda</h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Ubah barang yang jarang dipakai menjadi penghasilan tambahan di RentSaja.
            </p>

            <form onSubmit={handleCreateItem} className="mt-6 space-y-5">
              <FileUploadDropzone
                label="Foto Barang (Unggah dari File Explorer)"
                value={newItem.image}
                onChange={(val) => setNewItem((p) => ({ ...p, image: val }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Nama Barang</label>
                  <input
                    required
                    value={newItem.name}
                    onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Contoh: Kamera Canon EOS R50 + Lensa Kit"
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Kategori</label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {categories
                      .filter((c) => c.active)
                      .map((c) => (
                        <option key={c.id}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Lokasi</label>
                  <select
                    value={newItem.location}
                    onChange={(e) => setNewItem((p) => ({ ...p, location: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Harga Sewa / Hari (Rp)</label>
                  <input
                    type="number"
                    required
                    min={5000}
                    value={newItem.pricePerDay}
                    onChange={(e) => setNewItem((p) => ({ ...p, pricePerDay: e.target.value }))}
                    placeholder="100000"
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Deposit Keamanan (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={newItem.deposit}
                    onChange={(e) => setNewItem((p) => ({ ...p, deposit: e.target.value }))}
                    placeholder="200000"
                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#64748B]">Deskripsi & Kelengkapan</label>
                <textarea
                  required
                  rows={4}
                  value={newItem.description}
                  onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Jelaskan kondisi barang, kelengkapan, dan aturan penyewaan..."
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#18C6AD] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#14b099]"
              >
                <PlusCircle className="h-4 w-4" /> Publikasikan Barang Sekarang
              </button>
            </form>
          </div>
        </main>
      )}

      {/* USER DASHBOARD */}
      {view === 'dashboard' && currentUser && (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-[#123B82] dark:text-white">
                Dashboard — {currentUser.name}
              </h1>
              <p className="text-sm text-[#64748B]">Kelola penyewaan dan barang yang Anda sewakan dalam satu akun.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setView('list-item')}
                className="rounded-xl bg-[#18C6AD] px-4 py-2 text-xs font-bold text-white"
              >
                + Sewakan Barang
              </button>
              <button
                onClick={() => setView('settings')}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
              >
                Pengaturan Akun
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Incoming Requests (Owner) */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-[#123B82] dark:text-white">
                Permintaan Masuk (Sebagai Pemilik)
              </h2>
              <div className="mt-4 space-y-3">
                {transactions.filter((tr) => tr.ownerId === currentUser.id).length === 0 ? (
                  <p className="text-xs text-[#64748B]">Belum ada permintaan sewa masuk.</p>
                ) : (
                  transactions
                    .filter((tr) => tr.ownerId === currentUser.id)
                    .map((tr) => (
                      <div key={tr.id} className="rounded-xl border border-[#E2E8F0] p-4 text-sm dark:border-slate-700">
                        <div className="flex justify-between">
                          <p className="font-bold">{tr.itemName}</p>
                          <span className="rounded-full bg-[#18C6AD]/15 px-2.5 py-0.5 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                            {tr.rentalStatus}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#64748B]">
                          {tr.days} hari • Pendapatan Anda: {formatCurrency(tr.subtotal)}
                        </p>
                        {tr.rentalStatus === 'Pending' && (
                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => {
                                setTransactions((prev) =>
                                  prev.map((x) =>
                                    x.id === tr.id ? { ...x, rentalStatus: 'Approved', paymentStatus: 'Paid' } : x
                                  )
                                );
                                showToast('Permintaan sewa disetujui!');
                              }}
                              className="rounded-lg bg-[#18C6AD] px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Terima Sewa
                            </button>
                            <button
                              onClick={() => {
                                setTransactions((prev) =>
                                  prev.map((x) => (x.id === tr.id ? { ...x, rentalStatus: 'Rejected' } : x))
                                );
                                showToast('Permintaan sewa ditolak.');
                              }}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Outgoing Rentals (Renter) */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-[#123B82] dark:text-white">
                Riwayat Sewa Saya (Sebagai Penyewa)
              </h2>
              <div className="mt-4 space-y-3">
                {transactions
                  .filter((tr) => tr.renterId === currentUser.id)
                  .map((tr) => (
                    <div key={tr.id} className="rounded-xl border border-[#E2E8F0] p-4 text-sm dark:border-slate-700">
                      <div className="flex justify-between">
                        <p className="font-bold">{tr.itemName}</p>
                        <span className="rounded-full bg-[#123B82]/10 px-2.5 py-0.5 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                          {tr.rentalStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {tr.id} • {tr.days} hari • Total: {formatCurrency(tr.totalPrice)}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* CHAT VIEW */}
      {view === 'chat' && currentUser && (
        <ChatPage
          currentUser={currentUser}
          users={users}
          items={items}
          conversations={conversations}
          activeConvId={activeConvId}
          setActiveConvId={setActiveConvId}
          onSendMessage={(convId, text, attachment) => {
            const now = new Date().toTimeString().slice(0, 5);
            setConversations((prev) =>
              prev.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      updatedAt: now,
                      messages: [
                        ...c.messages,
                        { id: `MSG-${Date.now()}`, senderId: currentUser.id, text, attachment, createdAt: now, read: false },
                      ],
                    }
                  : c
              )
            );
          }}
          onMarkRead={(convId) => {
            setConversations((prev) =>
              prev.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.senderId !== currentUser.id ? { ...m, read: true } : m
                      ),
                    }
                  : c
              )
            );
          }}
          onOpenItem={(item) => setSelectedItem(item)}
          onToggleBlock={(targetId) => {
            const blocked = currentUser.blockedUsers?.includes(targetId);
            setUsers((prev) =>
              prev.map((u) =>
                u.id === currentUser.id
                  ? {
                      ...u,
                      blockedUsers: blocked
                        ? u.blockedUsers.filter((x) => x !== targetId)
                        : [...(u.blockedUsers || []), targetId],
                    }
                  : u
              )
            );
            showToast(blocked ? 'Blokir pengguna dibuka.' : 'Pengguna berhasil diblokir.');
          }}
          formatCurrency={formatCurrency}
        />
      )}

      {/* PROFILE & SETTINGS VIEWS */}
      {(view === 'profile' || view === 'settings') && currentUser && (
        <ProfileSettingsPage
          mode={view}
          currentUser={currentUser}
          users={users}
          supportTickets={supportTickets}
          onUpdateUser={(uid, patch) =>
            setUsers((prev) => prev.map((u) => (u.id === uid ? { ...u, ...patch } : u)))
          }
          onCreateSupportTicket={(form) => {
            const tk = {
              id: `TKT-${Date.now().toString().slice(-3)}`,
              userId: currentUser.id,
              subject: form.subject,
              category: form.category,
              priority: 'Medium',
              status: 'Open',
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              messages: [
                {
                  id: `SMSG-${Date.now()}`,
                  senderRole: 'USER',
                  senderName: currentUser.name,
                  text: form.message,
                  createdAt: new Date().toTimeString().slice(0, 5),
                },
              ],
            };
            setSupportTickets((prev) => [tk, ...prev]);
          }}
          onRequestDeletion={(uid, reason) => {
            setUsers((prev) =>
              prev.map((u) => (u.id === uid ? { ...u, deletionRequested: true, deletionReason: reason } : u))
            );
            showToast('Permintaan penonaktifan akun telah dikirim ke Admin.');
          }}
          onShowToast={showToast}
        />
      )}

      {/* FOOTER */}
      <footer className="border-t border-[#E2E8F0] bg-white py-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo size="sm" showTagline />
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            <span>© {new Date().getFullYear()} RentSaja Marketplace</span>
            <button
              onClick={() => setView('admin-login')}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 font-semibold text-[#123B82] hover:bg-slate-50 dark:border-slate-700 dark:text-[#18C6AD]"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal (/admin/login)
            </button>
          </div>
        </div>
      </footer>

      {/* ITEM DETAIL & RENT MODAL */}
      {selectedItem && (
        <div
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#18C6AD]/15 px-3 py-1 text-xs font-bold text-[#123B82] dark:text-[#18C6AD]">
                  {selectedItem.category}
                </span>
                <h2 className="mt-2 text-xl font-extrabold">{selectedItem.name}</h2>
              </div>
              <button onClick={() => setSelectedItem(null)} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            <img
              src={selectedItem.image}
              alt={selectedItem.name}
              className="mt-4 h-60 w-full rounded-2xl object-cover"
            />

            <p className="mt-4 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
              {selectedItem.description}
            </p>

            {/* Calculator */}
            <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={rentStartDate}
                    onChange={(e) => setRentStartDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#64748B]">Durasi (Hari)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={rentDays}
                    onChange={(e) => setRentDays(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
              <div className="mt-4 space-y-1 border-t border-[#E2E8F0] pt-3 text-xs dark:border-slate-700">
                <div className="flex justify-between">
                  <span>Sewa ({rentDays} hari)</span>
                  <span>{formatCurrency(selectedItem.pricePerDay * rentDays)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Biaya Layanan ({platformSettings.serviceFeePercent}%)</span>
                  <span>
                    {formatCurrency(
                      Math.round((selectedItem.pricePerDay * rentDays * platformSettings.serviceFeePercent) / 100)
                    )}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-extrabold text-[#123B82] dark:text-[#18C6AD]">
                  <span>Total Estimasi</span>
                  <span>
                    {formatCurrency(
                      selectedItem.pricePerDay * rentDays +
                        Math.round((selectedItem.pricePerDay * rentDays * platformSettings.serviceFeePercent) / 100)
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => handleStartChat(selectedItem)}
                className="flex-1 rounded-xl border border-[#123B82] py-3 text-sm font-bold text-[#123B82] hover:bg-[#123B82]/5 dark:border-[#18C6AD] dark:text-[#18C6AD]"
              >
                {t.chatOwner}
              </button>
              <button
                onClick={handleConfirmRent}
                className="flex-1 rounded-xl bg-[#18C6AD] py-3 text-sm font-bold text-white hover:bg-[#14b099]"
              >
                {t.rentNow}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPARE MODAL */}
      {showCompareModal && (
        <div
          onClick={() => setShowCompareModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-x-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Perbandingan Barang</h2>
              <button onClick={() => setShowCompareModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {items
                .filter((i) => compareIds.includes(i.id))
                .map((i) => (
                  <div key={i.id} className="rounded-2xl border border-[#E2E8F0] p-4 dark:border-slate-700">
                    <img src={i.image} alt={i.name} className="h-32 w-full rounded-xl object-cover" />
                    <p className="mt-3 text-sm font-bold">{i.name}</p>
                    <p className="mt-1 text-base font-extrabold text-[#123B82] dark:text-[#18C6AD]">
                      {formatCurrency(i.pricePerDay)}/hari
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">Lokasi: {i.location}</p>
                    <p className="text-xs text-[#64748B]">Kondisi: {i.condition}</p>
                    <p className="text-xs text-[#64748B]">Deposit: {formatCurrency(i.deposit)}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* LOGIN / REGISTER MODAL */}
      {authModal && (
        <div
          onClick={() => setAuthModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <BrandLogo size="sm" />
              <button onClick={() => setAuthModal(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <h2 className="mt-4 text-xl font-extrabold">
              {authModal === 'login' ? 'Masuk ke RentSaja' : 'Daftar Akun Baru'}
            </h2>
            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
              {authModal === 'register' && (
                <input
                  required
                  placeholder="Nama Lengkap"
                  value={authForm.name}
                  onChange={(e) => setAuthForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={authForm.email}
                onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={authForm.password}
                onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#123B82] py-3 text-sm font-bold text-white hover:bg-[#1D4F91]"
              >
                {authModal === 'login' ? 'Masuk' : 'Daftar Sekarang'}
              </button>
            </form>
            <p className="mt-3 text-center text-xs text-[#64748B]">
              Demo User: <strong>budi@rentsaja.id</strong> / <strong>user123</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
