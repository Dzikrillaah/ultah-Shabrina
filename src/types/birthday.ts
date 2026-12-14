export type ThemePalette = 'midnight-blue' | 'ivory-rose' | 'midnight-gold' | 'sage-linen';

export type PhotoCategory = 'Momen' | 'Perjalanan' | 'Keluarga & Sahabat';

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  dateLabel: string;
  category: PhotoCategory;
  featured: boolean;
  isCustom?: boolean;
}

export interface AudioPlaylistItem {
  id: string;
  title: string;
  url: string;
  isLocalFile?: boolean;
}

export interface BirthdayConfig {
  recipientName: string;
  age: number;
  birthDate: string;
  senderName: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  heroImageCaption: string;
  letterTitle: string;
  letterBody: string;
  wishHighlight: string;
  coreWishes: string[];
  themePalette: ThemePalette;
  selectedTrackId: string;
  musicVolume: number;
  spotifyUrl: string;
  audioPlaylist: AudioPlaylistItem[];
  autoPlayMusic: boolean;
  lockRecipientMode: boolean;
}
