import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { BlendingWheelColumn } from '@/components/visuals/vn/BlendingWheelColumn';
import {
  playPhonicsClip,
  playSpellingThenFluent,
  playSyllableOrBlend,
  preloadPhonicsClips,
  stopPhonicsAudio,
} from '@/engine/phonicsAudio';
import type { VnTone } from '@/engine/types';
import {
  getPhonicsRimeByValue,
  getValidOnsetsForRime,
  PHONICS_RIMES,
  RIME_GROUP_META,
  RIME_GROUP_ORDER,
  type RimeGroupId,
} from '@/engine/vietnamese/phonics';
import {
  composeSyllable,
  getAllowedTonesForRime,
  onsetToAudioId,
  rimeToAudioId,
  syllableToPhonicsAudioId,
  VN_TONE_META,
} from '@/engine/vietnamese/phonology';
import { useAppStore } from '@/store/useAppStore';

interface VnPhonicsWheelPlayViewProps {
  onBack: () => void;
}

export function VnPhonicsWheelPlayView({ onBack }: VnPhonicsWheelPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const wheelExploredRimes = useAppStore((s) => s.wheelExploredRimes);
  const wheelExploredSyllables = useAppStore((s) => s.wheelExploredSyllables);
  const recordWheelExploration = useAppStore((s) => s.recordWheelExploration);

  const [selectedGroup, setSelectedGroup] = useState<RimeGroupId>('open');
  const [selectedRime, setSelectedRime] = useState<string>('a');
  const [selectedTone, setSelectedTone] = useState<VnTone>('ngang');
  const [onsetIndex, setOnsetIndex] = useState<number>(0);

  const hasMountedRef = useRef(false);

  const rimesInGroup = useMemo(
    () => PHONICS_RIMES.filter((r) => r.group === selectedGroup),
    [selectedGroup],
  );

  const validOnsets = useMemo(
    () => getValidOnsetsForRime(selectedRime),
    [selectedRime],
  );

  const allowedTones = useMemo(
    () => getAllowedTonesForRime(selectedRime),
    [selectedRime],
  );

  const safeOnsetIndex = Math.max(0, Math.min(validOnsets.length - 1, onsetIndex));
  const activeOnset = validOnsets[safeOnsetIndex] ?? validOnsets[0]!;
  const activeTone: VnTone = allowedTones.includes(selectedTone)
    ? selectedTone
    : (getPhonicsRimeByValue(selectedRime)?.defaultTone ?? allowedTones[0] ?? 'ngang');

  const composedSyllable = composeSyllable(
    activeOnset.grapheme,
    selectedRime,
    activeTone,
  );

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopPhonicsAudio();
    };
  }, []);

  // Preload onset, rime, tone, and available exact syllable clips for the active rime
  useEffect(() => {
    const clipIds = [
      rimeToAudioId(selectedRime),
      ...validOnsets.map((o) => onsetToAudioId(o.grapheme)),
      ...allowedTones.map((t) => VN_TONE_META[t].audioId),
      ...validOnsets.map((o) =>
        syllableToPhonicsAudioId(o.grapheme, selectedRime, activeTone),
      ),
    ];
    void preloadPhonicsClips(clipIds);
  }, [activeTone, allowedTones, selectedRime, validOnsets]);

  // Speak & record exploration whenever the wheel settles on a new syllable (skip silent auto-play on first mount if disabled)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      recordWheelExploration(selectedRime, composedSyllable);
      return;
    }

    recordWheelExploration(selectedRime, composedSyllable);
    if (settings.soundEnabled) {
      void playSyllableOrBlend(activeOnset.grapheme, selectedRime, activeTone);
    }
  }, [
    activeOnset.grapheme,
    activeTone,
    composedSyllable,
    recordWheelExploration,
    selectedRime,
    settings.soundEnabled,
  ]);

  const handleSelectRime = useCallback((rimeValue: string) => {
    setSelectedRime(rimeValue);
    const nextAllowed = getAllowedTonesForRime(rimeValue);
    setSelectedTone((prev) =>
      nextAllowed.includes(prev)
        ? prev
        : (getPhonicsRimeByValue(rimeValue)?.defaultTone ?? nextAllowed[0] ?? 'ngang'),
    );
    const nextOnsets = getValidOnsetsForRime(rimeValue);
    setOnsetIndex((prev) => Math.min(prev, Math.max(0, nextOnsets.length - 1)));
  }, []);

  const handleSelectGroup = (group: RimeGroupId) => {
    setSelectedGroup(group);
    const first = PHONICS_RIMES.find((r) => r.group === group);
    if (first) {
      handleSelectRime(first.rime);
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopPhonicsAudio();
            onBack();
          }}
          aria-label="Quay lại trang chủ"
          className="clay-btn clay-btn-white inline-flex min-h-14 min-w-14 items-center justify-center rounded-2xl text-[var(--ink-kid)]"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        <div className="clay-card-soft flex items-center gap-2 px-3.5 py-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-sm font-extrabold text-[var(--ink-kid)] sm:text-base">
              Bánh xe Họ vần
            </span>
            <span className="text-[11px] font-bold text-[var(--ink-muted)] tabular-nums">
              Đã ghép {wheelExploredSyllables.length} tiếng ·{' '}
              {wheelExploredRimes.length}/{PHONICS_RIMES.length} vần
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="clay-btn clay-btn-white inline-flex min-h-14 min-w-14 items-center justify-center rounded-2xl text-[var(--ink-kid)]"
        >
          {settings.soundEnabled ? (
            <Volume2 className="h-6 w-6 text-sky-600" />
          ) : (
            <VolumeX className="h-6 w-6 text-slate-400" />
          )}
        </button>
      </header>

      {/* Main 2-column Wheel Stage */}
      <section className="clay-card grid grid-cols-[minmax(108px,0.85fr)_1.35fr] items-center gap-3 p-3.5 sm:gap-5 sm:p-5">
        {/* Left: Scroll-Snap Consonant Wheel */}
        <BlendingWheelColumn
          items={validOnsets}
          selectedIndex={safeOnsetIndex}
          onSelectIndex={setOnsetIndex}
        />

        {/* Right: Fixed Rime Card + Composed Syllable Preview */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => void playPhonicsClip(rimeToAudioId(selectedRime))}
            className="clay-btn flex min-h-[76px] w-full flex-col items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-50 px-3 py-2 text-amber-950 shadow-xs"
          >
            <span className="text-[11px] font-bold uppercase tracking-wide text-amber-700">
              Phần vần cố định
            </span>
            <span className="font-phonics text-4xl font-bold leading-tight sm:text-5xl">
              -{selectedRime}
            </span>
          </button>

          {/* Composed syllable spotlight */}
          <div className="flex w-full flex-col items-center rounded-3xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50 to-white px-3 py-3 text-center shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
              Ghép thành tiếng
            </span>
            <span className="font-phonics my-1 text-5xl font-bold leading-none text-emerald-900 sm:text-6xl">
              {composedSyllable}
            </span>
            <span className="text-xs font-bold text-slate-500">
              {activeOnset.grapheme} + {selectedRime}
              {activeTone !== 'ngang' ? ` + ${VN_TONE_META[activeTone].shortLabel.toLowerCase()}` : ''}
            </span>
          </div>

          {/* Action buttons */}
          <div className="grid w-full grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                void playSyllableOrBlend(
                  activeOnset.grapheme,
                  selectedRime,
                  activeTone,
                )
              }
              className="clay-btn clay-btn-emerald inline-flex min-h-[58px] items-center justify-center gap-1.5 rounded-2xl px-2 text-sm font-extrabold text-white"
            >
              <Volume2 className="h-5 w-5" />
              Đọc trơn
            </button>
            <button
              type="button"
              onClick={() =>
                void playSpellingThenFluent(
                  activeOnset.grapheme,
                  selectedRime,
                  activeTone,
                )
              }
              className="clay-btn clay-btn-amber inline-flex min-h-[58px] items-center justify-center gap-1.5 rounded-2xl px-2 text-sm font-extrabold text-amber-950"
            >
              <Sparkles className="h-5 w-5" />
              Đánh vần
            </button>
          </div>
        </div>
      </section>

      {/* Tone Selector Bar */}
      <section className="clay-card-soft flex flex-col gap-1.5 p-2.5 sm:p-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
            Chọn dấu thanh
          </span>
          {allowedTones.length === 2 && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-700">
              Vần tắc: chỉ sắc / nặng
            </span>
          )}
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {(['ngang', 'sac', 'huyen', 'hoi', 'nga', 'nang'] as const).map((tone) => {
            const meta = VN_TONE_META[tone];
            const isAllowed = allowedTones.includes(tone);
            const isSelected = activeTone === tone;
            return (
              <button
                key={tone}
                type="button"
                disabled={!isAllowed}
                onClick={() => {
                  setSelectedTone(tone);
                  void playPhonicsClip(meta.audioId);
                }}
                className={`clay-btn flex min-h-[56px] flex-col items-center justify-center rounded-xl border-2 px-1 transition ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500 text-white'
                    : isAllowed
                      ? 'border-slate-200 bg-white text-[var(--ink-kid)]'
                      : 'border-slate-100 bg-slate-100/70 text-slate-300 opacity-50'
                }`}
              >
                <span className="font-phonics text-2xl font-bold leading-none">
                  {meta.symbol}
                </span>
                <span className="mt-0.5 text-[10px] font-bold leading-none">
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Rime Group Tabs + 51 Rimes Picker */}
      <section className="clay-card-soft flex flex-col gap-2.5 p-2.5 sm:p-3.5">
        <div className="grid grid-cols-4 gap-1.5">
          {RIME_GROUP_ORDER.map((groupId) => {
            const meta = RIME_GROUP_META[groupId];
            const isActive = selectedGroup === groupId;
            return (
              <button
                key={groupId}
                type="button"
                onClick={() => handleSelectGroup(groupId)}
                className={`clay-btn min-h-[44px] rounded-xl px-1.5 text-xs font-extrabold transition ${
                  isActive
                    ? meta.activeClass
                    : 'bg-white text-[var(--ink-muted)] border border-slate-200'
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {rimesInGroup.map((item) => {
            const isActive = selectedRime === item.rime;
            const explored = wheelExploredRimes.includes(item.rime);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectRime(item.rime)}
                className={`font-phonics relative inline-flex min-h-[52px] min-w-[60px] items-center justify-center rounded-2xl border-2 px-3 text-xl font-bold transition active:scale-95 ${
                  isActive
                    ? 'border-amber-500 bg-amber-400 text-amber-950 shadow-xs'
                    : 'border-slate-200 bg-white text-[var(--ink-kid)]'
                }`}
              >
                {item.rime}
                {explored && (
                  <span
                    aria-label="Đã khám phá"
                    className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white"
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
