import { useState, type ChangeEvent } from 'react';
import {
  DEFAULT_APP_STATE,
  SONG_PRESETS,
  STITCH_IMAGES,
  type BannerTheme,
  type KeepsakeAppState,
  type OverlayPosition,
} from '../types/keepsake';
import { ResilientImage } from './ResilientImage';

interface AdminBannerStudioProps {
  state: KeepsakeAppState;
  onUpdateState: (
    updater: (prev: KeepsakeAppState) => KeepsakeAppState,
    persistImmediately?: boolean,
  ) => void;
  onSaveAll: () => void;
  onResetAll: () => void;
  saveStatus: 'live' | 'unsaved' | 'saved';
  isPlaying: boolean;
  audioProgress: number;
  onToggleAudio: () => void;
  onSelectSong: (songId: string) => void;
  onPreviewKeepsake: () => void;
}

type CmsTab = 'story' | 'schedule' | 'gallery' | 'rsvp';

const BANNER_BG_COLORS: Record<BannerTheme, string> = {
  slate: '#0F172A',
  indigo: '#1E1B4B',
  warm: '#2D2320',
};

const OVERLAY_POS_CLASSES: Record<Exclude<OverlayPosition, 'hidden'>, string> = {
  'top-left': 'top-3 left-3 -rotate-3',
  'top-right': 'top-3 right-3 rotate-3',
  'bottom-left': 'bottom-3 left-3 rotate-2',
  'bottom-right': 'bottom-3 right-3 -rotate-2',
};

export function AdminBannerStudio({
  state,
  onUpdateState,
  onSaveAll,
  onResetAll,
  saveStatus,
  isPlaying,
  audioProgress,
  onToggleAudio,
  onSelectSong,
  onPreviewKeepsake,
}: AdminBannerStudioProps) {
  const [activeCmsTab, setActiveCmsTab] = useState<CmsTab>('story');
  const [heroSyncStatus, setHeroSyncStatus] = useState('');
  const [cmsPublishStatus, setCmsPublishStatus] = useState(
    'All CMS sections ready to publish to Ahad & Alu wedding site.',
  );

  const activeSong =
    SONG_PRESETS.find((s) => s.id === state.selectedSongId) ?? SONG_PRESETS[0];

  function readImageFile(
    e: ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onLoad(result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleAudioUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const trackName = file.name.replace(/\.[^/.]+$/, '');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onUpdateState((prev) => ({
          ...prev,
          customAudioName: trackName,
          customAudioDataUrl: result,
          keepsakeSongTitle: trackName,
        }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSaveAndPublish() {
    onSaveAll();
    setHeroSyncStatus(
      'Hero background & overlays synced to Ahad & Alu wedding page!',
    );
    setCmsPublishStatus(
      'Published all text & photos to Ahad & Alu wedding site!',
    );
  }

  function handleSyncHeroOnly() {
    onSaveAll();
    setHeroSyncStatus(
      'Hero background & overlays synced to Ahad & Alu wedding page!',
    );
  }

  function handleResetStudio() {
    onResetAll();
    setHeroSyncStatus('');
    setCmsPublishStatus(
      'All CMS sections ready to publish to Ahad & Alu wedding site.',
    );
  }

  const profilePresets = [
    { label: 'Preset 1', src: STITCH_IMAGES.romanticPolaroid1 },
    { label: 'Preset 2', src: STITCH_IMAGES.weddingCoupleStory },
    { label: 'Preset 3', src: STITCH_IMAGES.roseBouquet },
  ];

  const heroPresets = [
    { label: 'Soft Florals', src: STITCH_IMAGES.weddingHeroFlorals },
    { label: 'Couple Story', src: STITCH_IMAGES.weddingCoupleStory },
    { label: 'Floral Arch', src: STITCH_IMAGES.weddingVenueCeremony },
  ];

  const overlay1Presets = [
    { label: 'Alu Collage', src: STITCH_IMAGES.couplePhotoAlu },
    { label: 'Coffee Date', src: STITCH_IMAGES.romanticPolaroid1 },
    { label: 'Rose Bouquet', src: STITCH_IMAGES.roseBouquet },
  ];

  const overlay2Presets = [
    { label: 'Moonlit Sea', src: STITCH_IMAGES.couplePhotoAhad },
    { label: 'Polaroid 2', src: STITCH_IMAGES.romanticPolaroid2 },
    { label: 'Crimson Lily', src: STITCH_IMAGES.crimsonLily },
  ];

  return (
    <div className="min-h-[calc(100vh-44px)] flex flex-col bg-canvas text-ink font-sans-ui">
      {/* Top Admin Studio Bar */}
      <header className="bg-surface border-b border-border-subtle sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">tune</span>
            </div>
            <div>
              <h1 className="text-base font-semibold text-ink leading-tight">
                Page Banner Studio
              </h1>
              <p className="text-xs text-ink-muted">
                Customize profile header &amp; ambient audio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-ink-muted text-xs font-medium whitespace-nowrap shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  saveStatus === 'unsaved' ? 'bg-brand' : 'bg-success'
                }`}
              />
              {saveStatus === 'unsaved'
                ? 'Unsaved changes'
                : saveStatus === 'saved'
                  ? 'Saved just now'
                  : 'Live Preview'}
            </span>

            <button
              type="button"
              onClick={onPreviewKeepsake}
              className="px-4 py-2 rounded-lg border border-border-subtle bg-surface text-ink text-sm font-medium hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Keepsake
            </button>

            <button
              type="button"
              onClick={handleResetStudio}
              className="px-4 py-2 rounded-lg border border-border-subtle bg-surface text-ink text-sm font-medium hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={handleSaveAndPublish}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-base"
                aria-hidden="true"
              >
                check
              </span>
              Save Changes
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Interactive Banner Card */}
        <section
          aria-label="Interactive Banner Editor"
          style={{ backgroundColor: BANNER_BG_COLORS[state.bannerTheme] }}
          className="rounded-2xl text-white shadow-xl overflow-hidden border border-border-subtle transition-colors duration-200"
        >
          {/* Banner Top Toolbar (Backdrop Theme Switcher) */}
          <div className="px-6 py-3.5 bg-banner-card/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono-ui uppercase tracking-wider text-white/75">
              Interactive Banner Preview
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/75">Backdrop:</span>
              {(
                [
                  { id: 'slate', label: 'Midnight' },
                  { id: 'indigo', label: 'Ocean' },
                  { id: 'warm', label: 'Espresso' },
                ] as const
              ).map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({ ...prev, bannerTheme: theme.id }))
                  }
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    state.bannerTheme === theme.id
                      ? 'bg-white text-banner-dark'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          {/* Banner Content Grid */}
          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Customizable Profile Photo + Editable Name */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Profile Photo Upload Area */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <div className="relative group">
                  <ResilientImage
                    src={state.profileAvatar}
                    alt="Profile banner avatar"
                    className="w-32 h-32 rounded-2xl object-cover border-2 border-white/30 shadow-lg"
                  />
                  <label
                    htmlFor="photo-upload"
                    className="absolute inset-0 rounded-2xl bg-banner-dark/70 opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex flex-col items-center justify-center gap-1 cursor-pointer transition-opacity"
                  >
                    <span className="material-symbols-outlined text-2xl text-white">
                      photo_camera
                    </span>
                    <span className="text-xs font-medium text-white">
                      Change Photo
                    </span>
                  </label>
                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      readImageFile(e, (url) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          profileAvatar: url,
                        })),
                      )
                    }
                  />
                </div>

                {/* Quick Preset Swatches */}
                <div
                  className="flex items-center gap-2"
                  aria-label="Quick photo presets"
                >
                  {profilePresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          profileAvatar: preset.src,
                        }))
                      }
                      className={`w-7 h-7 rounded-full overflow-hidden border hover:scale-105 transition-transform cursor-pointer ${
                        state.profileAvatar === preset.src
                          ? 'border-brand ring-2 ring-white/80'
                          : 'border-white/40'
                      }`}
                      title={preset.label}
                    >
                      <ResilientImage
                        src={preset.src}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  <label
                    htmlFor="photo-upload"
                    className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium text-white cursor-pointer transition-colors"
                  >
                    Upload
                  </label>
                </div>
              </div>

              {/* Editable Name & Subtitle Fields */}
              <div className="flex-1 w-full text-center sm:text-left space-y-3">
                <div>
                  <label
                    htmlFor="banner-name-input"
                    className="block text-xs font-mono-ui uppercase tracking-wider text-white/70 mb-1"
                  >
                    Display Name (Editable)
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="banner-name-input"
                      type="text"
                      value={state.displayName}
                      maxLength={48}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          displayName: e.target.value,
                        }))
                      }
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-2xl font-bold text-white placeholder-white/50 focus:border-white focus:outline-none"
                    />
                    <span
                      className="material-symbols-outlined text-white/60 text-lg absolute right-3 pointer-events-none"
                      aria-hidden="true"
                    >
                      edit
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="banner-tagline-input"
                    className="block text-xs font-mono-ui uppercase tracking-wider text-white/70 mb-1"
                  >
                    Page Subtitle
                  </label>
                  <input
                    id="banner-tagline-input"
                    type="text"
                    value={state.bannerSubtitle}
                    maxLength={90}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        bannerSubtitle: e.target.value,
                      }))
                    }
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm text-white/95 placeholder-white/50 focus:border-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Integrated Music Player Widget */}
            <div className="lg:col-span-5">
              <div className="bg-banner-card rounded-2xl border border-white/15 p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={onToggleAudio}
                      aria-label="Play or pause background song"
                      className="w-11 h-11 rounded-full bg-brand hover:bg-brand-hover text-white flex items-center justify-center shrink-0 transition-colors shadow-md cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {state.customAudioName || activeSong.label}
                      </p>
                      <p className="text-xs font-mono-ui text-white/70 tabular-nums">
                        {state.customAudioName
                          ? 'Custom Track • Ready'
                          : `${isPlaying ? 'Playing' : '01:12'} / ${activeSong.duration}`}
                      </p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-medium text-white/80 shrink-0">
                    {isPlaying ? 'Playing' : 'Paused'}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full transition-all duration-300"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>

                {/* Background Song Selector */}
                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="flex-1">
                    <label htmlFor="song-select" className="sr-only">
                      Choose background song
                    </label>
                    <select
                      id="song-select"
                      value={state.selectedSongId}
                      onChange={(e) => onSelectSong(e.target.value)}
                      className="w-full rounded-lg bg-banner-dark border border-white/20 text-white text-xs font-medium py-2 px-3 focus:border-brand focus:outline-none"
                    >
                      {SONG_PRESETS.map((song) => (
                        <option key={song.id} value={song.id}>
                          {song.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label
                    htmlFor="audio-upload"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium cursor-pointer transition-colors shrink-0"
                  >
                    <span
                      className="material-symbols-outlined text-sm"
                      aria-hidden="true"
                    >
                      upload_file
                    </span>
                    Custom MP3
                  </label>
                  <input
                    id="audio-upload"
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={handleAudioUpload}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Couple Background Portrait Section (Synced to Main Website Hero) */}
        <section
          aria-label="Couple Hero Background Portrait"
          className="bg-surface rounded-2xl border border-border-subtle p-6 shadow-sm"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Couple&apos;s Hero Background Portrait
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success text-xs font-medium">
                  Synced to Main Website
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-1">
                Upload or select the featured landscape portrait displayed behind &quot;
                {state.displayName || 'Ahad & Alu'}&quot; on the main wedding hero.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="hero-bg-upload"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border-subtle bg-surface text-ink text-sm font-medium hover:bg-surface-subtle cursor-pointer transition-colors"
              >
                <span
                  className="material-symbols-outlined text-base"
                  aria-hidden="true"
                >
                  add_photo_alternate
                </span>
                Upload Portrait
              </label>
              <input
                id="hero-bg-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) =>
                  readImageFile(e, (url) => {
                    onUpdateState((prev) => ({ ...prev, heroBg: url }), true);
                    setHeroSyncStatus(
                      'Hero background & overlays synced to Ahad & Alu wedding page!',
                    );
                  })
                }
              />

              <button
                type="button"
                onClick={handleSyncHeroOnly}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors shadow-sm cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-base"
                  aria-hidden="true"
                >
                  sync
                </span>
                Update Hero Background
              </button>
            </div>
          </div>

          <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Live 16:9 Hero Background Preview */}
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-border-subtle h-52 bg-surface-subtle">
              <ResilientImage
                src={state.heroBg}
                alt="Couple hero background preview"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-surface/60" />

              {/* Secondary Overlay Photo 1 */}
              {state.overlays[1].pos !== 'hidden' && (
                <ResilientImage
                  src={state.overlays[1].src}
                  alt="Secondary overlay photo 1"
                  className={`absolute ${OVERLAY_POS_CLASSES[state.overlays[1].pos]} w-14 h-16 sm:w-16 sm:h-20 object-cover rounded-lg border-2 border-white shadow-md z-10 transition-all`}
                />
              )}

              {/* Secondary Overlay Photo 2 */}
              {state.overlays[2].pos !== 'hidden' && (
                <ResilientImage
                  src={state.overlays[2].src}
                  alt="Secondary overlay photo 2"
                  className={`absolute ${OVERLAY_POS_CLASSES[state.overlays[2].pos]} w-14 h-16 sm:w-16 sm:h-20 object-cover rounded-lg border-2 border-white shadow-md z-10 transition-all`}
                />
              )}

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-20 pointer-events-none">
                <span className="text-xs font-mono-ui uppercase tracking-widest text-ink-muted">
                  Live Hero Preview
                </span>
                <p className="text-2xl font-bold text-ink mt-1">
                  {state.displayName || 'Untitled Page'}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">{state.heroDate}</p>
              </div>
            </div>

            {/* Preset Couple & Floral Portraits */}
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-mono-ui uppercase tracking-wider text-ink-muted">
                Featured Portrait Presets
              </p>
              <div className="grid grid-cols-3 gap-3">
                {heroPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onUpdateState(
                        (prev) => ({ ...prev, heroBg: preset.src }),
                        true,
                      );
                      setHeroSyncStatus(
                        'Hero background & overlays synced to Ahad & Alu wedding page!',
                      );
                    }}
                    className={`group rounded-lg overflow-hidden border transition-colors text-left cursor-pointer ${
                      state.heroBg === preset.src
                        ? 'border-brand ring-1 ring-brand'
                        : 'border-border-subtle hover:border-brand'
                    }`}
                  >
                    <ResilientImage
                      src={preset.src}
                      alt={preset.label}
                      className="w-full h-16 object-cover"
                    />
                    <span className="block px-2 py-1 text-xs font-medium text-ink truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-success font-medium min-h-[16px]">
                {heroSyncStatus}
              </p>
            </div>
          </div>

          {/* Secondary Overlay Photos Controls */}
          <div className="pt-5 mt-5 border-t border-border-subtle space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Secondary Background Overlay Photos
                </h3>
                <p className="text-xs text-ink-muted">
                  Select and position up to two accent photos overlaid on the hero background.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Overlay Slot 1 */}
              <div className="p-4 rounded-xl border border-border-subtle bg-canvas flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <ResilientImage
                  src={state.overlays[1].src}
                  alt="Overlay photo 1 thumbnail"
                  className="w-16 h-16 rounded-lg object-cover border border-border-subtle shrink-0"
                />
                <div className="flex-1 w-full space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      Overlay Photo 1
                    </span>
                    <label
                      htmlFor="overlay-1-upload"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border-subtle bg-surface text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-sm"
                        aria-hidden="true"
                      >
                        upload
                      </span>
                      Upload
                    </label>
                    <input
                      id="overlay-1-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        readImageFile(e, (url) => {
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              overlays: {
                                ...prev.overlays,
                                1: { ...prev.overlays[1], src: url },
                              },
                            }),
                            true,
                          );
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="overlay-1-pos"
                      className="text-xs text-ink-muted shrink-0"
                    >
                      Placement:
                    </label>
                    <select
                      id="overlay-1-pos"
                      value={state.overlays[1].pos}
                      onChange={(e) => {
                        const pos = e.target.value as OverlayPosition;
                        onUpdateState(
                          (prev) => ({
                            ...prev,
                            overlays: {
                              ...prev.overlays,
                              1: { ...prev.overlays[1], pos },
                            },
                          }),
                          true,
                        );
                      }}
                      className="flex-1 rounded-lg border border-border-subtle bg-surface text-ink text-xs py-1.5 px-2.5 focus:border-brand focus:outline-none"
                    >
                      <option value="top-left">Top Left</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </div>

                  <div
                    className="flex items-center gap-2"
                    aria-label="Overlay 1 presets"
                  >
                    <span className="text-xs text-ink-muted">Presets:</span>
                    {overlay1Presets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              overlays: {
                                ...prev.overlays,
                                1: { ...prev.overlays[1], src: preset.src },
                              },
                            }),
                            true,
                          )
                        }
                        className="w-6 h-6 rounded overflow-hidden border border-border-subtle hover:border-brand transition-colors cursor-pointer"
                        title={preset.label}
                      >
                        <ResilientImage
                          src={preset.src}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Overlay Slot 2 */}
              <div className="p-4 rounded-xl border border-border-subtle bg-canvas flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <ResilientImage
                  src={state.overlays[2].src}
                  alt="Overlay photo 2 thumbnail"
                  className="w-16 h-16 rounded-lg object-cover border border-border-subtle shrink-0"
                />
                <div className="flex-1 w-full space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      Overlay Photo 2
                    </span>
                    <label
                      htmlFor="overlay-2-upload"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border-subtle bg-surface text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-sm"
                        aria-hidden="true"
                      >
                        upload
                      </span>
                      Upload
                    </label>
                    <input
                      id="overlay-2-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        readImageFile(e, (url) => {
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              overlays: {
                                ...prev.overlays,
                                2: { ...prev.overlays[2], src: url },
                              },
                            }),
                            true,
                          );
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="overlay-2-pos"
                      className="text-xs text-ink-muted shrink-0"
                    >
                      Placement:
                    </label>
                    <select
                      id="overlay-2-pos"
                      value={state.overlays[2].pos}
                      onChange={(e) => {
                        const pos = e.target.value as OverlayPosition;
                        onUpdateState(
                          (prev) => ({
                            ...prev,
                            overlays: {
                              ...prev.overlays,
                              2: { ...prev.overlays[2], pos },
                            },
                          }),
                          true,
                        );
                      }}
                      className="flex-1 rounded-lg border border-border-subtle bg-surface text-ink text-xs py-1.5 px-2.5 focus:border-brand focus:outline-none"
                    >
                      <option value="bottom-right">Bottom Right</option>
                      <option value="top-right">Top Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-left">Top Left</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </div>

                  <div
                    className="flex items-center gap-2"
                    aria-label="Overlay 2 presets"
                  >
                    <span className="text-xs text-ink-muted">Presets:</span>
                    {overlay2Presets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          onUpdateState(
                            (prev) => ({
                              ...prev,
                              overlays: {
                                ...prev.overlays,
                                2: { ...prev.overlays[2], src: preset.src },
                              },
                            }),
                            true,
                          )
                        }
                        className="w-6 h-6 rounded overflow-hidden border border-border-subtle hover:border-brand transition-colors cursor-pointer"
                        title={preset.label}
                      >
                        <ResilientImage
                          src={preset.src}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dual Keepsake Background Photos Controls */}
          <div className="pt-5 mt-5 border-t border-border-subtle space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Dual Keepsake Background Photos
                </h3>
                <p className="text-xs text-ink-muted">
                  Change the left and right ambient photos behind the Velvet Keepsake stage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateState(
                    (prev) => ({
                      ...prev,
                      backgroundPhotoLeft: STITCH_IMAGES.couplePhotoAlu,
                      backgroundPhotoRight: STITCH_IMAGES.couplePhotoAhad,
                    }),
                    true,
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-medium text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
              >
                Restore Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-border-subtle bg-canvas flex items-center gap-4">
                <ResilientImage
                  src={state.backgroundPhotoLeft}
                  alt="Left background photo"
                  className="w-16 h-20 rounded-lg object-cover border border-border-subtle shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-semibold text-ink">
                    Left Background Photo
                  </p>
                  <label
                    htmlFor="studio-bg-left-upload"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer transition-colors"
                  >
                    <span
                      className="material-symbols-outlined text-sm"
                      aria-hidden="true"
                    >
                      upload
                    </span>
                    Change Left Photo
                  </label>
                  <input
                    id="studio-bg-left-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      readImageFile(e, (url) =>
                        onUpdateState(
                          (prev) => ({ ...prev, backgroundPhotoLeft: url }),
                          true,
                        ),
                      )
                    }
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border-subtle bg-canvas flex items-center gap-4">
                <ResilientImage
                  src={state.backgroundPhotoRight}
                  alt="Right background photo"
                  className="w-16 h-20 rounded-lg object-cover border border-border-subtle shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-semibold text-ink">
                    Right Background Photo
                  </p>
                  <label
                    htmlFor="studio-bg-right-upload"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer transition-colors"
                  >
                    <span
                      className="material-symbols-outlined text-sm"
                      aria-hidden="true"
                    >
                      upload
                    </span>
                    Change Right Photo
                  </label>
                  <input
                    id="studio-bg-right-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      readImageFile(e, (url) =>
                        onUpdateState(
                          (prev) => ({ ...prev, backgroundPhotoRight: url }),
                          true,
                        ),
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* GLOBAL WEBSITE CMS CONTROL CENTER                         */}
        {/* ========================================================= */}
        <section
          aria-label="Global Website CMS Control Center"
          className="bg-surface rounded-2xl border border-border-subtle shadow-sm overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Global Website CMS Control Center
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Edit all text copy and replace any photo across the entire Ahad &amp; Alu wedding website.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="CMS Sections"
            >
              {(
                [
                  { id: 'story', label: 'Hero & Story' },
                  { id: 'schedule', label: 'Event Schedule' },
                  { id: 'gallery', label: 'Photo Gallery (6)' },
                  { id: 'rsvp', label: 'RSVP & Footer' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCmsTab === tab.id}
                  onClick={() => setActiveCmsTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCmsTab === tab.id
                      ? 'bg-brand text-white'
                      : 'bg-surface-subtle text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* TAB 1: HERO & LOVE STORY */}
            {activeCmsTab === 'story' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="cms-hero-subtitle"
                      className="block text-xs font-medium text-ink-muted mb-1.5"
                    >
                      Hero Invitation Line
                    </label>
                    <input
                      id="cms-hero-subtitle"
                      type="text"
                      value={state.heroSubtitle}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          heroSubtitle: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-hero-date"
                      className="block text-xs font-medium text-ink-muted mb-1.5"
                    >
                      Wedding Date &amp; Location
                    </label>
                    <input
                      id="cms-hero-date"
                      type="text"
                      value={state.heroDate}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          heroDate: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-border-subtle">
                  <div className="lg:col-span-4 space-y-3">
                    <label className="block text-xs font-medium text-ink-muted">
                      Love Story Couple Portrait
                    </label>
                    <ResilientImage
                      src={state.storyImg}
                      alt="Story couple portrait"
                      className="w-full h-44 object-cover rounded-xl border border-border-subtle"
                    />
                    <label
                      htmlFor="cms-story-img-upload"
                      className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface text-ink text-xs font-medium hover:bg-surface-subtle cursor-pointer transition-colors"
                    >
                      <span
                        className="material-symbols-outlined text-sm"
                        aria-hidden="true"
                      >
                        upload
                      </span>
                      Replace Story Photo
                    </label>
                    <input
                      id="cms-story-img-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        readImageFile(e, (url) =>
                          onUpdateState(
                            (prev) => ({ ...prev, storyImg: url }),
                            true,
                          ),
                        )
                      }
                    />
                  </div>

                  <div className="lg:col-span-8 space-y-4">
                    <div>
                      <label
                        htmlFor="cms-story-heading"
                        className="block text-xs font-medium text-ink-muted mb-1.5"
                      >
                        Love Story Heading
                      </label>
                      <input
                        id="cms-story-heading"
                        type="text"
                        value={state.storyHeading}
                        onChange={(e) =>
                          onUpdateState((prev) => ({
                            ...prev,
                            storyHeading: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-story-body"
                        className="block text-xs font-medium text-ink-muted mb-1.5"
                      >
                        Love Story Narrative
                      </label>
                      <textarea
                        id="cms-story-body"
                        rows={4}
                        value={state.storyBody}
                        onChange={(e) =>
                          onUpdateState((prev) => ({
                            ...prev,
                            storyBody: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: EVENT SCHEDULE */}
            {activeCmsTab === 'schedule' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {state.schedule.map((ev, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-border-subtle bg-canvas space-y-3"
                  >
                    <p className="text-xs font-mono-ui uppercase text-brand font-semibold">
                      Event 0{idx + 1}
                    </p>
                    <div>
                      <label
                        htmlFor={`cms-ev-${idx}-title`}
                        className="block text-xs text-ink-muted mb-1"
                      >
                        Title
                      </label>
                      <input
                        id={`cms-ev-${idx}-title`}
                        type="text"
                        value={ev.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          onUpdateState((prev) => {
                            const next = [...prev.schedule] as KeepsakeAppState['schedule'];
                            next[idx] = { ...next[idx], title };
                            return { ...prev, schedule: next };
                          });
                        }}
                        className="w-full rounded-lg border border-border-subtle bg-surface text-ink text-sm px-3 py-2"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`cms-ev-${idx}-time`}
                        className="block text-xs text-ink-muted mb-1"
                      >
                        Date &amp; Time
                      </label>
                      <input
                        id={`cms-ev-${idx}-time`}
                        type="text"
                        value={ev.time}
                        onChange={(e) => {
                          const time = e.target.value;
                          onUpdateState((prev) => {
                            const next = [...prev.schedule] as KeepsakeAppState['schedule'];
                            next[idx] = { ...next[idx], time };
                            return { ...prev, schedule: next };
                          });
                        }}
                        className="w-full rounded-lg border border-border-subtle bg-surface text-ink text-sm px-3 py-2"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`cms-ev-${idx}-venue`}
                        className="block text-xs text-ink-muted mb-1"
                      >
                        Venue
                      </label>
                      <input
                        id={`cms-ev-${idx}-venue`}
                        type="text"
                        value={ev.venue}
                        onChange={(e) => {
                          const venue = e.target.value;
                          onUpdateState((prev) => {
                            const next = [...prev.schedule] as KeepsakeAppState['schedule'];
                            next[idx] = { ...next[idx], venue };
                            return { ...prev, schedule: next };
                          });
                        }}
                        className="w-full rounded-lg border border-border-subtle bg-surface text-ink text-sm px-3 py-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: PHOTO GALLERY MANAGER */}
            {activeCmsTab === 'gallery' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.gallery.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-border-subtle bg-canvas space-y-2.5"
                  >
                    <ResilientImage
                      src={item.src}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => {
                        const caption = e.target.value;
                        onUpdateState((prev) => {
                          const next = [...prev.gallery] as KeepsakeAppState['gallery'];
                          next[idx] = { ...next[idx], caption };
                          return { ...prev, gallery: next };
                        });
                      }}
                      className="w-full rounded-lg border border-border-subtle bg-surface text-ink text-xs px-2.5 py-1.5"
                    />
                    <label
                      htmlFor={`cms-gal-${idx}-upload`}
                      className="block text-center py-1.5 rounded-lg border border-border-subtle bg-surface text-ink text-xs font-medium hover:bg-surface-subtle cursor-pointer"
                    >
                      Replace Photo
                    </label>
                    <input
                      id={`cms-gal-${idx}-upload`}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        readImageFile(e, (url) => {
                          onUpdateState((prev) => {
                            const next = [...prev.gallery] as KeepsakeAppState['gallery'];
                            next[idx] = { ...next[idx], src: url };
                            return { ...prev, gallery: next };
                          }, true);
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: RSVP & FOOTER */}
            {activeCmsTab === 'rsvp' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="cms-rsvp-deadline"
                    className="block text-xs font-medium text-ink-muted mb-1.5"
                  >
                    RSVP Deadline Notice
                  </label>
                  <input
                    id="cms-rsvp-deadline"
                    type="text"
                    value={state.rsvpDeadline}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        rsvpDeadline: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cms-rsvp-subtitle"
                    className="block text-xs font-medium text-ink-muted mb-1.5"
                  >
                    RSVP Welcome Note
                  </label>
                  <input
                    id="cms-rsvp-subtitle"
                    type="text"
                    value={state.rsvpSubtitle}
                    onChange={(e) =>
                      onUpdateState((prev) => ({
                        ...prev,
                        rsvpSubtitle: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-canvas text-ink text-sm px-3 py-2"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-canvas border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-success">
              {cmsPublishStatus}
            </span>
            <button
              type="button"
              onClick={handleSaveAndPublish}
              className="px-4 py-2 rounded-lg bg-brand text-white text-xs font-medium hover:bg-brand-hover transition-colors cursor-pointer"
            >
              Publish All CMS Changes
            </button>
          </div>
        </section>

        {/* Bottom Quick Controls Row */}
        <section
          aria-label="Banner behavior settings"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <label className="bg-surface rounded-xl border border-border-subtle p-5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Visitor Music Widget
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Show audio controls on public page
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.visitorMusicWidgetEnabled}
              onChange={(e) =>
                onUpdateState(
                  (prev) => ({
                    ...prev,
                    visitorMusicWidgetEnabled: e.target.checked,
                  }),
                  true,
                )
              }
              className="w-5 h-5 rounded text-brand border-border-subtle focus:ring-brand"
            />
          </label>

          <label className="bg-surface rounded-xl border border-border-subtle p-5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Soft Auto-Fade Audio
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Fade in smoothly when visitors click play
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.softAutoFadeAudio}
              onChange={(e) =>
                onUpdateState(
                  (prev) => ({
                    ...prev,
                    softAutoFadeAudio: e.target.checked,
                  }),
                  true,
                )
              }
              className="w-5 h-5 rounded text-brand border-border-subtle focus:ring-brand"
            />
          </label>

          <div className="bg-surface rounded-xl border border-border-subtle p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">
                Current Profile Name
              </h2>
              <p className="text-xs font-mono-ui text-brand mt-0.5 truncate">
                {state.displayName || DEFAULT_APP_STATE.displayName}
              </p>
            </div>
            <span
              className="material-symbols-outlined text-success text-xl shrink-0"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              verified
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
