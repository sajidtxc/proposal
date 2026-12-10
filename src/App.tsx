import { useCallback, useEffect, useState } from 'react';
import { AdminBannerStudio } from './components/AdminBannerStudio';
import { KeepsakeStage } from './components/KeepsakeStage';
import {
  DEFAULT_APP_STATE,
  SONG_PRESETS,
  loadPersistedState,
  savePersistedState,
  type AppMode,
  type KeepsakeAppState,
  type KeepsakeScene,
} from './types/keepsake';
import { ambientAudio } from './utils/audioEngine';

export default function App() {
  const [mode, setMode] = useState<AppMode>('keepsake');
  const [activeScene, setActiveScene] = useState<KeepsakeScene>('opening');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authRedirectToStudio, setAuthRedirectToStudio] = useState(false);

  const [appState, setAppState] = useState<KeepsakeAppState>(() =>
    loadPersistedState(),
  );
  const [saveStatus, setSaveStatus] = useState<'live' | 'unsaved' | 'saved'>(
    'live',
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(33);

  const activeSong =
    SONG_PRESETS.find((s) => s.id === appState.selectedSongId) ??
    SONG_PRESETS[0];

  const startPlayback = useCallback(
    (freq: number, customUrl: string | null, softFade: boolean) => {
      ambientAudio.start({
        baseFreq: freq,
        customAudioDataUrl: customUrl,
        softFade,
        onProgressTick: () => {
          setAudioProgress((prev) => (prev >= 95 ? 10 : prev + 5));
        },
      });
    },
    [],
  );

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (isPlaying) {
      ambientAudio.stop();
      setIsPlaying(false);
    } else {
      startPlayback(
        activeSong.freq,
        appState.customAudioDataUrl,
        appState.softAutoFadeAudio,
      );
      setIsPlaying(true);
    }
  }, [
    isPlaying,
    activeSong.freq,
    appState.customAudioDataUrl,
    appState.softAutoFadeAudio,
    startPlayback,
  ]);

  const handleSelectSong = useCallback(
    (songId: string) => {
      const song =
        SONG_PRESETS.find((s) => s.id === songId) ?? SONG_PRESETS[0];
      setAppState((prev) => ({
        ...prev,
        selectedSongId: songId,
        customAudioName: null,
        customAudioDataUrl: null,
      }));
      setAudioProgress(10);
      setSaveStatus('unsaved');

      if (isPlaying) {
        startPlayback(song.freq, null, appState.softAutoFadeAudio);
      }
    },
    [isPlaying, appState.softAutoFadeAudio, startPlayback],
  );

  const handleUpdateState = useCallback(
    (
      updater: (prev: KeepsakeAppState) => KeepsakeAppState,
      persistImmediately = false,
    ) => {
      setAppState((prev) => {
        const next = updater(prev);
        if (persistImmediately) {
          savePersistedState(next);
        }
        return next;
      });
      setSaveStatus(persistImmediately ? 'saved' : 'unsaved');
    },
    [],
  );

  const handleSaveAll = useCallback(() => {
    savePersistedState(appState);
    setSaveStatus('saved');
  }, [appState]);

  const handleResetAll = useCallback(() => {
    ambientAudio.stop();
    setIsPlaying(false);
    setAudioProgress(33);
    setAppState(DEFAULT_APP_STATE);
    savePersistedState(DEFAULT_APP_STATE);
    setSaveStatus('live');
  }, []);

  const handleOpenStudio = useCallback(() => {
    if (isAdminUnlocked) {
      setMode('studio');
    } else {
      setMode('keepsake');
      setAuthRedirectToStudio(true);
      setAuthModalOpen(true);
    }
  }, [isAdminUnlocked]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Unified Screen Switcher Bar */}
      <div className="h-11 px-4 sm:px-6 bg-[#231919] text-[#F7EFE2] border-b border-white/10 flex items-center justify-between gap-4 z-40">
        <span className="font-sans-ui text-xs font-medium tracking-wide text-[#F7EFE2]/80 truncate">
          {appState.displayName || 'Ahad & Alu'}
        </span>

        <div
          role="tablist"
          aria-label="Screen Switcher"
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'keepsake'}
            onClick={() => setMode('keepsake')}
            className={`px-3 py-1 rounded-md font-sans-ui text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'keepsake'
                ? 'bg-[#F7EFE2] text-[#3A1818]'
                : 'text-[#F7EFE2]/80 hover:text-white'
            }`}
          >
            Velvet Keepsake
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'studio'}
            onClick={handleOpenStudio}
            className={`px-3 py-1 rounded-md font-sans-ui text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'studio'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#F7EFE2]/80 hover:text-white'
            }`}
          >
            Admin Banner Studio
          </button>
        </div>
      </div>

      {mode === 'keepsake' || !isAdminUnlocked ? (
        <KeepsakeStage
          state={appState}
          activeScene={activeScene}
          onSelectScene={(scene) => {
            if (scene === 'admin' && !isAdminUnlocked) {
              setAuthRedirectToStudio(false);
              setAuthModalOpen(true);
              return;
            }
            setActiveScene(scene);
          }}
          isAdminUnlocked={isAdminUnlocked}
          onUnlockAdmin={() => setIsAdminUnlocked(true)}
          onLockAdmin={() => {
            setIsAdminUnlocked(false);
            setMode('keepsake');
          }}
          onUpdateState={(updater) => handleUpdateState(updater, true)}
          isPlaying={isPlaying}
          onToggleAudio={handleToggleAudio}
          onOpenBannerStudio={handleOpenStudio}
          authModalOpen={authModalOpen}
          authRedirectToStudio={authRedirectToStudio}
          onOpenAuthModal={(redirectToStudio = false) => {
            setAuthRedirectToStudio(redirectToStudio);
            setAuthModalOpen(true);
          }}
          onCloseAuthModal={() => setAuthModalOpen(false)}
        />
      ) : (
        <AdminBannerStudio
          state={appState}
          onUpdateState={handleUpdateState}
          onSaveAll={handleSaveAll}
          onResetAll={handleResetAll}
          saveStatus={saveStatus}
          isPlaying={isPlaying}
          audioProgress={audioProgress}
          onToggleAudio={handleToggleAudio}
          onSelectSong={handleSelectSong}
          onPreviewKeepsake={() => setMode('keepsake')}
        />
      )}
    </div>
  );
}
