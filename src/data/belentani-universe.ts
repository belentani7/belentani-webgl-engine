/**
 * BELENTANI UNIVERSE — Capa de datos canónica
 * Expediente consolidado: 4 dic 2025 – 3 dic 2026
 * Fuente: YouTube Studio, Spotify/DistroKid, Instagram, testimonios
 */

export interface Track {
  id: string;
  title: string;
  family: string;
  durationSec: number;
  views: number;
  watchTimeHours: number;
  impressions: number;
  ctr: number;
  avgWatchSec: number;
  completionRate: number; // % of duration watched
  releaseDate?: string;
  isRemix: boolean;
  isAcappella: boolean;
  isLive: boolean;
  description?: string;
}

export interface ArtisticFamily {
  id: string;
  name: string;
  description: string;
  color: number; // hex color for visualization
  secondaryColor: number;
  tracks: Track[];
  totalViews: number;
  totalWatchHours: number;
  totalDurationSec: number;
  avgCompletionRate: number;
  narrativeUniverse?: string; // links to narrative character
}

export interface GeographyData {
  country: string;
  code: string;
  views: number;
  watchHours: number;
  avgWatchSec: number;
  cities: CityData[];
  color: number;
}

export interface CityData {
  name: string;
  views: number;
  watchHours: number;
  avgWatchSec: number;
  lat: number;
  lng: number;
}

export interface DemographicData {
  gender: 'male' | 'female' | 'other';
  viewsPercent: number;
  watchTimePercent: number;
  avgWatchSec: number;
}

export interface TrafficSource {
  id: string;
  name: string;
  views: number;
  viewsPercent: number;
  watchHours: number;
  watchHoursPercent: number;
  avgWatchSec: number;
  color: number;
  icon: string;
}

export interface SubscriptionSource {
  source: string;
  subscribed: number;
  unsubscribed: number;
  net: number;
}

export interface LanguageData {
  language: string;
  views: number;
  viewsPercent: number;
  watchHours: number;
  watchHoursPercent: number;
  avgWatchSec: number;
}

export interface ShareData {
  platform: string;
  count: number;
  percent: number;
  color: number;
  isPrivate: boolean; // WhatsApp, clipboard = private diffusion
}

export interface NarrativeCharacter {
  id: string;
  name: string;
  description: string;
  dimension: string;
  associatedFamilies: string[];
  color: number;
  symbol: string; // emoji or symbol
  quote?: string;
}

export interface PlatformStats {
  youtube: {
    views: number;
    watchHours: number;
    impressions: number;
    ctr: number;
    subscribersNet: number;
    shares: number;
    whatsappShares: number;
    dailyAverage: number;
    peakDay: { date: string; views: number; multiplier: number };
  };
  spotify: {
    streams365: number;
    releases: number;
    catalogDate: string;
  };
  instagram: {
    followers: number;
    plays90d: number;
    followersChange90d: number;
    previousFollowers?: number;
  };
}

export interface WhatsAppPhenomenon {
  totalShares: number;
  whatsappPercent: number;
  clipboardPercent: number;
  otherPlatforms: ShareData[];
  quote: string;
  quotePt: string;
  quoteEs: string;
}

// ============================================
// CATÁLOGO DE TRACKS (50 principales de YouTube)
// ============================================

export const TRACKS: Track[] = [
  // Natália Falcao - Miss Trans Star Egypt International
  {
    id: 'natalia-falcao',
    title: 'Natália Falcao - Miss Trans Star Egypt International',
    family: 'Narrativa/Performance',
    durationSec: 224,
    views: 116,
    watchTimeHours: 1.3,
    impressions: 1705,
    ctr: 4.5,
    avgWatchSec: 40,
    completionRate: 18,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Performance narrativa'
  },
  // America Has A Problem
  {
    id: 'america-has-problem',
    title: 'America Has A Problem',
    family: 'Covers/Reinterpretaciones',
    durationSec: 206,
    views: 80,
    watchTimeHours: 0.9,
    impressions: 114,
    ctr: 6.1,
    avgWatchSec: 41,
    completionRate: 20,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Rio's Thick Gun (Saddle up, my Love) - 6:10
  {
    id: 'rios-thick-gun',
    title: 'Rio\'s Thick Gun (Saddle up, my Love)',
    family: 'Rio\'s Thick Gun',
    durationSec: 370,
    views: 65,
    watchTimeHours: 4.1,
    impressions: 274,
    ctr: 9.1,
    avgWatchSec: 227,
    completionRate: 61,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Deseo, tensión e intimidad — obra central'
  },
  // Saddle up my Love (Rio's Thick Gun) - 5:09
  {
    id: 'saddle-up-my-love',
    title: 'Saddle up my Love (Rio\'s Thick Gun)',
    family: 'Rio\'s Thick Gun',
    durationSec: 309,
    views: 63,
    watchTimeHours: 3.5,
    impressions: 767,
    ctr: 3.9,
    avgWatchSec: 200,
    completionRate: 65,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Cat L'home
  {
    id: 'cat-lhome',
    title: 'Cat L\'home',
    family: 'Cat L\'home',
    durationSec: 269,
    views: 40,
    watchTimeHours: 1.0,
    impressions: 85,
    ctr: 4.7,
    avgWatchSec: 90,
    completionRate: 33,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Humor, personajes e identidad catalana'
  },
  // Judas
  {
    id: 'judas',
    title: 'Judas',
    family: 'Judas',
    durationSec: 240,
    views: 39,
    watchTimeHours: 0.7,
    impressions: 102,
    ctr: 6.9,
    avgWatchSec: 65,
    completionRate: 27,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Traición, intimidad, relaciones y contradicciones'
  },
  // La Deuda
  {
    id: 'la-deuda',
    title: 'La Deuda',
    family: 'La Deuda',
    durationSec: 362,
    views: 34,
    watchTimeHours: 1.7,
    impressions: 242,
    ctr: 6.2,
    avgWatchSec: 180,
    completionRate: 50,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Conflicto emocional y dramaturgia'
  },
  // Mon Amour (Man in the Middle Remix)
  {
    id: 'mon-amour-remix',
    title: 'Mon Amour (Man in the Middle Remix)',
    family: 'Mon Amour',
    durationSec: 152,
    views: 30,
    watchTimeHours: 0.3,
    impressions: 212,
    ctr: 3.8,
    avgWatchSec: 36,
    completionRate: 24,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // La deuda (The live experience)
  {
    id: 'la-deuda-live',
    title: 'La deuda (The live experience)',
    family: 'La Deuda',
    durationSec: 368,
    views: 30,
    watchTimeHours: 1.8,
    impressions: 237,
    ctr: 0.8,
    avgWatchSec: 216,
    completionRate: 59,
    isRemix: false,
    isAcappella: false,
    isLive: true
  },
  // The Gate is Open (Cumbéa mi gente Latino)
  {
    id: 'gate-is-open',
    title: 'The Gate is Open (Cumbéa mi gente Latino)',
    family: 'Narrativa/Performance',
    durationSec: 284,
    views: 27,
    watchTimeHours: 0.7,
    impressions: 358,
    ctr: 2.2,
    avgWatchSec: 93,
    completionRate: 33,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Mon Amour
  {
    id: 'mon-amour',
    title: 'Mon Amour',
    family: 'Mon Amour',
    durationSec: 191,
    views: 27,
    watchTimeHours: 0.7,
    impressions: 181,
    ctr: 7.2,
    avgWatchSec: 93,
    completionRate: 49,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Lento
  {
    id: 'lento',
    title: 'Lento',
    family: 'Narrativa/Performance',
    durationSec: 177,
    views: 25,
    watchTimeHours: 0.3,
    impressions: 90,
    ctr: 5.6,
    avgWatchSec: 43,
    completionRate: 24,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Jesus é o Senhor (Chanel N°5)
  {
    id: 'jesus-senhor',
    title: 'Jesus é o Senhor (Chanel N°5)',
    family: 'Narrativa/Espiritual',
    durationSec: 361,
    views: 25,
    watchTimeHours: 0.6,
    impressions: 313,
    ctr: 1.6,
    avgWatchSec: 86,
    completionRate: 24,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Humblest of The Humble
  {
    id: 'humblest-humble',
    title: 'Humblest of The Humble (Some say you can still hear the mic dropping)',
    family: 'Narrativa/Performance',
    durationSec: 250,
    views: 24,
    watchTimeHours: 0.7,
    impressions: 214,
    ctr: 2.8,
    avgWatchSec: 105,
    completionRate: 42,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // La herida del botón (Part III)
  {
    id: 'herida-boton',
    title: 'La herida del botón (Part III)',
    family: 'Narrativa/Performance',
    durationSec: 247,
    views: 23,
    watchTimeHours: 0.3,
    impressions: 327,
    ctr: 0.3,
    avgWatchSec: 47,
    completionRate: 19,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Eterno (a Te consacro la mia voce)
  {
    id: 'eterno',
    title: 'Eterno (a Te consacro la mia voce)',
    family: 'Narrativa/Espiritual',
    durationSec: 273,
    views: 22,
    watchTimeHours: 0.2,
    impressions: 1219,
    ctr: 1.3,
    avgWatchSec: 33,
    completionRate: 12,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Let me lift your energy (Win like a woman)
  {
    id: 'lift-energy-win',
    title: 'Let me lift your energy (Win like a woman)',
    family: 'Let me lift your energy',
    durationSec: 233,
    views: 20,
    watchTimeHours: 0.3,
    impressions: 188,
    ctr: 9.0,
    avgWatchSec: 54,
    completionRate: 23,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Mon Amour (Remix 404 API Key not found)
  {
    id: 'mon-amour-404',
    title: 'Mon Amour (Remix 404 API Key not found)',
    family: 'Mon Amour',
    durationSec: 151,
    views: 20,
    watchTimeHours: 0.2,
    impressions: 502,
    ctr: 1.8,
    avgWatchSec: 36,
    completionRate: 24,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Baila Conmigo
  {
    id: 'baila-conmigo',
    title: 'Baila Conmigo',
    family: 'Narrativa/Performance',
    durationSec: 185,
    views: 18,
    watchTimeHours: 0.4,
    impressions: 116,
    ctr: 8.6,
    avgWatchSec: 80,
    completionRate: 43,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Therapist
  {
    id: 'therapist',
    title: 'Therapist',
    family: 'Narrativa/Performance',
    durationSec: 172,
    views: 18,
    watchTimeHours: 0.5,
    impressions: 87,
    ctr: 5.8,
    avgWatchSec: 100,
    completionRate: 58,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Judas (Faria Mil Vezes)
  {
    id: 'judas-faria',
    title: 'Judas (Faria Mil Vezes)',
    family: 'Judas',
    durationSec: 253,
    views: 18,
    watchTimeHours: 0.4,
    impressions: 82,
    ctr: 4.9,
    avgWatchSec: 80,
    completionRate: 32,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // JUDAS (Acapella)
  {
    id: 'judas-acapella',
    title: 'JUDAS (Acapella)',
    family: 'Judas',
    durationSec: 235,
    views: 17,
    watchTimeHours: 0.0,
    impressions: 165,
    ctr: 3.0,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: true,
    isLive: false
  },
  // Mama Bahia
  {
    id: 'mama-bahia',
    title: 'Mama Bahia',
    family: 'Narrativa/Performance',
    durationSec: 298,
    views: 17,
    watchTimeHours: 0.3,
    impressions: 68,
    ctr: 8.8,
    avgWatchSec: 63,
    completionRate: 21,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // O Homem Escarlate
  {
    id: 'homem-escarlate',
    title: 'O Homem Escarlate',
    family: 'O Homem Escarlate',
    durationSec: 349,
    views: 16,
    watchTimeHours: 0.4,
    impressions: 120,
    ctr: 1.7,
    avgWatchSec: 90,
    completionRate: 26,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Mitología, justicia, identidad y transformación'
  },
  // Sleep Talking
  {
    id: 'sleep-talking',
    title: 'Sleep Talking',
    family: 'Narrativa/Performance',
    durationSec: 225,
    views: 15,
    watchTimeHours: 0.3,
    impressions: 101,
    ctr: 5.0,
    avgWatchSec: 72,
    completionRate: 32,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Midnight Storyteller (Every brother has eaten it too)
  {
    id: 'midnight-storyteller-brother',
    title: 'Midnight Storyteller (Every brother has eaten it too)',
    family: 'Midnight Storyteller',
    durationSec: 360,
    views: 15,
    watchTimeHours: 0.7,
    impressions: 301,
    ctr: 2.7,
    avgWatchSec: 168,
    completionRate: 47,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // How Do You Sleep? — Sam Smith
  {
    id: 'how-do-you-sleep',
    title: 'How Do You Sleep? — Sam Smith',
    family: 'Covers/Reinterpretaciones',
    durationSec: 202,
    views: 14,
    watchTimeHours: 0.1,
    impressions: 118,
    ctr: 5.1,
    avgWatchSec: 26,
    completionRate: 13,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Heart Breaking
  {
    id: 'heart-breaking',
    title: 'Heart Breaking',
    family: 'Heart Breaking',
    durationSec: 165,
    views: 13,
    watchTimeHours: 0.4,
    impressions: 105,
    ctr: 6.7,
    avgWatchSec: 111,
    completionRate: 67,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Judas (Lost in Rio)
  {
    id: 'judas-lost-rio',
    title: 'Judas (Lost in Rio)',
    family: 'Judas',
    durationSec: 253,
    views: 13,
    watchTimeHours: 0.6,
    impressions: 62,
    ctr: 3.2,
    avgWatchSec: 166,
    completionRate: 66,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // A origem da lenda: Belentani, o Homem Escarlate
  {
    id: 'origem-lenda',
    title: 'A origem da lenda: Belentani, o Homem Escarlate',
    family: 'O Homem Escarlate',
    durationSec: 358,
    views: 13,
    watchTimeHours: 0.0,
    impressions: 452,
    ctr: 1.3,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Pega o Ladrão (Sheriff, sheriff, catch that man!)
  {
    id: 'pega-ladrao',
    title: 'Pega o Ladrão (Sheriff, sheriff, catch that man!)',
    family: 'Pega o Ladrão',
    durationSec: 343,
    views: 12,
    watchTimeHours: 1.1,
    impressions: 56,
    ctr: 8.9,
    avgWatchSec: 330,
    completionRate: 96,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Narrativa teatral completa'
  },
  // Anjo de Vermelho
  {
    id: 'anjo-vermelho',
    title: 'Anjo de Vermelho (Não confunda dramaturgia com testemunho)',
    family: 'O Homem Escarlate',
    durationSec: 371,
    views: 11,
    watchTimeHours: 0.0,
    impressions: 337,
    ctr: 1.2,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Enough
  {
    id: 'enough',
    title: 'Enough',
    family: 'Narrativa/Performance',
    durationSec: 205,
    views: 11,
    watchTimeHours: 0.3,
    impressions: 43,
    ctr: 9.3,
    avgWatchSec: 98,
    completionRate: 48,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Heart Breaking (Banana Remix)
  {
    id: 'heart-breaking-banana',
    title: 'Heart Breaking (Banana Remix)',
    family: 'Heart Breaking',
    durationSec: 198,
    views: 10,
    watchTimeHours: 0.1,
    impressions: 135,
    ctr: 5.2,
    avgWatchSec: 36,
    completionRate: 18,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Cassandra
  {
    id: 'cassandra',
    title: 'Cassandra',
    family: 'Narrativa/Performance',
    durationSec: 242,
    views: 10,
    watchTimeHours: 0.0,
    impressions: 47,
    ctr: 4.3,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Let me lift your energy (Stronga)
  {
    id: 'lift-energy-stronga',
    title: 'Let me lift your energy (Stronga)',
    family: 'Let me lift your energy',
    durationSec: 302,
    views: 9,
    watchTimeHours: 0.2,
    impressions: 57,
    ctr: 8.8,
    avgWatchSec: 80,
    completionRate: 26,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // I Wrote a Song
  {
    id: 'i-wrote-song',
    title: 'I Wrote a Song',
    family: 'Narrativa/Performance',
    durationSec: 163,
    views: 8,
    watchTimeHours: 0.2,
    impressions: 68,
    ctr: 4.4,
    avgWatchSec: 90,
    completionRate: 55,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Mon Amour (Acapella)
  {
    id: 'mon-amour-acapella',
    title: 'Mon Amour (Acapella)',
    family: 'Mon Amour',
    durationSec: 191,
    views: 8,
    watchTimeHours: 0.0,
    impressions: 41,
    ctr: 4.9,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: true,
    isLive: false
  },
  // Boig Per Tu - Sau (Cover)
  {
    id: 'boig-per-tu',
    title: 'Boig Per Tu - Sau (Cover)',
    family: 'Covers/Reinterpretaciones',
    durationSec: 203,
    views: 8,
    watchTimeHours: 0.2,
    impressions: 68,
    ctr: 4.4,
    avgWatchSec: 90,
    completionRate: 44,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Heart Breaking (Cherry Remix)
  {
    id: 'heart-breaking-cherry',
    title: 'Heart Breaking (Cherry Remix)',
    family: 'Heart Breaking',
    durationSec: 200,
    views: 8,
    watchTimeHours: 0.2,
    impressions: 267,
    ctr: 1.5,
    avgWatchSec: 90,
    completionRate: 45,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Midnight Storyteller
  {
    id: 'midnight-storyteller',
    title: 'Midnight Storyteller',
    family: 'Midnight Storyteller',
    durationSec: 360,
    views: 8,
    watchTimeHours: 0.8,
    impressions: 68,
    ctr: 1.5,
    avgWatchSec: 360,
    completionRate: 100,
    isRemix: false,
    isAcappella: false,
    isLive: false,
    description: 'Narración nocturna y experiencias sonoras'
  },
  // Feeling Good — Miss T Star Spain 2022
  {
    id: 'feeling-good',
    title: 'Feeling Good — Miss T Star Spain 2022',
    family: 'Covers/Reinterpretaciones',
    durationSec: 247,
    views: 8,
    watchTimeHours: 0.1,
    impressions: 99,
    ctr: 6.1,
    avgWatchSec: 45,
    completionRate: 18,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Los Más Puros
  {
    id: 'los-mas-puros',
    title: 'Los Más Puros',
    family: 'Narrativa/Performance',
    durationSec: 299,
    views: 8,
    watchTimeHours: 0.1,
    impressions: 141,
    ctr: 2.1,
    avgWatchSec: 45,
    completionRate: 15,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Worship you
  {
    id: 'worship-you',
    title: 'Worship you',
    family: 'Narrativa/Espiritual',
    durationSec: 177,
    views: 8,
    watchTimeHours: 0.2,
    impressions: 51,
    ctr: 3.9,
    avgWatchSec: 90,
    completionRate: 51,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Heart Breaking (Special Version Acapella)
  {
    id: 'heart-breaking-acapella',
    title: 'Heart Breaking (Special Version Acapella)',
    family: 'Heart Breaking',
    durationSec: 160,
    views: 7,
    watchTimeHours: 0.1,
    impressions: 171,
    ctr: 1.8,
    avgWatchSec: 51,
    completionRate: 32,
    isRemix: false,
    isAcappella: true,
    isLive: false
  },
  // Cat L'home (L'home no li passa res)
  {
    id: 'cat-lhome-res',
    title: 'Cat L\'home (L\'home no li passa res)',
    family: 'Cat L\'home',
    durationSec: 276,
    views: 7,
    watchTimeHours: 0.4,
    impressions: 10,
    ctr: 0.0,
    avgWatchSec: 206,
    completionRate: 75,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Desire
  {
    id: 'desire',
    title: 'Desire',
    family: 'Narrativa/Performance',
    durationSec: 177,
    views: 7,
    watchTimeHours: 0.3,
    impressions: 21,
    ctr: 9.5,
    avgWatchSec: 154,
    completionRate: 87,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Judas (Batidão do Jay-jay)
  {
    id: 'judas-batidao',
    title: 'Judas (Batidão do Jay-jay)',
    family: 'Judas',
    durationSec: 239,
    views: 7,
    watchTimeHours: 0.1,
    impressions: 166,
    ctr: 1.2,
    avgWatchSec: 51,
    completionRate: 21,
    isRemix: true,
    isAcappella: false,
    isLive: false
  },
  // Dance To This — Acoustic Cover
  {
    id: 'dance-to-this',
    title: 'Dance To This — Acoustic Cover',
    family: 'Covers/Reinterpretaciones',
    durationSec: 227,
    views: 7,
    watchTimeHours: 0.3,
    impressions: 68,
    ctr: 7.4,
    avgWatchSec: 154,
    completionRate: 68,
    isRemix: false,
    isAcappella: false,
    isLive: false
  },
  // Garoto de Programa (O que mexe no computador)
  {
    id: 'garoto-programa',
    title: 'Garoto de Programa (O que mexe no computador)',
    family: 'Narrativa/Performance',
    durationSec: 318,
    views: 6,
    watchTimeHours: 0.0,
    impressions: 130,
    ctr: 1.5,
    avgWatchSec: 0,
    completionRate: 0,
    isRemix: false,
    isAcappella: false,
    isLive: false
  }
];

// ============================================
// FAMILIAS ARTÍSTICAS (agrupación por relación artística)
// ============================================

export const ARTISTIC_FAMILIES: ArtisticFamily[] = [
  {
    id: 'rios-thick-gun',
    name: 'Rio\'s Thick Gun',
    description: 'Deseo, tensión e intimidad — la obra central del catálogo',
    color: 0xff2d55, // rojo pasión
    secondaryColor: 0xff6b8a,
    tracks: TRACKS.filter(t => t.family === 'Rio\'s Thick Gun'),
    totalViews: 128,
    totalWatchHours: 7.6,
    totalDurationSec: 679,
    avgCompletionRate: 63,
    narrativeUniverse: 'Rio\'s Thick Gun'
  },
  {
    id: 'judas',
    name: 'Judas',
    description: 'Traición, intimidad, relaciones y contradicciones — familia más versionada',
    color: 0xbc13fe, // magenta místico
    secondaryColor: 0xe056fd,
    tracks: TRACKS.filter(t => t.family === 'Judas'),
    totalViews: 94,
    totalWatchHours: 1.8,
    totalDurationSec: 1220,
    avgCompletionRate: 29,
    narrativeUniverse: 'The Judas Experience'
  },
  {
    id: 'mon-amour',
    name: 'Mon Amour',
    description: 'Amor, pérdida y remezclas experimentales',
    color: 0x00ff9f, // ciano vida
    secondaryColor: 0x4dffb8,
    tracks: TRACKS.filter(t => t.family === 'Mon Amour'),
    totalViews: 85,
    totalWatchHours: 1.2,
    totalDurationSec: 694,
    avgCompletionRate: 32,
    narrativeUniverse: 'The Judas Experience'
  },
  {
    id: 'la-deuda',
    name: 'La Deuda',
    description: 'Conflicto emocional y dramaturgia — alta retención',
    color: 0xffd700, // oro deuda
    secondaryColor: 0xffe066,
    tracks: TRACKS.filter(t => t.family === 'La Deuda'),
    totalViews: 64,
    totalWatchHours: 3.5,
    totalDurationSec: 730,
    avgCompletionRate: 54,
    narrativeUniverse: 'La Deuda'
  },
  {
    id: 'cat-lhome',
    name: 'Cat L\'home',
    description: 'Humor, personajes e identidad catalana',
    color: 0xff9f00, // naranja catalán
    secondaryColor: 0xffb84d,
    tracks: TRACKS.filter(t => t.family === 'Cat L\'home'),
    totalViews: 47,
    totalWatchHours: 1.4,
    totalDurationSec: 545,
    avgCompletionRate: 54,
    narrativeUniverse: 'Cat L\'home'
  },
  {
    id: 'heart-breaking',
    name: 'Heart Breaking',
    description: 'Desamor en múltiples versiones',
    color: 0xff4500, // rojo anaranjado
    secondaryColor: 0xff704d,
    tracks: TRACKS.filter(t => t.family === 'Heart Breaking'),
    totalViews: 38,
    totalWatchHours: 0.8,
    totalDurationSec: 723,
    avgCompletionRate: 41,
    narrativeUniverse: 'La Deuda'
  },
  {
    id: 'lift-energy',
    name: 'Let me lift your energy',
    description: 'Empoderamiento y transformación',
    color: 0x00ffff, // ciano brillante
    secondaryColor: 0x4dffff,
    tracks: TRACKS.filter(t => t.family === 'Let me lift your energy'),
    totalViews: 29,
    totalWatchHours: 0.5,
    totalDurationSec: 535,
    avgCompletionRate: 25,
    narrativeUniverse: 'Midnight Storyteller'
  },
  {
    id: 'midnight-storyteller',
    name: 'Midnight Storyteller',
    description: 'Narración nocturna y experiencias sonoras — 100% completion',
    color: 0x1e40af, // azul medianoche
    secondaryColor: 0x3b82f6,
    tracks: TRACKS.filter(t => t.family === 'Midnight Storyteller'),
    totalViews: 23,
    totalWatchHours: 1.5,
    totalDurationSec: 720,
    avgCompletionRate: 74,
    narrativeUniverse: 'Midnight Storyteller'
  },
  {
    id: 'pega-ladrao',
    name: 'Pega o Ladrão',
    description: 'Narrativa teatral completa — 96% completion',
    color: 0x8b0000, // rojo oscuro teatral
    secondaryColor: 0xb22222,
    tracks: TRACKS.filter(t => t.family === 'Pega o Ladrão'),
    totalViews: 12,
    totalWatchHours: 1.1,
    totalDurationSec: 343,
    avgCompletionRate: 96,
    narrativeUniverse: 'A Caça às Bruxas do Leste'
  },
  {
    id: 'homem-escarlate',
    name: 'O Homem Escarlate',
    description: 'Mitología, justicia, identidad y transformación',
    color: 0xdc143c, // carmesí
    secondaryColor: 0xff4444,
    tracks: TRACKS.filter(t => t.family === 'O Homem Escarlate'),
    totalViews: 40,
    totalWatchHours: 0.4,
    totalDurationSec: 1078,
    avgCompletionRate: 13,
    narrativeUniverse: 'O Homem Escarlate'
  },
  {
    id: 'narrativa-performance',
    name: 'Narrativa / Performance',
    description: 'Obras teatrales, spoken word, performances híbridas',
    color: 0x800080, // púrpura narrativo
    secondaryColor: 0xba55d3,
    tracks: TRACKS.filter(t => t.family === 'Narrativa/Performance'),
    totalViews: 261,
    totalWatchHours: 4.2,
    totalDurationSec: 3407,
    avgCompletionRate: 28,
    narrativeUniverse: 'A Caça às Bruxas do Leste'
  },
  {
    id: 'covers',
    name: 'Covers / Reinterpretaciones',
    description: 'Versiones de otros artistas',
    color: 0x4682b4, // acero azulado
    secondaryColor: 0x5a9bd8,
    tracks: TRACKS.filter(t => t.family === 'Covers/Reinterpretaciones'),
    totalViews: 117,
    totalWatchHours: 1.5,
    totalDurationSec: 1085,
    avgCompletionRate: 35,
    narrativeUniverse: 'N/A'
  },
  {
    id: 'narrativa-espiritual',
    name: 'Narrativa / Espiritual',
    description: 'Obras con dimensión espiritual/religiosa',
    color: 0xffd700, // dorado
    secondaryColor: 0xffeb3b,
    tracks: TRACKS.filter(t => t.family === 'Narrativa/Espiritual'),
    totalViews: 55,
    totalWatchHours: 0.9,
    totalDurationSec: 981,
    avgCompletionRate: 24,
    narrativeUniverse: 'A Capela de Pedro'
  }
];

// ============================================
// GEOGRAFÍA
// ============================================

export const GEOGRAPHY: GeographyData[] = [
  {
    country: 'España',
    code: 'ES',
    views: 264,
    watchHours: 12.7,
    avgWatchSec: 173,
    color: 0xffcc00,
    cities: [
      {
        name: 'L\'Hospitalet de Llobregat',
        views: 173,
        watchHours: 10.3,
        avgWatchSec: 243,
        lat: 41.3662,
        lng: 2.1164
      }
    ]
  },
  {
    country: 'Kuwait',
    code: 'KW',
    views: 37,
    watchHours: 2.7,
    avgWatchSec: 263,
    color: 0x009639,
    cities: [
      {
        name: 'Jabriya',
        views: 31,
        watchHours: 2.3,
        avgWatchSec: 289,
        lat: 29.2833,
        lng: 48.0333
      }
    ]
  },
  {
    country: 'Brasil',
    code: 'BR',
    views: 13,
    watchHours: 0.1,
    avgWatchSec: 28,
    color: 0x009c3b,
    cities: []
  }
];

// 853 views sin desglose geográfico identificado
export const UNIDENTIFIED_GEOGRAPHY_VIEWS = 853;

// ============================================
// DEMOGRAFÍA
// ============================================

export const DEMOGRAPHICS: DemographicData[] = [
  {
    gender: 'male',
    viewsPercent: 88,
    watchTimePercent: 94.5,
    avgWatchSec: 186
  },
  {
    gender: 'female',
    viewsPercent: 12,
    watchTimePercent: 5.6,
    avgWatchSec: 89
  }
];

// ============================================
// FUENTES DE TRÁFICO
// ============================================

export const TRAFFIC_SOURCES: TrafficSource[] = [
  {
    id: 'suggested',
    name: 'Vídeos sugeridos',
    views: 318,
    viewsPercent: 27.3,
    watchHours: 9.8,
    watchHoursPercent: 33.0,
    avgWatchSec: 111,
    color: 0x00ff9f,
    icon: '🎯'
  },
  {
    id: 'search',
    name: 'Búsqueda de YouTube',
    views: 215,
    viewsPercent: 18.4,
    watchHours: 2.0,
    watchHoursPercent: 6.7,
    avgWatchSec: 33,
    color: 0xbc13fe,
    icon: '🔍'
  },
  {
    id: 'playlists',
    name: 'Listas de reproducción',
    views: 157,
    viewsPercent: 13.4,
    watchHours: 5.1,
    watchHoursPercent: 17.0,
    avgWatchSec: 117,
    color: 0xffd700,
    icon: '📋'
  },
  {
    id: 'browse',
    name: 'Funciones de exploración',
    views: 127,
    viewsPercent: 10.9,
    watchHours: 2.4,
    watchHoursPercent: 8.1,
    avgWatchSec: 68,
    color: 0xff6b8a,
    icon: '🧭'
  },
  {
    id: 'direct',
    name: 'Directa o desconocida',
    views: 126,
    viewsPercent: 10.8,
    watchHours: 3.6,
    watchHoursPercent: 12.1,
    avgWatchSec: 103,
    color: 0x808080,
    icon: '🔗'
  },
  {
    id: 'channel',
    name: 'Páginas de canal',
    views: 99,
    viewsPercent: 8.5,
    watchHours: 2.8,
    watchHoursPercent: 9.5,
    avgWatchSec: 102,
    color: 0xff9f00,
    icon: '📺'
  },
  {
    id: 'external',
    name: 'Fuentes externas',
    views: 71,
    viewsPercent: 6.1,
    watchHours: 1.6,
    watchHoursPercent: 5.5,
    avgWatchSec: 81,
    color: 0x00ffff,
    icon: '🌐'
  },
  {
    id: 'other',
    name: 'Otras funciones de YouTube',
    views: 54,
    viewsPercent: 4.6,
    watchHours: 2.4,
    watchHoursPercent: 8.1,
    avgWatchSec: 160,
    color: 0xff4500,
    icon: '⚙️'
  }
];

// ============================================
// SUSCRIPCIONES
// ============================================

export const SUBSCRIPTION_SOURCES: SubscriptionSource[] = [
  { source: 'Página de visualización', subscribed: 6, unsubscribed: 0, net: 6 },
  { source: 'Tu canal de YouTube', subscribed: 4, unsubscribed: 1, net: 3 },
  { source: 'Búsqueda de YouTube', subscribed: 1, unsubscribed: 0, net: 1 },
  { source: 'Otros', subscribed: 0, unsubscribed: 1, net: -1 },
  { source: 'Lista de suscripciones', subscribed: 0, unsubscribed: 1, net: -1 },
  { source: 'Cuentas cerradas', subscribed: 0, unsubscribed: 4, net: -4 }
];

// ============================================
// IDIOMAS
// ============================================

export const LANGUAGES: LanguageData[] = [
  {
    language: 'Idioma original (multilingüe: PT/ES/EN/CA/IT)',
    views: 808,
    viewsPercent: 69.2,
    watchHours: 25.5,
    watchHoursPercent: 85.5,
    avgWatchSec: 113
  }
];

// ============================================
// COMPARTIR (WhatsApp phenomenon)
// ============================================

export const SHARE_DATA: ShareData[] = [
  { platform: 'WhatsApp', count: 35, percent: 54.7, color: 0x25d366, isPrivate: true },
  { platform: 'Copiar al portapapeles', count: 13, percent: 20.3, color: 0x333333, isPrivate: true },
  { platform: 'Otra categoría', count: 10, percent: 15.6, color: 0x808080, isPrivate: false },
  { platform: 'Facebook', count: 5, percent: 7.8, color: 0x1877f2, isPrivate: false },
  { platform: 'Gmail', count: 1, percent: 1.6, color: 0xea4335, isPrivate: false }
];

export const WHATSAPP_PHENOMENON: WhatsAppPhenomenon = {
  totalShares: 64,
  whatsappPercent: 54.7,
  clipboardPercent: 20.3,
  otherPlatforms: SHARE_DATA.filter(s => !s.isPrivate),
  quote: 'If WhatsApp voice notes counted as streams, Beyoncé would be crying with envy.',
  quotePt: 'Se áudio de WhatsApp contasse como streaming, Beyoncé estaria chorando de inveja.',
  quoteEs: 'Si los audios de WhatsApp contaran como streams, Beyoncé estaría llorando de envidia.'
};

// ============================================
// UNIVERSO NARRATIVO (PERSONAJES)
// ============================================

export const NARRATIVE_CHARACTERS: NarrativeCharacter[] = [
  {
    id: 'judas-experience',
    name: 'The Judas Experience',
    description: 'Traición, intimidad, relaciones y contradicciones',
    dimension: 'El intérprete de Judas — "Até Judas precisou de um intérprete"',
    associatedFamilies: ['Judas', 'Mon Amour'],
    color: 0xbc13fe,
    symbol: '💋',
    quote: 'Todos já fomos Judas.'
  },
  {
    id: 'homem-escarlate',
    name: 'O Homem Escarlate',
    description: 'Mitología, justicia, identidad y transformación',
    dimension: 'El que viste rojo — "O personagem veste vermelho. A consciência pertence ao artista."',
    associatedFamilies: ['O Homem Escarlate'],
    color: 0xdc143c,
    symbol: '🩸',
    quote: 'A justiça não é cega. Ela usa vermelho.'
  },
  {
    id: 'caca-bruxas',
    name: 'A Caça às Bruxas do Leste',
    description: 'Narrativa medieval y ficción simbólica',
    dimension: 'La caza como metáfora del juicio social',
    associatedFamilies: ['Narrativa/Performance', 'Pega o Ladrão'],
    color: 0x800080,
    symbol: '🕯️',
    quote: 'No leste, todos são bruxas até que se provem santos.'
  },
  {
    id: 'capela-pedro',
    name: 'A Capela de Pedro',
    description: 'Espiritualidad, música y reflexión',
    dimension: 'El espacio sagrado dentro del ruido digital',
    associatedFamilies: ['Narrativa/Espiritual'],
    color: 0xffd700,
    symbol: '⛪',
    quote: 'Uma obra artística não é uma declaração de fé.'
  },
  {
    id: 'cat-lhome',
    name: 'Cat L\'home',
    description: 'Humor, personajes e identidad catalana',
    dimension: 'El personaje que no le pasa nada — "L\'home no li passa res"',
    associatedFamilies: ['Cat L\'home'],
    color: 0xff9f00,
    symbol: '😼',
    quote: 'L\'home no li passa res. Només canta.'
  },
  {
    id: 'lucky',
    name: 'Lucky',
    description: 'Personaje artístico — la suerte como performance',
    dimension: 'La fortuna como decisión estética',
    associatedFamilies: [],
    color: 0x00ff9f,
    symbol: '🍀',
    quote: 'La suerte no se busca. Se interpreta.'
  },
  {
    id: 'diamond-walker',
    name: 'Diamond Walker',
    description: 'Personaje artístico — caminar sobre diamantes rotos',
    dimension: 'La belleza en la fragilidad',
    associatedFamilies: [],
    color: 0xb9f2ff,
    symbol: '💎',
    quote: 'Cada paso es un corte. Cada corte, luz.'
  },
  {
    id: 'belenjuito',
    name: 'Belenjuito',
    description: 'Identidad y universo creativo independiente propuesto',
    dimension: 'El alter-ego que contiene todos los otros',
    associatedFamilies: [],
    color: 0xff6b8a,
    symbol: '🌟',
    quote: 'Belenjuito soy yo cuando nadie mira. Y cuando todos miran.'
  },
  {
    id: 'midnight-storyteller',
    name: 'Midnight Storyteller',
    description: 'Narración nocturna y experiencias sonoras',
    dimension: 'El contador de historias a medianoche — "Every brother has eaten it too"',
    associatedFamilies: ['Midnight Storyteller', 'Let me lift your energy'],
    color: 0x1e40af,
    symbol: '🌙',
    quote: 'A noite não esconde. Revela.'
  },
  {
    id: 'rios-thick-gun-char',
    name: 'Rio\'s Thick Gun',
    description: 'Deseo, tensión e intimidad',
    dimension: 'El arma gruesa de Río — metáfora del deseo que apunta y acaricia',
    associatedFamilies: ['Rio\'s Thick Gun'],
    color: 0xff2d55,
    symbol: '🔫',
    quote: 'Saddle up, my Love. El deseo no pide permiso.'
  },
  {
    id: 'la-deuda-char',
    name: 'La Deuda',
    description: 'Conflicto emocional y dramaturgia',
    dimension: 'La deuda que no se paga con dinero — se paga con tiempo de escucha',
    associatedFamilies: ['La Deuda', 'Heart Breaking'],
    color: 0xffd700,
    symbol: '⚖️',
    quote: 'Lo que se debe no se olvida. Se escucha.'
  }
];

// ============================================
// STATS CONSOLIDADAS DE PLATAFORMAS
// ============================================

export const PLATFORM_STATS: PlatformStats = {
  youtube: {
    views: 1167,
    watchHours: 29.8,
    impressions: 12879,
    ctr: 3.2,
    subscribersNet: 4,
    shares: 64,
    whatsappShares: 35,
    dailyAverage: 3.2,
    peakDay: { date: '2026-10-24', views: 63, multiplier: 19.7 }
  },
  spotify: {
    streams365: 7773,
    releases: 51,
    catalogDate: '2026-11-14'
  },
  instagram: {
    followers: 8661,
    plays90d: 74016,
    followersChange90d: -77,
    previousFollowers: 370 // registro anterior diferente
  }
};

// ============================================
// ESTADÍSTICAS DERIVADAS PARA VISUALIZACIÓN
// ============================================

export const VISUALIZATION_STATS = {
  // Concentración de tiempo de escucha
  topFamiliesByWatchTime: [
    { familyId: 'rios-thick-gun', hours: 7.6, percent: 25.5 },
    { familyId: 'la-deuda', hours: 3.5, percent: 11.7 },
    { familyId: 'judas', hours: 1.8, percent: 6.0 },
    { familyId: 'midnight-storyteller', hours: 1.5, percent: 5.0 },
    { familyId: 'cat-lhome', hours: 1.4, percent: 4.7 },
    { familyId: 'mon-amour', hours: 1.2, percent: 4.0 },
    { familyId: 'pega-ladrao', hours: 1.1, percent: 3.7 }
  ],
  // Fuentes de tráfico que generan más tiempo
  topTrafficByWatchTime: [
    { sourceId: 'suggested', hours: 9.8, percent: 33.0 },
    { sourceId: 'playlists', hours: 5.1, percent: 17.0 },
    { sourceId: 'direct', hours: 3.6, percent: 12.1 },
    { sourceId: 'channel', hours: 2.8, percent: 9.5 },
    { sourceId: 'other', hours: 2.4, percent: 8.1 },
    { sourceId: 'browse', hours: 2.4, percent: 8.1 },
    { sourceId: 'search', hours: 2.0, percent: 6.7 },
    { sourceId: 'external', hours: 1.6, percent: 5.5 }
  ],
  // Distribución de suscriptores
  subscriptionNet: 4,
  subscriptionGross: 11,
  subscriptionChurn: 7,
  // WhatsApp como materia oscura
  whatsappDarkMatter: {
    totalPrivateShares: 48, // WhatsApp + clipboard
    percentOfTotalShares: 75,
    estimatedPrivateListeners: 'unknown',
    quote: WHATSAPP_PHENOMENON.quote
  },
  // Duración promedio por familia (ponderada por vistas)
  avgDurationByFamily: ARTISTIC_FAMILIES.map(f => ({
    familyId: f.id,
    name: f.name,
    avgDurationSec: f.tracks.length > 0
      ? f.tracks.reduce((sum, t) => sum + t.durationSec, 0) / f.tracks.length
      : 0,
    weightedAvgCompletion: f.avgCompletionRate
  }))
};

// ============================================
// CONFIGURACIÓN VISUAL GALÁCTICA
// ============================================

export const GALACTIC_CONFIG = {
  // Agujero negro central (identidad BELENTANI)
  blackHole: {
    mass: 1.0,
    radius: 0.15,
    accretionDisk: {
      innerRadius: 0.2,
      outerRadius: 0.5,
      temperature: 432, // Hz - frecuencia fundamental
      colorInner: 0xff2d55,
      colorOuter: 0xbc13fe
    },
    eventHorizon: {
      radius: 0.12,
      distortionStrength: 0.3
    }
  },
  // Brazos espirales (familias artísticas)
  spiralArms: {
    count: ARTISTIC_FAMILIES.length,
    baseRadius: 2.0,
    maxRadius: 8.0,
    rotationSpeed: 0.02,
    armWidth: 0.8,
    starDensity: 120 // estrellas por brazo
  },
  // Nebulosas (geografía/demografía)
  nebulae: {
    count: GEOGRAPHY.length + 1, // países + demografía
    baseSize: 1.5,
    maxSize: 4.0,
    pulsationSpeed: 0.05,
    volumetric: true
  },
  // Materia oscura (WhatsApp)
  darkMatter: {
    filamentCount: 48, // shares privados
    connectionStrength: 0.3,
    gravitationalLensing: 0.15,
    color: 0x25d366,
    pulseFrequency: 432 // Hz
  },
  // Constelaciones (personajes narrativos)
  constellations: {
    count: NARRATIVE_CHARACTERS.length,
    connectionDistance: 3.0,
    glowIntensity: 0.8
  },
  // Flujos de partículas (tráfico)
  particleFlows: {
    particlesPerSource: 200,
    flowSpeed: 0.5,
    lifetime: 10.0
  },
  // Anillos orbitales (demografía)
  orbitalRings: {
    male: { radius: 5.5, thickness: 0.3, opacity: 0.4, color: 0x00ff9f },
    female: { radius: 5.9, thickness: 0.2, opacity: 0.3, color: 0xbc13fe }
  },
  // Paleta de colores maestra
  colorPalette: {
    background: 0x030305,
    primary: 0x00ff9f,
    secondary: 0xbc13fe,
    accent: 0xffd700,
    warning: 0xff4500,
    darkMatter: 0x25d366,
    nebula: 0x1e40af,
    star: 0xffffff,
    rimLight: 0xff6b8a
  },
  // Post-processing
  postProcessing: {
    bloom: { strength: 1.2, radius: 0.8, threshold: 0.3 },
    chromaticAberration: { offset: 0.003 },
    vignette: { offset: 0.6, darkness: 0.4 },
    filmGrain: { strength: 0.15 },
    toneMapping: 'ACESFilmic',
    exposure: 1.1
  },
  // Cámara
  camera: {
    fov: 60,
    near: 0.01,
    far: 200,
    initialPosition: { x: 0, y: 0, z: 15 },
    modes: ['orbital', 'first-person', 'cinematic'] as const
  },
  // Audio reactivo
  audio: {
    baseFrequency: 432,
    harmonics: [216, 432, 648, 864],
    analyzerSize: 1024,
    smoothing: 0.8
  },
  // Performance (UHD 620)
  performance: {
    maxStars: 5000,
    maxParticles: 10000,
    lodDistances: [5, 15, 40],
    frustumCulling: true,
    instancedRendering: true,
    targetFPS: 30 // UHD 620 eco
  }
};

// ============================================
// HELPERS
// ============================================

export function getTrackById(id: string): Track | undefined {
  return TRACKS.find(t => t.id === id);
}

export function getFamilyById(id: string): ArtisticFamily | undefined {
  return ARTISTIC_FAMILIES.find(f => f.id === id);
}

export function getCharacterById(id: string): NarrativeCharacter | undefined {
  return NARRATIVE_CHARACTERS.find(c => c.id === id);
}

export function getTracksByFamily(familyId: string): Track[] {
  return TRACKS.filter(t => t.family === familyId);
}

export function getTotalViews(): number {
  return TRACKS.reduce((sum, t) => sum + t.views, 0);
}

export function getTotalWatchHours(): number {
  return TRACKS.reduce((sum, t) => sum + t.watchTimeHours, 0);
}

export function getFamilyWatchTimePercent(familyId: string): number {
  const total = getTotalWatchHours();
  const family = getFamilyById(familyId);
  return family ? (family.totalWatchHours / total) * 100 : 0;
}

export function normalizeToRange(value: number, min: number, max: number, outMin: number, outMax: number): number {
  return outMin + ((value - min) / (max - min)) * (outMax - outMin);
}

export function hexToThreeColor(hex: number): THREE.Color {
  return new THREE.Color(hex);
}

// Import THREE only for type
import * as THREE from 'three';