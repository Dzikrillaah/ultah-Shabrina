import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImageIcon,
  Maximize2,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { resizeImageFileToDataUrl } from '../data/defaultBirthdayData';
import { GalleryPhoto } from '../types/birthday';

interface InteractiveGalleryProps {
  photos: GalleryPhoto[];
  isRecipientMode: boolean;
  onAddPhoto: (photo: GalleryPhoto) => void;
  onUpdatePhoto: (photo: GalleryPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onMovePhoto: (id: string, direction: 'left' | 'right') => void;
}

export function InteractiveGallery({
  photos,
  isRecipientMode,
  onAddPhoto,
  onUpdatePhoto,
  onDeletePhoto,
  onMovePhoto,
}: InteractiveGalleryProps) {
  const [editMode, setEditMode] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add photo form state
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newDate, setNewDate] = useState('27 November 2025');
  const [newSrc, setNewSrc] = useState('');
  const [newFeatured, setNewFeatured] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lightbox inline edit state
  const [editingInLightbox, setEditingInLightbox] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftDate, setDraftDate] = useState('');

  const activeLightboxIndex = photos.findIndex((p) => p.id === lightboxId);
  const activePhoto = activeLightboxIndex >= 0 ? photos[activeLightboxIndex] : null;

  useEffect(() => {
    if (!activePhoto) {
      setEditingInLightbox(false);
      return;
    }
    setDraftTitle(activePhoto.title);
    setDraftCaption(activePhoto.caption);
    setDraftDate(activePhoto.dateLabel);
  }, [activePhoto]);

  useEffect(() => {
    if (!lightboxId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        const nextIdx = (activeLightboxIndex + 1) % photos.length;
        setLightboxId(photos[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        const prevIdx = (activeLightboxIndex - 1 + photos.length) % photos.length;
        setLightboxId(photos[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxId, activeLightboxIndex, photos]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setIsProcessing(true);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setNewSrc(dataUrl);
      if (!newTitle) {
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setNewTitle(baseName.slice(0, 40) || 'Kenangan Baru');
      }
    } catch {
      setUploadError('Tidak dapat memproses berkas gambar ini. Silakan pilih file JPG atau PNG.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreatePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrc.trim()) {
      setUploadError('Unggah foto dari perangkat atau masukkan tautan gambar terlebih dahulu.');
      return;
    }
    const created: GalleryPhoto = {
      id: `photo-${Date.now()}`,
      src: newSrc.trim(),
      title: newTitle.trim() || 'Momen Berharga',
      caption: newCaption.trim() || 'Kenangan indah yang tersimpan di hari istimewa.',
      dateLabel: newDate.trim() || '27 November 2025',
      category: 'Momen',
      featured: newFeatured,
      isCustom: true,
    };
    onAddPhoto(created);
    setNewTitle('');
    setNewCaption('');
    setNewSrc('');
    setNewFeatured(false);
    setUploadError('');
    setShowAddModal(false);
  };

  const handleSaveLightboxEdit = () => {
    if (!activePhoto) return;
    onUpdatePhoto({
      ...activePhoto,
      title: draftTitle.trim() || activePhoto.title,
      caption: draftCaption.trim() || activePhoto.caption,
      dateLabel: draftDate.trim() || activePhoto.dateLabel,
    });
    setEditingInLightbox(false);
  };

  return (
    <section id="galeri" className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20">
      {/* Section Header & Toolbar */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Galeri Foto Interaktif · {photos.length} Kenangan Tersimpan
          </p>
          <h2
            className="font-display text-balance mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Bingkai Perjalanan &amp; Momen Hangat
          </h2>
        </div>

        {/* Gallery Action Controls */}
        {!isRecipientMode && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditMode((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: editMode ? 'var(--accent-soft)' : 'var(--bg-surface)',
                borderColor: editMode ? 'var(--accent-primary)' : 'var(--border-hairline)',
                color: editMode ? 'var(--accent-primary)' : 'var(--text-primary)',
              }}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editMode ? 'Selesai Mengatur' : 'Atur Galeri'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Foto</span>
            </button>
          </div>
        )}
      </div>

      {editMode && (
        <p className="mt-5 text-xs" style={{ color: 'var(--text-muted)' }}>
          Klik bintang untuk memperbesar bingkai, gunakan panah untuk menggeser urutan, atau hapus foto.
        </p>
      )}

      {/* Bento Photography Grid */}
      {photos.length === 0 ? (
        <div
          className="mt-8 flex flex-col items-center justify-center rounded-2xl border p-12 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <ImageIcon className="h-10 w-10 opacity-40" style={{ color: 'var(--text-muted)' }} />
          <p className="font-display mt-3 text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
            Belum ada foto tersimpan
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Tambahkan foto baru untuk mengabadikan kenangan di galeri ini.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Foto Pertama</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[260px]">
          {photos.map((photo, idx) => (
            <GalleryCard
              key={photo.id}
              photo={photo}
              isFeatured={photo.featured}
              editMode={editMode && !isRecipientMode}
              canMoveLeft={idx > 0}
              canMoveRight={idx < photos.length - 1}
              onOpenLightbox={() => setLightboxId(photo.id)}
              onToggleFeatured={() => onUpdatePhoto({ ...photo, featured: !photo.featured })}
              onMoveLeft={() => onMovePhoto(photo.id, 'left')}
              onMoveRight={() => onMovePhoto(photo.id, 'right')}
              onDelete={() => onDeletePhoto(photo.id)}
            />
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 sm:p-8 backdrop-blur-sm"
            onClick={() => setLightboxId(null)}
          >
            <div
              className="relative flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-2xl bg-[#141210] text-white border border-white/10 lg:flex-row"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="Tutup tampilan penuh"
                className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Media Stage */}
              <div className="relative flex flex-1 items-center justify-center bg-black min-h-[280px] sm:min-h-[420px]">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] lg:max-h-[88vh] w-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx = (activeLightboxIndex - 1 + photos.length) % photos.length;
                        setLightboxId(photos[prevIdx].id);
                      }}
                      aria-label="Foto sebelumnya"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (activeLightboxIndex + 1) % photos.length;
                        setLightboxId(photos[nextIdx].id);
                      }}
                      aria-label="Foto berikutnya"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Caption & Inline Edit Sidebar */}
              <div className="flex w-full flex-col justify-between gap-6 p-6 lg:w-[360px] lg:border-l border-white/10 overflow-y-auto">
                {editingInLightbox ? (
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-white/60">Edit Detail Foto</p>
                    <div>
                      <label className="block text-xs text-white/75 mb-1">Judul Momen</label>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/75 mb-1">Tanggal</label>
                      <input
                        type="text"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/75 mb-1">Cerita Singkat</label>
                      <textarea
                        rows={4}
                        value={draftCaption}
                        onChange={(e) => setDraftCaption(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleSaveLightboxEdit}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-primary)' }}
                      >
                        <Check className="h-4 w-4" />
                        <span>Simpan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingInLightbox(false)}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/10 cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 pr-8">
                      <p className="font-mono-tabular text-xs text-white/60">
                        {activePhoto.dateLabel}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-white">
                        {activePhoto.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-white/80">
                        {activePhoto.caption}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="font-mono-tabular text-xs text-white/55">
                        {activeLightboxIndex + 1} / {photos.length}
                      </span>
                      {!isRecipientMode && (
                        <button
                          type="button"
                          onClick={() => setEditingInLightbox(true)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit Keterangan</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Photo Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Tambah Foto ke Galeri"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setShowAddModal(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleCreatePhoto}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border p-6 sm:p-7 shadow-xl max-h-[90vh] overflow-y-auto"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <h3 className="font-display text-xl font-semibold">Tambah Foto Kenangan</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Unggah langsung dari perangkat atau tempelkan tautan foto.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  aria-label="Tutup dialog tambah foto"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {/* File Drop/Upload */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-5 text-center transition-colors cursor-pointer"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      backgroundColor: 'var(--bg-subtle)',
                    }}
                  >
                    {newSrc ? (
                      <img
                        src={newSrc}
                        alt="Pratinjau foto baru"
                        className="h-36 w-full rounded-lg object-cover"
                      />
                    ) : (
                      <>
                        <Upload className="h-6 w-6" style={{ color: 'var(--accent-primary)' }} />
                        <span className="text-sm font-medium">
                          {isProcessing ? 'Memproses foto...' : 'Pilih Foto dari Perangkat'}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Mendukung JPG, PNG, atau WebP
                        </span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Atau Tautan Gambar (Opsional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newSrc.startsWith('data:') ? '' : newSrc}
                    onChange={(e) => setNewSrc(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Judul Momen
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Makan Malam Bersama"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Tanggal Momen
                    </label>
                    <input
                      type="text"
                      placeholder="27 November 2025"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newFeatured}
                      onChange={(e) => setNewFeatured(e.target.checked)}
                      className="h-4 w-4 accent-current"
                    />
                    <span>Jadikan Bingkai Utama (Lebar)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Cerita Singkat
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ceritakan sedikit tentang momen di balik foto ini..."
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  />
                </div>

                {uploadError && (
                  <p className="text-xs font-medium text-rose-600">{uploadError}</p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="min-h-[40px] rounded-lg border px-4 py-2 text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="min-h-[40px] rounded-lg px-5 py-2 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    Simpan ke Galeri
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

interface GalleryCardProps {
  photo: GalleryPhoto;
  isFeatured: boolean;
  editMode: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onOpenLightbox: () => void;
  onToggleFeatured: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDelete: () => void;
}

function GalleryCard({
  photo,
  isFeatured,
  editMode,
  canMoveLeft,
  canMoveRight,
  onOpenLightbox,
  onToggleFeatured,
  onMoveLeft,
  onMoveRight,
  onDelete,
}: GalleryCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative overflow-hidden rounded-2xl border min-h-[250px] ${
        isFeatured ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[340px]' : ''
      }`}
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <button
        type="button"
        onClick={onOpenLightbox}
        className="block h-full w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-label={`Lihat foto ${photo.title}`}
      >
        {!imgFailed ? (
          <img
            src={photo.src}
            alt={photo.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
            <ImageIcon className="h-8 w-8 opacity-40" style={{ color: 'var(--text-muted)' }} />
            <span className="font-display text-base font-medium" style={{ color: 'var(--text-primary)' }}>
              {photo.title}
            </span>
          </div>
        )}

        {/* Measured contrast scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-14 transition-opacity duration-200">
          <p className="font-mono-tabular text-xs text-white/75">
            {photo.dateLabel}
          </p>
          <h3 className="font-display mt-1 text-lg sm:text-xl font-semibold text-white">
            {photo.title}
          </h3>
          <p className="mt-1 text-xs text-white/80 line-clamp-2">
            {photo.caption}
          </p>
        </div>

        {/* Subtle expand affordance on hover */}
        {!editMode && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <Maximize2 className="h-4 w-4" />
          </span>
        )}
      </button>

      {/* Edit Mode Toolbar Overlay */}
      {editMode && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-xl bg-black/75 p-1.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={onToggleFeatured}
            title={photo.featured ? 'Ubah ke ukuran standar' : 'Jadikan bingkai utama (lebar)'}
            aria-label={photo.featured ? 'Ubah ke ukuran standar' : 'Jadikan bingkai utama'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              photo.featured ? 'bg-amber-500 text-black' : 'text-white/80 hover:bg-white/15'
            }`}
          >
            <Star className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!canMoveLeft}
            onClick={onMoveLeft}
            title="Geser ke kiri"
            aria-label="Geser foto ke kiri"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!canMoveRight}
            onClick={onMoveRight}
            title="Geser ke kanan"
            aria-label="Geser foto ke kanan"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Hapus foto"
            aria-label="Hapus foto ini"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
