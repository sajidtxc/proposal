import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  SONG_PRESETS,
  STITCH_IMAGES,
  type KeepsakeAppState,
  type KeepsakeScene,
} from '../types/keepsake';
import { ResilientImage } from './ResilientImage';

interface KeepsakeStageProps {
  state: KeepsakeAppState;
  activeScene: KeepsakeScene;
  onSelectScene: (scene: KeepsakeScene) => void;
  isAdminUnlocked: boolean;
  onUnlockAdmin: () => void;
  onLockAdmin: () => void;
  onUpdateState: (updater: (prev: KeepsakeAppState) => KeepsakeAppState) => void;
  isPlaying: boolean;
  onToggleAudio: () => void;
  onOpenBannerStudio: () => void;
  authModalOpen: boolean;
  authRedirectToStudio: boolean;
  onOpenAuthModal: (redirectToStudio?: boolean) => void;
  onCloseAuthModal: () => void;
}

const TEASE_LINES = ['তুই গারামু হ্যাঁ তে টিপ দে!'];

export function KeepsakeStage({
  state,
  activeScene,
  onSelectScene,
  isAdminUnlocked,
  onUnlockAdmin,
  onLockAdmin,
  onUpdateState,
  isPlaying,
  onToggleAudio,
  onOpenBannerStudio,
  authModalOpen,
  authRedirectToStudio,
  onOpenAuthModal,
  onCloseAuthModal,
}: KeepsakeStageProps) {
  const [teaseIdx, setTeaseIdx] = useState(-1);
  const [isLetterOpen, setIsLetterOpen] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showWeddingModal, setShowWeddingModal] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [rsvpGuestName, setRsvpGuestName] = useState('');

  // Draft values inside Scene 7 (Bengali Admin Editor)
  const [draftBrand, setDraftBrand] = useState(state.keepsakeBrandLabel);
  const [draftSalutation, setDraftSalutation] = useState(state.letterSalutation);
  const [draftSongTitle, setDraftSongTitle] = useState(state.keepsakeSongTitle);
  const [draftLetterBody, setDraftLetterBody] = useState(state.letterBody);
  const [adminSaveMsg, setAdminSaveMsg] = useState('');

  const activeSong =
    SONG_PRESETS.find((s) => s.id === state.selectedSongId) ?? SONG_PRESETS[0];
  const displayTrackLabel = state.customAudioName || activeSong.label;

  function openAccountAccess() {
    if (isAdminUnlocked) {
      setDraftBrand(state.keepsakeBrandLabel);
      setDraftSalutation(state.letterSalutation);
      setDraftSongTitle(state.keepsakeSongTitle);
      setDraftLetterBody(state.letterBody);
      setAdminSaveMsg('');
      onSelectScene('admin');
    } else {
      setPinInput('');
      setPinError('');
      onOpenAuthModal(false);
    }
  }

  function handlePinSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned === '2580' || cleaned === '২৫৮০') {
      onUnlockAdmin();
      onCloseAuthModal();
      setPinInput('');
      setPinError('');
      setDraftBrand(state.keepsakeBrandLabel);
      setDraftSalutation(state.letterSalutation);
      setDraftSongTitle(state.keepsakeSongTitle);
      setDraftLetterBody(state.letterBody);
      setAdminSaveMsg('');
      if (authRedirectToStudio) {
        onOpenBannerStudio();
      } else {
        onSelectScene('admin');
      }
    } else {
      setPinError('ভুল পাসওয়ার্ড! আবার চেষ্টা করুন।');
    }
  }

  function handleAdminPhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onUpdateState((prev) => ({ ...prev, profileAvatar: result }));
        setAdminSaveMsg('প্রোফাইল ছবি আপডেট হয়েছে!');
      }
    };
    reader.readAsDataURL(file);
  }

  function handleBackgroundPhotoUpload(
    side: 'left' | 'right',
    e: ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        onUpdateState((prev) => ({
          ...prev,
          ...(side === 'left'
            ? { backgroundPhotoLeft: result }
            : { backgroundPhotoRight: result }),
        }));
        setAdminSaveMsg('ব্যাকগ্রাউন্ডের ছবি আপডেট হয়েছে!');
      }
    };
    reader.readAsDataURL(file);
  }

  function handleResetBackgroundPhotos() {
    onUpdateState((prev) => ({
      ...prev,
      backgroundPhotoLeft: STITCH_IMAGES.couplePhotoAlu,
      backgroundPhotoRight: STITCH_IMAGES.couplePhotoAhad,
    }));
    setAdminSaveMsg('ব্যাকগ্রাউন্ডের ছবি আগের অবস্থায় ফিরিয়ে আনা হয়েছে!');
  }

  function handleApplyAdminChanges() {
    onUpdateState((prev) => ({
      ...prev,
      keepsakeBrandLabel: draftBrand.trim() || prev.keepsakeBrandLabel,
      letterSalutation: draftSalutation.trim() || prev.letterSalutation,
      keepsakeSongTitle: draftSongTitle.trim() || prev.keepsakeSongTitle,
      letterBody: draftLetterBody.trim() || prev.letterBody,
    }));
    setAdminSaveMsg('সব পরিবর্তন সেভ হয়েছে!');
  }

  const navItems: { id: KeepsakeScene; label: string }[] = [
    { id: 'opening', label: 'প্রচ্ছদ' },
    { id: 'hub', label: 'উপহার' },
    { id: 'flowers', label: 'ফুল' },
    { id: 'letter', label: 'চিঠি' },
    { id: 'music', label: 'গান' },
    { id: 'scrapbook', label: 'স্মৃতি' },
  ];

  // Determine whether corner overlays were customized in Banner Studio
  const isCustomOverlay1 =
    state.overlays[1].src !== STITCH_IMAGES.romanticPolaroid1 ||
    state.overlays[1].pos !== 'top-left';
  const isCustomOverlay2 =
    state.overlays[2].src !== STITCH_IMAGES.romanticPolaroid2 ||
    state.overlays[2].pos !== 'bottom-right';

  const leftFrameSrc = isCustomOverlay1
    ? state.overlays[1].src
    : state.backgroundPhotoLeft;
  const leftFramePos = state.overlays[1].pos;

  const rightFrameSrc = isCustomOverlay2
    ? state.overlays[2].src
    : state.backgroundPhotoRight;
  const rightFramePos = state.overlays[2].pos;

  return (
    <div className="relative min-h-[calc(100vh-44px)] w-full flex flex-col items-center justify-center p-gutter-md lg:p-gutter-xl overflow-hidden bg-[#2E060C]">
      {/* Aesthetic Dual-Photo Atmospheric Outer Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 grid grid-cols-1 md:grid-cols-2 pointer-events-none select-none"
      >
        <div className="relative w-full h-full overflow-hidden">
          <ResilientImage
            src={state.backgroundPhotoLeft}
            alt=""
            className="w-full h-full object-cover object-center scale-[1.26] blur-[1.5px] opacity-65 saturate-[0.92]"
          />
          <div className="hidden md:block absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#3D040D] to-transparent" />
        </div>
        <div className="relative w-full h-full overflow-hidden">
          <ResilientImage
            src={state.backgroundPhotoRight}
            alt=""
            className="w-full h-full object-cover object-[center_55%] scale-[1.08] blur-[1.5px] opacity-70 saturate-[0.95]"
          />
          <div className="hidden md:block absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#3D040D] to-transparent" />
        </div>
      </div>

      {/* Deep Velvet & Champagne Gold Scrim Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(233, 219, 192, 0.14) 0%, rgba(78, 0, 14, 0.72) 52%, rgba(34, 5, 10, 0.88) 100%)',
        }}
      />

      {/* Main 16:9 Interactive Keepsake Stage */}
      <main className="w-full max-w-6xl rounded-xl overflow-hidden shadow-2xl gold-frame-border bg-velvet relative z-10 flex flex-col min-h-[640px] text-light-on-surface font-body">
        {/* Subtle Top Chapter Bar */}
        <header className="relative z-20 flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-sm bg-velvet/95 border-b border-light-on-primary/15">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <ResilientImage
              src={state.profileAvatar}
              alt="প্রোফাইল ছবি"
              className="w-8 h-8 rounded-full object-cover border border-light-on-primary-container/60 shrink-0"
            />
            <span className="font-label text-label-sm text-light-on-primary-container tracking-wider truncate">
              {state.keepsakeBrandLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <nav
              aria-label="উপহারের পাতাসমূহ"
              className="flex flex-wrap items-center gap-gutter-xs"
            >
              {navItems.map((item) => {
                const isActive = activeScene === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectScene(item.id)}
                    className={`px-gutter-sm py-gutter-xs rounded-full font-body text-body-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-light-primary-container text-light-on-primary'
                        : 'text-light-on-primary-container hover:bg-light-primary-container/70'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={openAccountAccess}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant font-body text-label-sm hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-body-md"
                aria-hidden="true"
              >
                {isAdminUnlocked ? 'admin_panel_settings' : 'lock'}
              </span>
              <span>{isAdminUnlocked ? 'অ্যাডমিন প্যানেল' : 'অ্যাডমিন'}</span>
            </button>
          </div>
        </header>

        {/* ========================================================= */}
        {/* SCENE 1: OPENING ("তুমি কি দেখতে চাও?")                   */}
        {/* ========================================================= */}
        {activeScene === 'opening' && (
          <section className="relative flex-1 flex flex-col items-center justify-center p-gutter-xl bg-velvet-damask overflow-hidden">
            {/* Soft Dual-Photo Atmospheric Stage Wash */}
            <div
              aria-hidden="true"
              className="absolute inset-0 grid grid-cols-2 pointer-events-none opacity-25"
            >
              <div className="w-full h-full overflow-hidden">
                <ResilientImage
                  src={state.backgroundPhotoLeft}
                  alt=""
                  className="w-full h-full object-cover object-center scale-[1.24]"
                />
              </div>
              <div className="w-full h-full overflow-hidden">
                <ResilientImage
                  src={state.backgroundPhotoRight}
                  alt=""
                  className="w-full h-full object-cover object-[center_55%] scale-[1.08]"
                />
              </div>
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(92, 17, 25, 0.58) 12%, rgba(62, 8, 15, 0.88) 85%)',
              }}
            />

            <div className="absolute inset-4 rounded-lg gold-frame-border pointer-events-none" />

            {/* Aesthetic Framed Couple Cameos */}
            {leftFramePos !== 'hidden' && (
              <div
                aria-hidden="true"
                className={`hidden md:block absolute ${
                  leftFramePos === 'top-left'
                    ? 'top-8 left-8 -rotate-6'
                    : leftFramePos === 'bottom-left'
                      ? 'bottom-8 left-8 rotate-3'
                      : leftFramePos === 'top-right'
                        ? 'top-8 right-8 rotate-6'
                        : 'bottom-8 right-8 -rotate-3'
                } w-36 h-44 lg:w-44 lg:h-52 rounded-lg bg-parchment/95 p-1.5 shadow-2xl border border-[#D4AF37]/50 pointer-events-none overflow-hidden`}
              >
                <div className="w-full h-full rounded overflow-hidden">
                  <ResilientImage
                    src={leftFrameSrc}
                    alt=""
                    className="w-full h-full object-cover object-center scale-[1.28]"
                  />
                </div>
              </div>
            )}

            {rightFramePos !== 'hidden' && (
              <div
                aria-hidden="true"
                className={`hidden md:block absolute ${
                  rightFramePos === 'bottom-right'
                    ? 'bottom-8 right-8 rotate-6'
                    : rightFramePos === 'top-right'
                      ? 'top-8 right-8 -rotate-6'
                      : rightFramePos === 'bottom-left'
                        ? 'bottom-8 left-8 -rotate-3'
                        : 'top-8 left-8 rotate-3'
                } w-36 h-44 lg:w-44 lg:h-52 rounded-lg bg-parchment/95 p-1.5 shadow-2xl border border-[#D4AF37]/50 pointer-events-none overflow-hidden`}
              >
                <div className="w-full h-full rounded overflow-hidden">
                  <ResilientImage
                    src={rightFrameSrc}
                    alt=""
                    className="w-full h-full object-cover object-[center_55%] scale-[1.08]"
                  />
                </div>
              </div>
            )}

            {/* Couple Crest */}
            <div className="relative z-10 text-center mb-gutter-md">
              <p className="font-display italic text-headline-md text-parchment tracking-wide drop-shadow">
                {state.displayName}
              </p>
              <p className="font-body text-xs text-parchment/85 mt-0.5 drop-shadow">
                {state.bannerSubtitle}
              </p>
              <div className="w-24 h-px bg-parchment/45 mx-auto mt-gutter-xs" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              {/* Hanging twine bow */}
              <svg
                width="96"
                height="44"
                viewBox="0 0 96 44"
                fill="none"
                aria-hidden="true"
                className="-mb-2 z-10"
              >
                <path
                  d="M48 40 C36 22, 16 14, 14 26 C12 36, 36 36, 48 40 Z"
                  stroke="#E9D6D5"
                  strokeWidth="2.5"
                  fill="none"
                />
                <path
                  d="M48 40 C60 22, 80 14, 82 26 C84 36, 60 36, 48 40 Z"
                  stroke="#E9D6D5"
                  strokeWidth="2.5"
                  fill="none"
                />
                <path d="M48 40 L48 4" stroke="#E9D6D5" strokeWidth="2" />
                <circle cx="48" cy="40" r="3.5" fill="#E9D6D5" />
              </svg>

              <article className="bg-parchment text-on-parchment rounded-sm border border-light-outline-variant px-gutter-xl py-section shadow-2xl max-w-md w-full text-center relative">
                <div className="w-3 h-3 rounded-full bg-velvet mx-auto mb-gutter-md border border-light-outline" />
                <header className="mb-gutter-lg">
                  <h1 className="font-headline italic text-headline-lg text-on-parchment text-balance">
                    তুমি কি এটা দেখতে চাও?
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-sm min-h-[20px]">
                    {teaseIdx < 0
                      ? 'শুধু তোমার জন্যই বিশেষ কিছু বানিয়েছি।'
                      : TEASE_LINES[teaseIdx % TEASE_LINES.length]}
                  </p>
                </header>

                <footer className="flex flex-col sm:flex-row items-center justify-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onSelectScene('hub')}
                    className="w-36 inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-sm bg-light-primary text-light-on-primary border border-light-primary shadow-md hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95 transition-transform duration-150 cursor-pointer"
                  >
                    <span className="font-body text-label-lg">হ্যাঁ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTeaseIdx((i) => i + 1)}
                    className="w-36 inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-sm bg-light-surface-container-highest text-on-parchment border border-light-outline-variant shadow-sm hover:bg-light-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95 transition-transform duration-150 cursor-pointer"
                  >
                    <span className="font-body text-label-lg">না</span>
                  </button>
                </footer>
              </article>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 2: GINGHAM HUB ("এগুলো তোমার জন্য — খুলে দেখো")    */}
        {/* ========================================================= */}
        {activeScene === 'hub' && (
          <section className="relative flex-1 flex flex-col justify-between bg-gingham-pattern overflow-hidden">
            <div className="lace-border-top w-full" />

            <div className="flex-1 flex flex-col items-center justify-center px-gutter-lg py-gutter-lg">
              <div className="bg-parchment/95 text-on-parchment px-gutter-xl py-gutter-md rounded-xl border border-light-outline-variant shadow-lg text-center mb-gutter-xl">
                <h1 className="font-display italic text-display-lg-mobile md:text-display-lg text-light-primary">
                  এগুলো তোমার জন্য
                </h1>
                <p className="font-body text-body-lg text-on-parchment mt-gutter-xs">
                  খুলে দেখো তো
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg w-full max-w-5xl items-stretch">
                {/* Gift 1: Flowers */}
                <button
                  type="button"
                  onClick={() => onSelectScene('flowers')}
                  className="bg-parchment text-on-parchment rounded-xl border-2 border-dashed border-light-outline-variant p-gutter-md shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col items-center text-center justify-between"
                >
                  <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-light-surface-container-highest mb-gutter-sm shadow-inner">
                    <ResilientImage
                      src={STITCH_IMAGES.roseBouquet}
                      alt="গোলাপি গোলাপের তোড়া"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-headline italic text-title-lg text-light-primary">
                      মিষ্টি ফুল
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                      ফুলের তোড়া ও চিরকুট
                    </p>
                  </div>
                </button>

                {/* Gift 2: Love Letter */}
                <button
                  type="button"
                  onClick={() => onSelectScene('letter')}
                  className="bg-parchment text-on-parchment rounded-xl border-2 border-dashed border-light-outline-variant p-gutter-md shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col items-center text-center justify-between"
                >
                  <div className="w-28 h-28 rounded-full bg-light-primary-container flex items-center justify-center mb-gutter-sm shadow-inner border-2 border-light-surface-container-highest">
                    <span
                      className="material-symbols-outlined text-light-on-primary text-display-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      mail
                    </span>
                  </div>
                  <div>
                    <h2 className="font-headline italic text-title-lg text-light-primary">
                      ভালোবাসার চিঠি
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                      যত্নে মোড়ানো খাম
                    </p>
                  </div>
                </button>

                {/* Gift 3: Song & Camera */}
                <button
                  type="button"
                  onClick={() => onSelectScene('music')}
                  className="bg-parchment text-on-parchment rounded-xl border-2 border-dashed border-light-outline-variant p-gutter-md shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col items-center text-center justify-between"
                >
                  <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-light-surface-container-highest mb-gutter-sm shadow-inner">
                    <ResilientImage
                      src={STITCH_IMAGES.vintageCamera}
                      alt="পুরনো আমলের ৩৫ মিমি ক্যামেরা"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-headline italic text-title-lg text-light-primary">
                      আমাদের গান
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                      সুর আর ফটোস্ট্রিপ
                    </p>
                  </div>
                </button>

                {/* Gift 4: Scrapbook */}
                <button
                  type="button"
                  onClick={() => onSelectScene('scrapbook')}
                  className="bg-parchment text-on-parchment rounded-xl border-2 border-dashed border-light-outline-variant p-gutter-md shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col items-center text-center justify-between"
                >
                  <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-light-surface-container-highest mb-gutter-sm shadow-inner">
                    <ResilientImage
                      src={state.profileAvatar}
                      alt="হাসিমুখের সুন্দর মুহূর্ত"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-headline italic text-title-lg text-light-primary">
                      স্মৃতির খাতা
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                      প্রিয় সব মুহূর্ত
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="px-gutter-lg pb-gutter-md flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectScene('opening')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span className="font-body text-label-lg">ফিরে যাও</span>
              </button>
            </div>

            <div className="lace-border-bottom w-full" />
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 3: FLOWERS ("তোমার জন্য ফুল, আমার ভালোবাসা")        */}
        {/* ========================================================= */}
        {activeScene === 'flowers' && (
          <section className="relative flex-1 flex flex-col justify-between p-gutter-lg md:p-gutter-xl bg-velvet-damask">
            <header className="text-center">
              <h1 className="font-headline italic text-headline-lg-mobile md:text-headline-lg text-parchment">
                তোমার জন্য ফুল, আমার ভালোবাসা
              </h1>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-center my-gutter-md max-w-5xl mx-auto w-full">
              {/* Left Speech Bubbles */}
              <div className="flex flex-col gap-gutter-md items-center md:items-end">
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center float-gentle">
                  <p className="font-body text-body-md">
                    আমাকে ভালোবাসার জন্য ধন্যবাদ
                  </p>
                </div>
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center">
                  <p className="font-body text-body-md">
                    তুমি পাশে থাকলেই আমি সবচেয়ে সুখী
                  </p>
                </div>
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center">
                  <p className="font-body text-body-md">
                    একসাথে কাটুক আরও অসংখ্য সকাল
                  </p>
                </div>
              </div>

              {/* Center Rose Bouquet Card with Stylish Cameo Polaroids */}
              <div className="relative bg-parchment text-on-parchment p-gutter-md rounded-lg shadow-2xl border border-[#D4AF37]/50 flex flex-col items-center">
                {/* Top-left tilted portrait cameo */}
                <div className="hidden sm:block absolute -top-5 -left-6 -rotate-6 w-20 h-24 rounded-md bg-parchment p-1 shadow-xl border border-[#D4AF37]/60 z-10 overflow-hidden">
                  <ResilientImage
                    src={STITCH_IMAGES.aluBurgundyPortrait}
                    alt="প্রিয় মুখ"
                    className="w-full h-full object-cover rounded-sm"
                  />
                </div>

                {/* Bottom-right tilted lily portrait cameo */}
                <div className="hidden sm:block absolute -bottom-5 -right-6 rotate-6 w-20 h-24 rounded-md bg-parchment p-1 shadow-xl border border-[#D4AF37]/60 z-10 overflow-hidden">
                  <ResilientImage
                    src={STITCH_IMAGES.aluLilyPortrait}
                    alt="লিলি ফুলের সাথে প্রিয় মুহূর্ত"
                    className="w-full h-full object-cover rounded-sm"
                  />
                </div>

                <div className="w-full h-64 rounded-md overflow-hidden relative">
                  <ResilientImage
                    src={STITCH_IMAGES.roseBouquet}
                    alt="নরম গোলাপি গোলাপের তোড়া"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-headline italic text-title-lg text-light-primary mt-gutter-sm">
                  তোমার জন্য হাতে বাছাই করা
                </p>

                {/* Mobile visible strip of the two portraits */}
                <div className="sm:hidden flex items-center justify-center gap-3 mt-3">
                  <div className="w-16 h-20 rounded bg-light-surface p-1 shadow border border-light-outline-variant -rotate-3 overflow-hidden">
                    <ResilientImage
                      src={STITCH_IMAGES.aluBurgundyPortrait}
                      alt="প্রিয় মুখ"
                      className="w-full h-full object-cover rounded-sm"
                    />
                  </div>
                  <div className="w-16 h-20 rounded bg-light-surface p-1 shadow border border-light-outline-variant rotate-3 overflow-hidden">
                    <ResilientImage
                      src={STITCH_IMAGES.aluLilyPortrait}
                      alt="লিলি ফুলের সাথে প্রিয় মুহূর্ত"
                      className="w-full h-full object-cover rounded-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Right Speech Bubbles */}
              <div className="flex flex-col gap-gutter-md items-center md:items-start">
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center">
                  <p className="font-body text-body-md">তোমাকে অনেক ভালোবাসি</p>
                </div>
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center float-gentle">
                  <p className="font-body text-body-md">
                    তোমার কাছেই আমার শান্তির ঠিকানা
                  </p>
                </div>
                <div className="bg-parchment text-on-parchment px-gutter-md py-gutter-sm rounded-xl shadow-md border border-light-outline-variant max-w-xs text-center">
                  <p className="font-body text-body-md">আমার পুরো মনটা শুধুই তোমার</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectScene('hub')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span className="font-body text-label-lg">ফিরে যাও</span>
              </button>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 4: LOVE LETTER ("প্রিয় ভালোবাসা")                    */}
        {/* ========================================================= */}
        {activeScene === 'letter' && (
          <section className="relative flex-1 flex flex-col justify-between bg-velvet-damask">
            <div className="flex-1 flex flex-col items-center justify-center p-gutter-lg md:p-gutter-xl relative z-10">
              <div className="w-full max-w-2xl bg-parchment text-on-parchment rounded-md shadow-2xl border border-light-outline-variant p-gutter-xl relative">
                {/* Decorative hearts row */}
                <div className="flex items-center justify-between mb-gutter-md border-b border-light-outline-variant pb-gutter-sm">
                  <div className="flex items-center gap-gutter-xs text-gingham-red">
                    <span
                      className="material-symbols-outlined text-body-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    ভালোবাসার চিঠি
                  </span>
                  <div className="flex items-center gap-gutter-xs text-gingham-red">
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                    <span
                      className="material-symbols-outlined text-body-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                  </div>
                </div>

                {!isLetterOpen ? (
                  <div className="text-center py-gutter-xl">
                    <span
                      className="material-symbols-outlined text-light-primary text-display-lg mb-gutter-sm"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      mark_email_unread
                    </span>
                    <h2 className="font-headline italic text-headline-md text-light-primary mb-gutter-sm">
                      তোমার জন্য সিল করা একটি চিঠি
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-lg">
                      খামের সিল ভেঙে চিঠিটি পড়তে নিচে চাপ দাও।
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsLetterOpen(true)}
                      className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                    >
                      খাম খোলো
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-gutter-md">
                    <h1 className="font-headline italic text-headline-lg text-light-primary">
                      {state.letterSalutation}
                    </h1>
                    <p className="font-headline italic text-title-lg text-on-parchment max-w-prose mx-auto text-pretty leading-relaxed">
                      {state.letterBody}
                    </p>
                    <div className="pt-gutter-sm flex flex-wrap items-center justify-center gap-gutter-md">
                      <span className="font-headline italic text-title-lg text-light-primary">
                        — চিরকাল তোমারই
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsLetterOpen(false)}
                        className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-highest text-on-parchment border border-light-outline-variant font-body text-label-sm hover:bg-light-surface-container-high transition-colors cursor-pointer"
                      >
                        খাম বন্ধ করো
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-wood-panel px-gutter-lg py-gutter-md flex items-center justify-between border-t border-light-on-primary/15">
              <button
                type="button"
                onClick={() => onSelectScene('hub')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span className="font-body text-label-lg">ফিরে যাও</span>
              </button>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 5: OUR SONG & CAMERA ("এই গানের মতোই সুন্দর")        */}
        {/* ========================================================= */}
        {activeScene === 'music' && (
          <section className="relative flex-1 flex flex-col justify-between bg-velvet-damask">
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center p-gutter-lg md:p-gutter-xl max-w-6xl mx-auto w-full">
              {/* Left Column: Note + Interactive Vinyl Player */}
              <div className="lg:col-span-5 flex flex-col gap-gutter-lg items-center lg:items-start">
                <article className="bg-parchment text-on-parchment p-gutter-lg rounded-md shadow-xl border border-light-outline-variant w-full">
                  <h1 className="font-headline italic text-headline-md text-light-primary mb-gutter-xs">
                    {state.letterSalutation}
                  </h1>
                  <p className="font-body text-body-lg text-on-parchment">
                    এই গানের সুরের মতোই তুমি ভীষণ সুন্দর।
                  </p>
                </article>

                {state.visitorMusicWidgetEnabled ? (
                  <div className="bg-parchment text-on-parchment p-gutter-lg rounded-xl shadow-xl border border-light-outline-variant w-full flex items-center gap-gutter-lg">
                    <div
                      className={`w-24 h-24 rounded-full bg-light-on-surface flex items-center justify-center shrink-0 shadow-lg border-4 border-light-outline relative ${
                        isPlaying ? 'vinyl-spinning' : ''
                      }`}
                    >
                      <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-parchment shadow-inner relative">
                        <ResilientImage
                          src={STITCH_IMAGES.aluLilyPortraitAlt}
                          alt="অ্যালবাম কভার"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-parchment border border-light-primary" />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant block truncate">
                        সাইড এ • {displayTrackLabel}
                      </span>
                      <h2 className="font-headline italic text-title-lg text-light-primary truncate">
                        {state.keepsakeSongTitle}
                      </h2>
                      <div className="mt-gutter-sm flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={onToggleAudio}
                          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span
                            className="material-symbols-outlined text-body-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            {isPlaying ? 'pause' : 'play_arrow'}
                          </span>
                          <span>{isPlaying ? 'গান থামাও' : 'গান চালাও'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-parchment/90 text-on-parchment p-gutter-md rounded-xl border border-light-outline-variant w-full text-center">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      ভিজিটর মিউজিক প্লেয়ারটি বর্তমানে স্টুডিও সেটিংস থেকে বন্ধ রাখা হয়েছে।
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Vintage Camera & 3-Frame Photostrip */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg items-center">
                <div className="relative bg-parchment p-gutter-sm rounded-md shadow-xl border border-light-outline-variant">
                  <div className="hidden sm:block absolute -top-3 -left-3 -rotate-6 w-14 h-16 rounded bg-parchment p-1 shadow-lg border border-[#D4AF37]/50 z-10 overflow-hidden">
                    <ResilientImage
                      src={STITCH_IMAGES.aluLilyPortrait}
                      alt="স্মৃতির ছবি"
                      className="w-full h-full object-cover rounded-sm"
                    />
                  </div>
                  <ResilientImage
                    src={STITCH_IMAGES.vintageCamera}
                    alt="পুরনো আমলের সিলভার ৩৫ মিমি ক্যামেরা"
                    className="w-full h-56 object-cover rounded-sm"
                  />
                  <p className="font-headline italic text-title-lg text-light-primary text-center mt-gutter-xs">
                    বন্দী করা স্মৃতি
                  </p>
                </div>

                {/* 3-Frame Film Photostrip */}
                <div className="bg-parchment p-gutter-sm rounded-sm shadow-2xl border border-[#D4AF37]/50 flex flex-col gap-gutter-xs max-w-xs mx-auto w-full rotate-1 hover:rotate-0 transition-transform duration-200">
                  <div className="w-full h-24 rounded-sm overflow-hidden border border-light-outline-variant/60">
                    <ResilientImage
                      src={STITCH_IMAGES.aluBurgundyPortrait}
                      alt="প্রথম ফ্রেম"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-full h-24 rounded-sm overflow-hidden border border-light-outline-variant/60">
                    <ResilientImage
                      src={STITCH_IMAGES.aluLilyPortrait}
                      alt="দ্বিতীয় ফ্রেম"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-full h-24 rounded-sm overflow-hidden border border-light-outline-variant/60">
                    <ResilientImage
                      src={STITCH_IMAGES.couplePhotoAlu}
                      alt="তৃতীয় ফ্রেম"
                      className="w-full h-full object-cover object-center scale-[1.26]"
                    />
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant text-center pt-1">
                    ১২ • ১০ • চিরদিন
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-wood-panel px-gutter-lg py-gutter-md flex items-center justify-between border-t border-light-on-primary/15">
              <button
                type="button"
                onClick={() => onSelectScene('hub')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span className="font-body text-label-lg">ফিরে যাও</span>
              </button>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 6: SCRAPBOOK ("আমার জীবনের ভালোবাসা")               */}
        {/* ========================================================= */}
        {activeScene === 'scrapbook' && (
          <section className="relative flex-1 flex flex-col justify-between bg-gingham-pattern">
            <div className="lace-border-top w-full" />

            <div className="flex-1 flex flex-col items-center justify-center p-gutter-lg md:p-gutter-xl">
              <div className="bg-parchment/95 text-on-parchment px-gutter-xl py-gutter-sm rounded-xl border border-light-outline-variant shadow-md mb-gutter-lg text-center">
                <h1 className="font-headline italic text-headline-lg text-light-primary">
                  আমার জীবনের ভালোবাসা
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg max-w-6xl w-full items-stretch">
                <article className="relative bg-parchment text-on-parchment p-gutter-md rounded-sm shadow-xl border border-light-outline-variant flex flex-col justify-between -rotate-2 hover:rotate-0 hover:-translate-y-1 transition-all duration-200">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#E9D6D5]/90 border border-[#897171]/30 rotate-2 shadow-xs"
                  />
                  <div className="w-full h-56 rounded-sm overflow-hidden mb-gutter-sm">
                    <ResilientImage
                      src={STITCH_IMAGES.aluBurgundyPortrait}
                      alt="আমার সবচেয়ে প্রিয় হাসি"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-headline italic text-title-lg text-light-primary text-center">
                    আমার সবচেয়ে প্রিয় হাসি
                  </p>
                </article>

                <article className="relative bg-parchment text-on-parchment p-gutter-md rounded-sm shadow-xl border border-light-outline-variant flex flex-col justify-between rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#E9D6D5]/90 border border-[#897171]/30 -rotate-2 shadow-xs"
                  />
                  <div className="w-full h-56 rounded-sm overflow-hidden mb-gutter-sm">
                    <ResilientImage
                      src={STITCH_IMAGES.aluStrip}
                      alt="একসাথে কাটানো মিষ্টি ক্ষণ"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <p className="font-headline italic text-title-lg text-light-primary text-center">
                    মিষ্টি প্রতিটি মুহূর্ত
                  </p>
                </article>

                <article className="relative bg-parchment text-on-parchment p-gutter-md rounded-sm shadow-xl border border-light-outline-variant flex flex-col justify-between -rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#E9D6D5]/90 border border-[#897171]/30 rotate-1 shadow-xs"
                  />
                  <div className="w-full h-56 rounded-sm overflow-hidden mb-gutter-sm">
                    <ResilientImage
                      src={STITCH_IMAGES.aluLilyPortraitAlt}
                      alt="ফুলের মতোই স্নিগ্ধ তুমি"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-headline italic text-title-lg text-light-primary text-center">
                    ফুলের মতোই স্নিগ্ধ তুমি
                  </p>
                </article>

                <article className="relative bg-parchment text-on-parchment p-gutter-md rounded-sm shadow-xl border border-light-outline-variant flex flex-col justify-between rotate-2 hover:rotate-0 hover:-translate-y-1 transition-all duration-200">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#E9D6D5]/90 border border-[#897171]/30 -rotate-1 shadow-xs"
                  />
                  <div className="w-full h-56 rounded-sm overflow-hidden mb-gutter-sm">
                    <ResilientImage
                      src={STITCH_IMAGES.couplePhotoAlu}
                      alt="সবসময় ও চিরকাল"
                      className="w-full h-full object-cover object-center scale-[1.26]"
                    />
                  </div>
                  <p className="font-headline italic text-title-lg text-light-primary text-center">
                    সবসময় ও চিরকাল
                  </p>
                </article>
              </div>
            </div>

            <div className="px-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => onSelectScene('hub')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-on-parchment border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span className="font-body text-label-lg">ফিরে যাও</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRsvpSent(false);
                  setShowWeddingModal(true);
                }}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-parchment text-light-primary border border-light-outline-variant shadow-md hover:bg-light-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  photo_library
                </span>
                <span className="font-body text-label-lg">
                  আমাদের গল্প, গ্যালারি ও সূচি
                </span>
              </button>
            </div>

            <div className="lace-border-bottom w-full" />
          </section>
        )}

        {/* ========================================================= */}
        {/* SCENE 7: PROTECTED ADMIN ACCOUNT VIEW                     */}
        {/* ========================================================= */}
        {activeScene === 'admin' && (
          <section className="relative flex-1 flex flex-col justify-between bg-velvet-damask p-gutter-lg md:p-gutter-xl">
            <div className="max-w-5xl w-full mx-auto space-y-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-parchment text-on-parchment p-gutter-lg rounded-xl border border-light-outline-variant shadow-lg">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    সুরক্ষিত অ্যাডমিন অ্যাকাউন্ট
                  </span>
                  <h1 className="font-headline italic text-headline-md text-light-primary">
                    পেজ কন্টেন্ট এডিটর
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={onOpenBannerStudio}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-brand text-white font-body text-label-lg hover:bg-brand-hover transition-colors cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      tune
                    </span>
                    Banner Studio খুলুন
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectScene('opening')}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-highest text-on-parchment border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-high transition-colors cursor-pointer"
                  >
                    অতিথি হিসেবে দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLockAdmin();
                      onSelectScene('opening');
                    }}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                    লগ আউট
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
                {/* Profile Photo Editor */}
                <div className="lg:col-span-4 bg-parchment text-on-parchment p-gutter-lg rounded-xl border border-light-outline-variant shadow-lg flex flex-col items-center text-center gap-gutter-md">
                  <h2 className="font-headline italic text-title-lg text-light-primary">
                    প্রোফাইল ছবি
                  </h2>
                  <ResilientImage
                    src={state.profileAvatar}
                    alt="বর্তমান প্রোফাইল ছবি"
                    className="w-32 h-32 rounded-full object-cover border-2 border-light-outline-variant shadow-md"
                  />
                  <label
                    htmlFor="admin-photo-input"
                    className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-lg cursor-pointer hover:bg-light-primary-container transition-colors"
                  >
                    নতুন ছবি আপলোড করুন
                  </label>
                  <input
                    id="admin-photo-input"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAdminPhotoUpload}
                  />
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    আপলোড করলে হেডার ও স্মৃতির পাতায় ছবি সাথে সাথে বদলে যাবে।
                  </p>
                </div>

                {/* Dynamic Text & Content Editor */}
                <div className="lg:col-span-8 bg-parchment text-on-parchment p-gutter-lg rounded-xl border border-light-outline-variant shadow-lg space-y-gutter-md">
                  <h2 className="font-headline italic text-title-lg text-light-primary">
                    নাম ও ডায়নামিক লেখা পরিবর্তন
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <div>
                      <label
                        htmlFor="admin-brand-input"
                        className="block font-body text-body-md text-on-parchment mb-gutter-xs"
                      >
                        পেজের নাম
                      </label>
                      <input
                        id="admin-brand-input"
                        type="text"
                        value={draftBrand}
                        onChange={(e) => setDraftBrand(e.target.value)}
                        className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface text-body-md px-3 py-2"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-salutation-input"
                        className="block font-body text-body-md text-on-parchment mb-gutter-xs"
                      >
                        চিঠির সম্বোধন
                      </label>
                      <input
                        id="admin-salutation-input"
                        type="text"
                        value={draftSalutation}
                        onChange={(e) => setDraftSalutation(e.target.value)}
                        className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface text-body-md px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-song-input"
                      className="block font-body text-body-md text-on-parchment mb-gutter-xs"
                    >
                      গানের শিরোনাম
                    </label>
                    <input
                      id="admin-song-input"
                      type="text"
                      value={draftSongTitle}
                      onChange={(e) => setDraftSongTitle(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface text-body-md px-3 py-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-letter-input"
                      className="block font-body text-body-md text-on-parchment mb-gutter-xs"
                    >
                      ভালোবাসার চিঠির মূল বার্তা
                    </label>
                    <textarea
                      id="admin-letter-input"
                      rows={3}
                      value={draftLetterBody}
                      onChange={(e) => setDraftLetterBody(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface text-body-md px-3 py-2"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-gutter-xs">
                    <span className="font-body text-body-md text-light-primary">
                      {adminSaveMsg}
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyAdminChanges}
                      className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                    >
                      পরিবর্তন সেভ করুন
                    </button>
                  </div>
                </div>
              </div>

              {/* Dual Background Photos Editor */}
              <div className="bg-parchment text-on-parchment p-gutter-lg rounded-xl border border-light-outline-variant shadow-lg space-y-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div>
                    <h2 className="font-headline italic text-title-lg text-light-primary">
                      ব্যাকগ্রাউন্ডের দুইটি ছবি পরিবর্তন
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      পেজের বাম ও ডান পাশের ব্যাকগ্রাউন্ড এবং প্রচ্ছদের দুইটি ছবি এখান থেকে পরিবর্তন করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetBackgroundPhotos}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-highest text-on-parchment border border-light-outline-variant font-body text-label-sm hover:bg-light-surface-container-high transition-colors cursor-pointer"
                  >
                    আগের ছবিতে ফিরুন
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {/* Left Background Photo */}
                  <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex items-center gap-gutter-md">
                    <div className="w-24 h-28 rounded-md overflow-hidden border border-light-outline-variant shrink-0">
                      <ResilientImage
                        src={state.backgroundPhotoLeft}
                        alt="বাম পাশের ব্যাকগ্রাউন্ড ছবি"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-gutter-xs">
                      <p className="font-headline italic text-title-lg text-light-primary">
                        বাম পাশের ছবি
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        ভেলভেট ব্যাকগ্রাউন্ড ও প্রথম ফ্রেমে দেখাবে
                      </p>
                      <label
                        htmlFor="admin-bg-left-input"
                        className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm cursor-pointer hover:bg-light-primary-container transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          upload
                        </span>
                        নতুন ছবি দিন
                      </label>
                      <input
                        id="admin-bg-left-input"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleBackgroundPhotoUpload('left', e)}
                      />
                    </div>
                  </div>

                  {/* Right Background Photo */}
                  <div className="p-gutter-md rounded-lg bg-light-surface border border-light-outline-variant flex items-center gap-gutter-md">
                    <div className="w-24 h-28 rounded-md overflow-hidden border border-light-outline-variant shrink-0">
                      <ResilientImage
                        src={state.backgroundPhotoRight}
                        alt="ডান পাশের ব্যাকগ্রাউন্ড ছবি"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-gutter-xs">
                      <p className="font-headline italic text-title-lg text-light-primary">
                        ডান পাশের ছবি
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        ভেলভেট ব্যাকগ্রাউন্ড ও দ্বিতীয় ফ্রেমে দেখাবে
                      </p>
                      <label
                        htmlFor="admin-bg-right-input"
                        className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm cursor-pointer hover:bg-light-primary-container transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-body-md"
                          aria-hidden="true"
                        >
                          upload
                        </span>
                        নতুন ছবি দিন
                      </label>
                      <input
                        id="admin-bg-right-input"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleBackgroundPhotoUpload('right', e)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* PROTECTED ADMIN LOGIN MODAL                               */}
        {/* ========================================================= */}
        {authModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-gutter-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
          >
            <form
              onSubmit={handlePinSubmit}
              className="bg-parchment text-on-parchment rounded-xl border border-light-outline-variant p-gutter-xl max-w-sm w-full shadow-2xl space-y-gutter-md text-center"
            >
              <span
                className="material-symbols-outlined text-light-primary text-display-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                admin_panel_settings
              </span>
              <h2
                id="admin-modal-title"
                className="font-headline italic text-headline-md text-light-primary"
              >
                অ্যাডমিন লগইন
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                কন্টেন্ট এডিট করতে অ্যাডমিন পাসওয়ার্ড লিখুন।
              </p>
              <input
                type="password"
                maxLength={12}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder="পাসওয়ার্ড লিখুন..."
                autoFocus
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface text-center text-body-lg px-3 py-2"
              />
              <p className="text-body-md text-light-error min-h-[20px]">
                {pinError}
              </p>
              <div className="flex items-center justify-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    setPinError('');
                    onCloseAuthModal();
                  }}
                  className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-highest text-on-parchment border border-light-outline-variant font-body text-label-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  আনলক করুন
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* SYNCED WEDDING STORY, SCHEDULE, GALLERY & RSVP MODAL       */}
        {/* ========================================================= */}
        {showWeddingModal && (
          <div
            className="fixed inset-0 z-50 bg-light-scrim/70 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wedding-cms-modal-title"
          >
            <div className="bg-parchment text-on-parchment rounded-xl border border-light-outline-variant max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="sticky top-0 z-10 bg-parchment/95 backdrop-blur border-b border-light-outline-variant px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h2
                    id="wedding-cms-modal-title"
                    className="font-headline italic text-headline-md text-light-primary"
                  >
                    {state.displayName} — {state.heroSubtitle}
                  </h2>
                  <p className="font-label text-xs text-light-on-surface-variant">
                    {state.heroDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWeddingModal(false)}
                  className="px-3 py-1.5 rounded-full bg-light-surface-container-highest text-on-parchment border border-light-outline-variant text-sm hover:bg-light-surface-container-high cursor-pointer"
                >
                  বন্ধ করুন ✕
                </button>
              </div>

              <div className="p-6 space-y-8">
                {/* Love Story */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5">
                    <ResilientImage
                      src={state.storyImg}
                      alt={state.storyHeading}
                      className="w-full h-56 object-cover rounded-lg border border-light-outline-variant shadow-md"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-2">
                    <span className="font-label text-xs text-light-on-surface-variant">
                      Our Story
                    </span>
                    <h3 className="font-headline italic text-headline-md text-light-primary">
                      {state.storyHeading}
                    </h3>
                    <p className="font-body text-body-md text-on-parchment leading-relaxed">
                      {state.storyBody}
                    </p>
                  </div>
                </div>

                {/* Event Schedule */}
                <div className="space-y-3">
                  <h3 className="font-headline italic text-title-lg text-light-primary border-b border-light-outline-variant pb-2">
                    Wedding Weekend Schedule
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {state.schedule.map((ev, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-lg bg-light-surface border border-light-outline-variant space-y-1"
                      >
                        <p className="font-headline italic text-title-lg text-light-primary">
                          {ev.title}
                        </p>
                        <p className="font-label text-xs text-light-on-surface-variant">
                          {ev.time}
                        </p>
                        <p className="font-body text-sm text-on-parchment">
                          {ev.venue}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6-Photo Gallery */}
                <div className="space-y-3">
                  <h3 className="font-headline italic text-title-lg text-light-primary border-b border-light-outline-variant pb-2">
                    Photo Gallery
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {state.gallery.map((item, idx) => (
                      <figure
                        key={idx}
                        className="bg-light-surface p-2 rounded-lg border border-light-outline-variant shadow-sm"
                      >
                        <ResilientImage
                          src={item.src}
                          alt={item.caption}
                          className="w-full h-36 object-cover rounded"
                        />
                        <figcaption className="font-body text-xs text-center text-light-on-surface-variant mt-2 truncate">
                          {item.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>

                {/* RSVP Section */}
                <div className="p-5 rounded-xl bg-light-surface border border-light-outline-variant text-center space-y-3">
                  <p className="font-label text-xs text-light-primary">
                    {state.rsvpDeadline}
                  </p>
                  <p className="font-body text-body-md text-on-parchment">
                    {state.rsvpSubtitle}
                  </p>
                  {rsvpSent ? (
                    <p className="font-body text-sm text-success font-medium">
                      ধন্যবাদ{rsvpGuestName ? `, ${rsvpGuestName}` : ''}! আপনার RSVP নিশ্চিত করা হয়েছে।
                    </p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setRsvpSent(true);
                      }}
                      className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto"
                    >
                      <input
                        type="text"
                        required
                        value={rsvpGuestName}
                        onChange={(e) => setRsvpGuestName(e.target.value)}
                        placeholder="আপনার নাম লিখুন..."
                        className="flex-1 w-full rounded-full border border-light-outline-variant bg-white px-4 py-2 text-sm text-on-parchment"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-full bg-light-primary text-white text-sm font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
                      >
                        উপস্থিত থাকব
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
