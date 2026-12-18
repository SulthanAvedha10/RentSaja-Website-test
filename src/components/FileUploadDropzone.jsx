import React, { useRef, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

export default function FileUploadDropzone({
  value,
  onChange,
  label = 'Unggah Foto Barang',
  helperText = 'Format JPG, PNG, atau WebP (maks. 5MB)',
  compact = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (file) => {
    setError('');
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      setError('Format file harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-semibold text-[#1E293B] dark:text-slate-200">
          {label}
        </label>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
          <img
            src={value}
            alt="Preview unggahan"
            className={`w-full object-cover ${compact ? 'h-32' : 'h-52'}`}
          />
          <div className="absolute right-2.5 top-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#123B82] shadow-sm transition hover:bg-white"
            >
              Ganti Foto
            </button>
            <button
              type="button"
              onClick={() => onChange('', '')}
              className="rounded-lg bg-rose-600/95 p-1.5 text-white shadow-sm transition hover:bg-rose-600"
              aria-label="Hapus foto"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition ${
            compact ? 'p-4' : 'p-7'
          } ${
            dragging
              ? 'border-[#18C6AD] bg-[#18C6AD]/10'
              : 'border-[#CBD5E1] bg-white hover:border-[#123B82] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-[#18C6AD]'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#123B82]/10 text-[#123B82] dark:bg-[#18C6AD]/15 dark:text-[#18C6AD]">
            {compact ? <ImageIcon className="h-5 w-5" /> : <UploadCloud className="h-6 w-6" />}
          </div>
          <p className="mt-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-100">
            Klik untuk pilih foto dari File Explorer
          </p>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
            atau seret & jatuhkan gambar ke sini • {helperText}
          </p>
        </div>
      )}

      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
