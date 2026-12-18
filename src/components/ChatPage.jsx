import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Send,
  Paperclip,
  Smile,
  CheckCheck,
  Check,
  ShieldAlert,
  ExternalLink,
  MessageSquare,
  X,
} from 'lucide-react';

const EMOJIS = ['😊', '👍', '🙏', '🔥', '📦', '✅', '📷', '🎉'];

export default function ChatPage({
  currentUser,
  users,
  items,
  conversations,
  activeConvId,
  setActiveConvId,
  onSendMessage,
  onMarkRead,
  onOpenItem,
  onToggleBlock,
  formatCurrency,
}) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all');
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const fileRef = useRef(null);
  const bottomRef = useRef(null);

  const myConvs = conversations
    .filter((c) => c.participants.includes(currentUser.id))
    .filter((c) => {
      const otherId = c.participants.find((id) => id !== currentUser.id);
      const other = users.find((u) => u.id === otherId);
      const item = items.find((i) => i.id === c.itemId);
      const unreadCount = c.messages.filter((m) => m.senderId !== currentUser.id && !m.read).length;
      if (filterMode === 'unread' && unreadCount === 0) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        other?.name.toLowerCase().includes(q) ||
        item?.name.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
      );
    });

  const activeConv = myConvs.find((c) => c.id === activeConvId) || myConvs[0] || null;
  const otherId = activeConv?.participants.find((id) => id !== currentUser.id);
  const otherUser = users.find((u) => u.id === otherId);
  const contextItem = items.find((i) => i.id === activeConv?.itemId);

  const isBlockedByMe = currentUser.blockedUsers?.includes(otherId);
  const isBlockedByOther = otherUser?.blockedUsers?.includes(currentUser.id);

  useEffect(() => {
    if (activeConv) {
      onMarkRead(activeConv.id);
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConv?.id, activeConv?.messages.length]);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setAttachment(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeConv || (!text.trim() && !attachment)) return;
    if (isBlockedByMe || isBlockedByOther) return;
    onSendMessage(activeConv.id, text.trim(), attachment);
    setText('');
    setAttachment('');
    setShowEmoji(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123B82] dark:text-white">Pesan & Chat</h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Mode demo: pesan belum terkirim atau memberi notifikasi ke akun pemilik.
          </p>
        </div>
      </div>

      <div className="grid h-[650px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        {/* Left Column: Conversations */}
        <div className="flex flex-col border-r border-[#E2E8F0] md:col-span-4 dark:border-slate-800">
          <div className="border-b border-[#E2E8F0] p-4 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari percakapan atau barang..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm focus:border-[#123B82] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="mt-3 flex gap-2">
              {['all', 'unread'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    filterMode === mode
                      ? 'bg-[#123B82] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {mode === 'all' ? 'Semua Pesan' : 'Belum Dibaca'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {myConvs.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center text-sm text-[#64748B]">
                <MessageSquare className="mb-3 h-9 w-9 text-[#123B82]/30" />
                <p className="font-semibold text-[#1E293B] dark:text-slate-200">Belum ada percakapan</p>
                <p className="mt-1 max-w-xs">
                  Buka detail barang lalu pilih Chat Pemilik untuk mengirim pesan pertama.
                </p>
              </div>
            ) : (
              myConvs.map((conv) => {
                const partnerId = conv.participants.find((id) => id !== currentUser.id);
                const partner = users.find((u) => u.id === partnerId);
                const item = items.find((i) => i.id === conv.itemId);
                const lastMsg = conv.messages[conv.messages.length - 1];
                const unread = conv.messages.filter((m) => m.senderId !== currentUser.id && !m.read).length;
                const selected = activeConv?.id === conv.id;

                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConvId(conv.id)}
                    className={`flex w-full items-start gap-3 p-4 text-left transition ${
                      selected
                        ? 'bg-[#123B82]/5 dark:bg-[#18C6AD]/10'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={partner?.avatar}
                        alt={partner?.name}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#1E293B] dark:text-white">
                          {partner?.name}
                        </p>
                        <span className="text-[11px] text-[#64748B]">{lastMsg?.createdAt}</span>
                      </div>
                      {item && (
                        <p className="truncate text-[11px] font-semibold text-[#18C6AD]">
                          {item.name}
                        </p>
                      )}
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#64748B] dark:text-slate-400">
                          {lastMsg?.text || (lastMsg?.attachment ? '📷 Mengirim gambar' : 'Mulai obrolan')}
                        </p>
                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#18C6AD] px-1.5 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Room */}
        <div className="flex flex-col md:col-span-8">
          {!activeConv || !otherUser ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-[#64748B]">
              <MessageSquare className="mb-3 h-10 w-10 text-[#123B82]/30" />
              <p className="font-semibold">Pilih percakapan untuk mulai berkirim pesan</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src={otherUser.avatar}
                    alt={otherUser.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white">{otherUser.name}</p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">{otherUser.location}</p>
                  </div>
                </div>
                <button
                  onClick={() => onToggleBlock(otherUser.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isBlockedByMe
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {isBlockedByMe ? 'Buka Blokir' : 'Blokir Pengguna'}
                </button>
              </div>

              {/* Item Context Banner */}
              {contextItem && (
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={contextItem.image}
                      alt={contextItem.name}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#1E293B] dark:text-white">
                        {contextItem.name}
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {formatCurrency(contextItem.pricePerDay)}/hari • {contextItem.location}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenItem(contextItem)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#123B82] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4F91]"
                  >
                    Lihat Barang <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-5 dark:bg-slate-950/60">
                {activeConv.messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-sm text-[#64748B]">
                    <MessageSquare className="mb-3 h-8 w-8 text-[#123B82]/30" />
                    <p className="font-semibold text-[#1E293B] dark:text-slate-200">Belum ada pesan</p>
                    <p className="mt-1 max-w-sm">
                      Balasan tidak dibuat otomatis. Chat ini belum terhubung ke akun penerima.
                    </p>
                  </div>
                ) : activeConv.messages.map((msg) => {
                  const mine = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          mine
                            ? 'rounded-br-sm bg-[#123B82] text-white'
                            : 'rounded-bl-sm border border-[#E2E8F0] bg-white text-[#1E293B] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {msg.attachment && (
                          <img
                            src={msg.attachment}
                            alt="Lampiran"
                            className="mb-2 max-h-48 rounded-xl object-cover"
                          />
                        )}
                        {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            mine ? 'text-blue-200' : 'text-slate-400'
                          }`}
                        >
                          <span>{msg.createdAt}</span>
                          {mine &&
                            (msg.read ? (
                              <CheckCheck className="h-3.5 w-3.5 text-[#18C6AD]" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input Area */}
              {isBlockedByMe || isBlockedByOther ? (
                <div className="border-t border-[#E2E8F0] bg-rose-50 px-5 py-4 text-center text-xs font-semibold text-rose-700 dark:border-slate-800 dark:bg-rose-950/40 dark:text-rose-300">
                  {isBlockedByMe
                    ? 'Anda telah memblokir pengguna ini. Buka blokir untuk mengirim pesan kembali.'
                    : 'Anda tidak dapat mengirim pesan ke pengguna ini.'}
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="relative border-t border-[#E2E8F0] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  {attachment && (
                    <div className="mb-2 inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-slate-50 p-1.5 dark:border-slate-700 dark:bg-slate-800">
                      <img src={attachment} alt="Preview" className="h-12 w-12 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() => setAttachment('')}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {showEmoji && (
                    <div className="absolute bottom-16 left-4 flex gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                      {EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setText((prev) => prev + em)}
                          className="rounded-lg p-1 text-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleImagePick}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 hover:text-[#123B82] dark:hover:bg-slate-800"
                      title="Lampirkan gambar"
                    >
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEmoji((p) => !p)}
                      className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 hover:text-[#18C6AD] dark:hover:bg-slate-800"
                      title="Pilih emoji"
                    >
                      <Smile className="h-5 w-5" />
                    </button>
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Tulis pesan..."
                      className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#123B82] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#18C6AD] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14b099]"
                    >
                      <Send className="h-4 w-4" />
                      <span className="hidden sm:inline">Kirim</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
