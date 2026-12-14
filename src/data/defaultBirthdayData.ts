import { BirthdayConfig, GalleryPhoto } from '../types/birthday';

export const DEFAULT_BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Nadia Larasati',
  age: 24,
  birthDate: '27 November',
  senderName: 'Raka & Sahabat Terdekat',
  heroHeadline: 'Selamat Ulang Tahun, Nadia Larasati',
  heroSubtitle:
    'Untuk setiap tawa yang menghangatkan ruang, langkah berani yang kamu tempuh, dan hari-hari baik yang masih menanti di depan.',
  heroImage: '/src/assets/images/hero_birthday_celebration_1795779648694.jpg',
  heroImageCaption: 'Meja perayaan kecil dengan kue vanila, lilin madu, dan bunga kamomil segar.',
  letterTitle: 'Sebuah Catatan untuk Babak Ke-24',
  letterBody: `Selamat bertambah usia, Nadia. Rasanya baru kemarin kita duduk di sudut kedai kopi sambil membicarakan mimpi-mimpi yang terdengar terlalu jauh. Hari ini, melihat seberapa jauh kamu telah melangkah dan betapa tenangnya kamu menghadapi badai, kami hanya ingin kamu tahu betapa berharganya kehadiranmu.

Di usia yang baru ini, semoga kamu tidak pernah kehabisan alasan untuk tersenyum di pagi hari. Semoga langkahmu selalu dipertemukan dengan orang-orang yang tulus, kesehatan yang terjaga, serta kedamaian di setiap keputusan yang kamu ambil.

Terima kasih sudah selalu menjadi rumah yang hangat bagi orang-orang di sekitarmu. Mari rayakan hari ini dengan penuh syukur dan sukacita.`,
  wishHighlight: 'Semoga seluruh doa baik yang kamu bisikkan malam ini menemukan jalannya menuju nyata.',
  coreWishes: [
    'Kesehatan jiwa dan raga yang selalu terjaga di setiap musim.',
    'Keberanian untuk merangkul petualangan dan karya-karya baru.',
    'Dikelilingi oleh cinta yang tulus, tawa ringan, dan ruang yang aman.',
  ],
  themePalette: 'midnight-blue',
  selectedTrackId: 'playlist',
  musicVolume: 0.65,
  spotifyUrl: '',
  audioPlaylist: [],
  autoPlayMusic: true,
  lockRecipientMode: true,
};

export const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    src: '/src/assets/images/memory_golden_sunset_1795779649445.jpg',
    title: 'Senja di Dermaga Kayu',
    caption: 'Berjalan bersama menyusuri angin sore setelah perjalanan panjang yang akhirnya terbayar dengan langit keemasan.',
    dateLabel: '14 Agustus 2025',
    category: 'Keluarga & Sahabat',
    featured: true,
  },
  {
    id: 'photo-2',
    src: '/src/assets/images/memory_coffee_morning_1795779649763.jpg',
    title: 'Kopi Pagi & Catatan Kecil',
    caption: 'Ritual pagi favorit sebelum memulai hari: secangkir kopi hitam hangat, croissant renyah, dan buku catatan.',
    dateLabel: '15 Februari 2025',
    category: 'Momen',
    featured: false,
  },
  {
    id: 'photo-3',
    src: '/src/assets/images/memory_mountain_travel_1795779650379.jpg',
    title: 'Fajar di Atas Awan',
    caption: 'Menyambut matahari terbit di ketinggian. Dingin yang menusuk langsung lunas saat kabut perlahan terbuka.',
    dateLabel: '03 Juni 2025',
    category: 'Perjalanan',
    featured: false,
  },
  {
    id: 'photo-4',
    src: '/src/assets/images/memory_evening_lanterns_1795779650721.jpg',
    title: 'Makan Malam di Taman Lampion',
    caption: 'Obrolan hangat hingga larut malam di bawah lampu-lampu gantung. Momen sederhana yang selalu ingin diulang.',
    dateLabel: '21 September 2025',
    category: 'Keluarga & Sahabat',
    featured: false,
  },
  {
    id: 'photo-5',
    src: '/src/assets/images/hero_birthday_celebration_1795779648694.jpg',
    title: 'Lilin & Bunga Kamomil',
    caption: 'Detik-detik menjelang tiup lilin pertama bersama orang-orang tersayang di ruang makan.',
    dateLabel: '27 November 2025',
    category: 'Momen',
    featured: false,
  },
];

const STORAGE_KEYS = {
  CONFIG: 'hari_istimewa_config_v2',
  PHOTOS: 'hari_istimewa_photos_v1',
};

interface SharedBundle {
  config: Partial<BirthdayConfig>;
  photos?: GalleryPhoto[];
}

export function loadSavedState(): {
  config: BirthdayConfig;
  photos: GalleryPhoto[];
  openedFromShareLink: boolean;
} {
  let config = DEFAULT_BIRTHDAY_CONFIG;
  let photos = DEFAULT_GALLERY_PHOTOS;
  let openedFromShareLink = false;

  try {
    // Check URL share payload first (?kartu=...)
    const params = new URLSearchParams(window.location.search);
    const sharedPayload = params.get('kartu');
    if (sharedPayload) {
      const decoded = decodeShareBundle(sharedPayload);
      if (decoded) {
        openedFromShareLink = true;
        config = { ...DEFAULT_BIRTHDAY_CONFIG, ...decoded.config };
        if (Array.isArray(decoded.photos) && decoded.photos.length > 0) {
          photos = decoded.photos;
        }
      }
    } else {
      const rawConfig = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (rawConfig) {
        config = { ...DEFAULT_BIRTHDAY_CONFIG, ...JSON.parse(rawConfig) };
      }
      const rawPhotos = localStorage.getItem(STORAGE_KEYS.PHOTOS);
      if (rawPhotos) {
        const parsedPhotos = JSON.parse(rawPhotos);
        if (Array.isArray(parsedPhotos) && parsedPhotos.length > 0) {
          photos = parsedPhotos;
        }
      }
    }
  } catch {
    // Ignore storage errors gracefully
  }

  return { config, photos, openedFromShareLink };
}

export function saveConfig(config: BirthdayConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

export function savePhotos(photos: GalleryPhoto[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photos));
  } catch {
    // Ignore quota errors
  }
}

export function resetAllStoredData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
    localStorage.removeItem(STORAGE_KEYS.PHOTOS);
  } catch {
    // Ignore
  }
}

export function encodeSharePayload(config: BirthdayConfig, photos?: GalleryPhoto[]): string {
  const shareableConfig: Partial<BirthdayConfig> = {
    recipientName: config.recipientName,
    age: config.age,
    birthDate: config.birthDate,
    senderName: config.senderName,
    heroHeadline: config.heroHeadline,
    heroSubtitle: config.heroSubtitle,
    letterTitle: config.letterTitle,
    letterBody: config.letterBody,
    wishHighlight: config.wishHighlight,
    coreWishes: config.coreWishes,
    themePalette: config.themePalette,
    selectedTrackId: config.selectedTrackId,
    spotifyUrl: config.spotifyUrl,
    audioPlaylist: config.audioPlaylist.filter((item) => !item.isLocalFile && !item.url.startsWith('blob:')),
    autoPlayMusic: config.autoPlayMusic,
    lockRecipientMode: config.lockRecipientMode,
  };

  // Include photos that use URLs or built-in asset paths (skip large local base64 data URLs to keep share URL clean)
  const shareablePhotos = photos
    ?.filter((p) => !p.src.startsWith('data:'))
    .slice(0, 12);

  const payload: SharedBundle = {
    config: shareableConfig,
    ...(shareablePhotos && shareablePhotos.length > 0 ? { photos: shareablePhotos } : {}),
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeShareBundle(token: string): SharedBundle | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SharedBundle | Partial<BirthdayConfig>;
    if ('config' in parsed && parsed.config) {
      return parsed as SharedBundle;
    }
    return { config: parsed as Partial<BirthdayConfig> };
  } catch {
    return null;
  }
}

export function resizeImageFileToDataUrl(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export interface ParsedSpotifyLink {
  type: 'track' | 'album' | 'playlist' | 'episode';
  id: string;
  canonicalUrl: string;
  embedUrl: string;
}

export function parseSpotifyUrl(rawInput: string, darkEmbed = true): ParsedSpotifyLink | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Support spotify:track:ID URI
  const uriMatch = trimmed.match(/^spotify:(track|album|playlist|episode):([a-zA-Z0-9]+)$/);
  if (uriMatch) {
    const [, type, id] = uriMatch as [string, ParsedSpotifyLink['type'], string];
    return {
      type,
      id,
      canonicalUrl: `https://open.spotify.com/${type}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=${darkEmbed ? '0' : '1'}`,
    };
  }

  try {
    const url = new URL(trimmed);
    if (!url.hostname.includes('spotify.com')) return null;

    // Handles /track/ID and /intl-id/track/ID
    const segments = url.pathname.split('/').filter(Boolean);
    const filteredSegments = segments[0]?.startsWith('intl-') ? segments.slice(1) : segments;
    const type = filteredSegments[0];
    const id = filteredSegments[1];

    if (
      (type === 'track' || type === 'album' || type === 'playlist' || type === 'episode') &&
      id &&
      /^[a-zA-Z0-9]+$/.test(id)
    ) {
      return {
        type,
        id,
        canonicalUrl: `https://open.spotify.com/${type}/${id}`,
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=${darkEmbed ? '0' : '1'}`,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeAudioStreamUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    // Convert Dropbox share link to direct raw stream
    if (parsed.hostname.includes('dropbox.com')) {
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    }

    // Convert Google Drive share link to direct stream/download URL
    if (parsed.hostname.includes('drive.google.com')) {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = parsed.searchParams.get('id');
      const fileId = fileMatch?.[1] || idParam;
      if (fileId) {
        return `https://drive.google.com/uc?export=download&id=${fileId}`;
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}
