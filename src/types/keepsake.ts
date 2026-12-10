export type AppMode = 'keepsake' | 'studio';

export type KeepsakeScene =
  | 'opening'
  | 'hub'
  | 'flowers'
  | 'letter'
  | 'music'
  | 'scrapbook'
  | 'admin';

export type BannerTheme = 'slate' | 'indigo' | 'warm';

export type OverlayPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'hidden';

export interface OverlayPhotoConfig {
  src: string;
  pos: OverlayPosition;
}

export interface EventScheduleItem {
  title: string;
  time: string;
  venue: string;
}

export interface GalleryPhotoItem {
  src: string;
  caption: string;
}

export interface SongPreset {
  id: string;
  label: string;
  duration: string;
  freq: number;
}

export interface KeepsakeAppState {
  // Keepsake & Banner Identity
  displayName: string;
  keepsakeBrandLabel: string;
  bannerSubtitle: string;
  profileAvatar: string;
  bannerTheme: BannerTheme;

  // Love Letter & Keepsake Bengali Copy
  letterSalutation: string;
  letterBody: string;
  keepsakeSongTitle: string;

  // Audio Settings
  selectedSongId: string;
  customAudioName: string | null;
  customAudioDataUrl: string | null;
  visitorMusicWidgetEnabled: boolean;
  softAutoFadeAudio: boolean;

  // Hero Portrait & Secondary Overlays
  heroBg: string;
  overlays: {
    1: OverlayPhotoConfig;
    2: OverlayPhotoConfig;
  };

  // Global Website CMS
  heroSubtitle: string;
  heroDate: string;
  storyImg: string;
  storyHeading: string;
  storyBody: string;
  schedule: [EventScheduleItem, EventScheduleItem, EventScheduleItem];
  gallery: [
    GalleryPhotoItem,
    GalleryPhotoItem,
    GalleryPhotoItem,
    GalleryPhotoItem,
    GalleryPhotoItem,
    GalleryPhotoItem,
  ];
  rsvpDeadline: string;
  rsvpSubtitle: string;

  // Dual Aesthetic Background Photos
  backgroundPhotoLeft: string;
  backgroundPhotoRight: string;
}

export const STITCH_IMAGES = {
  couplePhotoAlu:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_7.57.51_PM__1__e871ab40.jpeg',
  couplePhotoAhad:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_7.57.51_PM_dc0a1e57.jpeg',
  aluStrip:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_8.13.40_PM_b80d9368.jpeg',
  aluBurgundyPortrait:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_8.13.41_PM__1__5b92d3b4.jpeg',
  aluLilyPortrait:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_8.13.41_PM_cdf7f7c8.jpeg',
  aluLilyPortraitAlt:
    '/assets/aistudio/WhatsApp_Image_2026-12-10_at_8.13.42_PM_cdf7f7c8.jpeg',
  weddingHeroFlorals:
    'https://lh3.googleusercontent.com/aida/ALJJyrDG_yXw9XZQgI6r92YNpDPd7JKzopvlCbymGch9viWLNGiISAlsnTWedceqoOnaF5FbybcT7e2tOA5O60cvzErjJ-b0jub1TpCwdZsF0St-M88gtIgJl670qgvbwip3DTX7Zj5d_5yynJph254QayP-lQBF11UGyQhXxCJMYKPyBiFkzNaemNWtuN7gmNlS8aG10903DK7r_gFN570plB0cPcDprp41my2xybFkEJlvdWoqMcrL07Gle6fpZxk',
  romanticPolaroid1:
    'https://lh3.googleusercontent.com/aida/ALJJyrBLz7eLWieahrdEkRBHDTluQulTvdCxthGcH-X-BePesJtuoKUuyvSWHnuZ9P6E5zoNHEDf6EEKGRAsdfLgxOlgZhznp8X6_E8NVRQXFum5PR3M3FxNqA-L4vv9zcY8s04_jzALBnuLQadLxpmSyGIBBbLR8jMpBGej1x0RLxEr9zTzkL6p2Js8TdlI_gUZVlqAviJjBhfODf23isb7XLldv3Ojnr0Rtx-g9sG40qSHwGEV1SbLW3cIkJy9j-4',
  romanticPolaroid2:
    'https://lh3.googleusercontent.com/aida/ALJJyrBNL79-vIWg9NtgMD1lpsMJgb70oQJ7PDhyWpaCuStuZrKRBS1kp4J266DRwjcu8SFdvm5d5zHUBv67Ftu2ZdQv2JVUXL_U9d6x9cFAfjcdDtI1-K20Nz2mpCm9DpDgi7QjOKL_KA0k3YJjsb9u-hi0GSsXZgM25BoePeDvHjU9OBpsV4PdnkYwmTnW1ey3k-03uGAqaaXJFnAWNJk4f28kayVP8z5BXHTQn2Ye7xa7V3ICOTRX85KVHH2nDk4',
  roseBouquet:
    'https://lh3.googleusercontent.com/aida/ALJJyrD4whct68x2MIyCcywNvzNJ0ry62VlXTdVG5uXWGukR952Zw02k5xhnrJgZWlasTZ_7loCNhaY2A79RlXwTrhToNhkwc9qmC1XKM9uD35CmaFhXhyIm8mLJ7CVa-tW5P16mXsV_Ia-vNJrJ1C7D4PsRL2xjhjOBmndcjHrdScTShJ-Kawl6w5Tjh9pAp3Dib6HOgrYsgeG3VBAucfyj-fQdTNIGCyyT6RvhK8Y0v1653tRclYU',
  crimsonLily:
    'https://lh3.googleusercontent.com/aida/ALJJyrAjN_Yy7D5gH3hpr-szNkjtJ2K2_ZJWwruQvCSribeDMC_j5wo2HP4dUyyAwrP1xlogU6tBg5927I29bkYfWHNep_2CRAY1hmUXA2wFPSMUpO-_fa-K38qWGBW8jtPcCKtBgN4C8PIvQkQQA17WIunl3qRu9CmfNuvomuc96q5B5tI1yGPDbQonJHcZxVfpArn0A5cRoJvnJjz1ibBU1CVZByfgs1sW3LRpaXucM4-1-3ZQ3s0',
  vintageCamera:
    'https://lh3.googleusercontent.com/aida/ALJJyrAGFjzenLgfXVoQ4RXpOZ6PeDi0Y_LxYa03tPuETSmDU_LxZEa2_va-W3BpJAO_0srG9BJe4yklOYv7kc_WX7kyXzklsMYvMQJwapS_dF8GsWtq-jRSnEfk96E1F7RmAC2VSN8OYIO83sEDvd5BH39Es1jCzxNbvOVfBBoKjOrKkLIfqEofdcokNWtzfuPjlttuIb8071HU7BRB3tnjCF3LyQehZ0DvxVRPG33Qzxmz6dA3uCI9234',
  weddingCoupleStory:
    'https://lh3.googleusercontent.com/aida/ALJJyrDpd5JysGxsKgs7SrFxWrnUvrhA6ViCRR8uw7Yf4TxEdKdn0AqTtP6ppatjGet_EqFzRuMqjuzfe340baLzUn4Y0G2nJJSvNApwQTtktJJ1BMb8ywi7A8HM6zYdPwQW-JJmcv-aUKysVasxQaXB9Of5fcKp93F5gC89X0ySghspC-iNJdlhi5eSf9ANPTmlJh05vrygdr6rJXLuD8Tqw_pufyWUvKP3sUMaiwcbRCs1Ox3cgMkMl_ZKMJ9GtyGK',
  weddingVenueCeremony:
    'https://lh3.googleusercontent.com/aida/ALJJyrCezjsImYyuw0Cg7xOj_Gl4vGlypDxkUYyVxfq6FbAUEVimvMQ5a1Wbma1Ov-nvE7PTiJ0oLAhTeVZmqdSgZZ2OPD34M6hueJQQzQxqGWOAoARAWsxzmvryYsiq7tlT911M8t2Ues2GsDdp3hjNDfbZQdu3qgNF2S1t2cuqJFwFe-9bwk6rJTJlcBXUXwrS_4kJ6wFikRpnlm_39pHSglosWJHAAYD1TB7f66i5GCthCe6Rmb66vg0n_OcdNMD_jME',
  weddingTableDetail:
    'https://lh3.googleusercontent.com/aida/ALJJyrDcG0Wu7uo5kB-jGY6pLoH4DfeimMgPhQ-hSeHv4jrEXXGJQUiJUaLeqJ3-QSHndFNDW0JB88tsqMoqLi3OS7yD21oH0Bpst0y08JiQUz5Ld9e6osdeoA3padaM5kM8vhqBeW634i1S9J9lfUl9aQCbHDvl_AawtHuTbkytfVSkI44TgDy2MW-aFt3N8hholSJsR2_9c9cAbOFbIsdqYBv0CX-j4oQLKCWO-A9HyVXvOexmkcHbsQqIhSMSqMmB',
} as const;

export const SONG_PRESETS: SongPreset[] = [
  {
    id: 'golden-hour',
    label: 'Golden Hour — Ambient Piano',
    duration: '03:24',
    freq: 392,
  },
  {
    id: 'rainy-afternoon',
    label: 'Rainy Afternoon — Lo-Fi Acoustic',
    duration: '02:58',
    freq: 440,
  },
  {
    id: 'starlight-waltz',
    label: 'Starlight Waltz — Soft Strings',
    duration: '04:10',
    freq: 523,
  },
];

export const DEFAULT_APP_STATE: KeepsakeAppState = {
  displayName: 'Ahad & Alu',
  keepsakeBrandLabel: 'Ahad & Alu • ভালোবাসার স্মৃতি',
  bannerSubtitle: 'Sharing our favorite moments, music & memories.',
  profileAvatar: STITCH_IMAGES.romanticPolaroid1,
  bannerTheme: 'slate',

  letterSalutation: 'প্রিয়, আমার ভালোবাসা',
  letterBody:
    'তুমি যা কিছু করো তার সবকিছুর জন্য আমি সত্যিই কৃতজ্ঞ—যেভাবে তুমি খেয়াল রাখো, পাশে থাকো, আর কঠিন সময়েও হাত ছাড়ো না। নিজের মতো করে এত ধৈর্য আর ভালোবাসা দেওয়ার জন্য ধন্যবাদ। তোমাকে হৃদয়ে পেয়ে প্রতিটি দিন আরও উষ্ণ লাগে, আর আশা করি এভাবেই পাশাপাশি থেকে আমরা নতুন নতুন স্মৃতি গড়ে যাব।',
  keepsakeSongTitle: 'আমাদের প্রিয় সুর',

  selectedSongId: 'golden-hour',
  customAudioName: null,
  customAudioDataUrl: null,
  visitorMusicWidgetEnabled: true,
  softAutoFadeAudio: true,

  heroBg: STITCH_IMAGES.weddingHeroFlorals,
  overlays: {
    1: { src: STITCH_IMAGES.romanticPolaroid1, pos: 'top-left' },
    2: { src: STITCH_IMAGES.romanticPolaroid2, pos: 'bottom-right' },
  },

  heroSubtitle: 'Joyfully invite you to celebrate their wedding weekend',
  heroDate: 'December 18 – 20, 2026 • Dhaka, Bangladesh',
  storyImg: STITCH_IMAGES.weddingCoupleStory,
  storyHeading: 'From a rainy afternoon coffee to forever',
  storyBody:
    'What began as a chance conversation over warm cardamom tea and shared books in Dhanmondi quickly grew into our favorite daily ritual. Over four years of late-night drives, family dinners, and quiet Sunday mornings, we found our truest home in each other.',
  schedule: [
    {
      title: 'Holud & Mehendi',
      time: 'Friday, Dec 18 • 6:30 PM',
      venue: 'Rose Garden Lawn, Gulshan',
    },
    {
      title: 'Nikah & Ceremony',
      time: 'Saturday, Dec 19 • 4:30 PM',
      venue: 'The Conservatory Terrace, Baridhara',
    },
    {
      title: 'Grand Walima',
      time: 'Sunday, Dec 20 • 7:30 PM',
      venue: 'Grand Ballroom, Banani',
    },
  ],
  gallery: [
    { src: STITCH_IMAGES.weddingCoupleStory, caption: 'Golden hour engagement' },
    { src: STITCH_IMAGES.weddingVenueCeremony, caption: 'The ceremony arch' },
    { src: STITCH_IMAGES.weddingTableDetail, caption: 'Reception table details' },
    { src: STITCH_IMAGES.weddingHeroFlorals, caption: 'Invitation suite florals' },
    { src: STITCH_IMAGES.romanticPolaroid1, caption: 'Weekend coffee dates' },
    { src: STITCH_IMAGES.roseBouquet, caption: 'Bridal bouquet palette' },
  ],
  rsvpDeadline: 'Kindly Reply By November 15',
  rsvpSubtitle: 'Please let us know if you will be able to join our celebration.',
  backgroundPhotoLeft: STITCH_IMAGES.couplePhotoAlu,
  backgroundPhotoRight: STITCH_IMAGES.couplePhotoAhad,
};

const STORAGE_KEY = 'ahad_alu_unified_state_v1';

export function loadPersistedState(): KeepsakeAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<KeepsakeAppState>;
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      overlays: {
        1: parsed.overlays?.[1] ?? DEFAULT_APP_STATE.overlays[1],
        2: parsed.overlays?.[2] ?? DEFAULT_APP_STATE.overlays[2],
      },
      schedule:
        parsed.schedule && parsed.schedule.length === 3
          ? (parsed.schedule as KeepsakeAppState['schedule'])
          : DEFAULT_APP_STATE.schedule,
      gallery:
        parsed.gallery && parsed.gallery.length === 6
          ? (parsed.gallery as KeepsakeAppState['gallery'])
          : DEFAULT_APP_STATE.gallery,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function savePersistedState(state: KeepsakeAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // Also mirror keys referenced by the original Admin Banner Studio script
    localStorage.setItem('ahad_alu_hero_bg', state.heroBg);
    localStorage.setItem('ahad_alu_hero_overlays', JSON.stringify(state.overlays));
    localStorage.setItem(
      'ahad_alu_cms_data',
      JSON.stringify({
        heroBg: state.heroBg,
        overlays: state.overlays,
        heroSubtitle: state.heroSubtitle,
        heroDate: state.heroDate,
        storyHeading: state.storyHeading,
        storyBody: state.storyBody,
        schedule: state.schedule,
        gallery: state.gallery,
        rsvpDeadline: state.rsvpDeadline,
        rsvpSubtitle: state.rsvpSubtitle,
      }),
    );
  } catch {
    // Ignore storage quota issues gracefully
  }
}
