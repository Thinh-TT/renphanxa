import { useEffect, useRef, useState } from 'react';
import { PictureChoiceGrid, TextChoiceGrid } from '@/components/keypad';
import { SightReadingCard } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  playVietnameseAudio,
  stopAllAudio,
} from '@/engine/audio';
import { generateVnSightReadingQuestion } from '@/engine/generators/vnSightReading';
import type {
  VnQuestion,
  VnSightFlashMode,
  VnSightPreference,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnSightReadingPlayViewProps {
  onBack: () => void;
}

const VARIANT_OPTIONS: ReadonlyArray<{
  value: VnSightPreference;
  label: string;
}> = [
  { value: 'mixed', label: 'Hỗn hợp' },
  { value: 'picture-to-word', label: 'Hình → Chữ' },
  { value: 'word-to-picture', label: 'Chữ → Hình' },
];

const FLASH_DURATION_MS = 3000;

export function VnSightReadingPlayView({ onBack }: VnSightReadingPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [preference, setPreference] = useState<VnSightPreference>('mixed');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnSightReadingQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
      preference: 'mixed',
    }),
  );

  const [hiddenForFlash, setHiddenForFlash] = useState(false);
  const [flashCycleKey, setFlashCycleKey] = useState(1);

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [eliminatedValues, setEliminatedValues] = useState<Set<string>>(
    () => new Set(),
  );
  const [shakingValue, setShakingValue] = useState<string | null>(null);
  const [correctValue, setCorrectValue] = useState<string | null>(null);

  const [starsEarned, setStarsEarned] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [totalResponseMs, setTotalResponseMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questionStartedAtRef = useRef<number>(Date.now());
  const hideTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const visual =
    question.visual.kind === 'vn-sight-reading' ? question.visual : null;
  const flashMode: VnSightFlashMode = settings.vnSightFlashMode ?? 'always';
  const shouldFlash =
    visual?.variant === 'word-to-picture' && flashMode === 'flash-3s';

  const clearTimers = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    if (
      isFinished ||
      !shouldFlash ||
      hiddenForFlash ||
      correctValue !== null ||
      wrongAttempts >= 2
    ) {
      return;
    }

    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setHiddenForFlash(true);
    }, FLASH_DURATION_MS);

    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [
    correctValue,
    flashCycleKey,
    hiddenForFlash,
    isFinished,
    shouldFlash,
    wrongAttempts,
  ]);

  const speakCurrent = () => {
    if (!visual) return;
    void playVietnameseAudio(visual.audioId, visual.word);
  };

  const startNextQuestion = (
    nextIdx: number,
    prevEntryId: string | undefined,
    nextPref: VnSightPreference = preference,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const nextQ = generateVnSightReadingQuestion(latestSettings, {
      questionIndex: nextIdx,
      previousEntryId: prevEntryId,
      skillMetrics: latestMetrics,
      preference: nextPref,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setHiddenForFlash(false);
    setFlashCycleKey((k) => k + 1);
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    questionStartedAtRef.current = Date.now();
  };

  const handleSelectChoice = (value: string) => {
    if (correctValue !== null || isFinished) {
      return;
    }

    if (value === question.correctAnswer) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setHiddenForFlash(false);

      const elapsedMs = Date.now() - questionStartedAtRef.current;
      const isFirstTry = wrongAttempts === 0;

      if (settings.soundEnabled) {
        playFeedbackTone('correct');
      }
      if (visual) {
        void playVietnameseAudio(visual.audioId, visual.word);
      }

      setCorrectValue(value);
      recordAnswerMetric(question.skillKey, isFirstTry, elapsedMs);

      const nextFirstTry = firstTryCount + (isFirstTry ? 1 : 0);
      const nextTotalMs =
        totalResponseMs + Math.min(30_000, Math.max(100, elapsedMs));
      setStarsEarned((s) => s + 1);
      setFirstTryCount(nextFirstTry);
      setTotalResponseMs(nextTotalMs);

      advanceTimerRef.current = window.setTimeout(() => {
        if (questionIndex + 1 >= sessionLength) {
          completeSession('vn-sight-reading', {
            totalQuestions: sessionLength,
            firstTryCorrect: nextFirstTry,
            starsEarned: sessionLength,
          });
          if (useAppStore.getState().settings.soundEnabled) {
            playCelebrationSound();
          }
          setIsFinished(true);
        } else {
          startNextQuestion(questionIndex + 1, visual?.entryId);
        }
      }, 800);
      return;
    }

    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }

    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    setEliminatedValues((prev) => {
      const next = new Set(prev);
      next.add(value);
      return next;
    });

    setShakingValue(value);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    shakeTimerRef.current = window.setTimeout(() => {
      setShakingValue(null);
    }, 380);

    if (nextWrong >= 2) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setHiddenForFlash(false);
      speakCurrent();
    }
  };

  const handlePreferenceChange = (nextPref: VnSightPreference) => {
    if (nextPref === preference) return;
    setPreference(nextPref);
    if (correctValue === null && !isFinished) {
      startNextQuestion(questionIndex, undefined, nextPref);
    }
  };

  const handleToggleFlashMode = (nextMode: VnSightFlashMode) => {
    updateSettings({ vnSightFlashMode: nextMode });
    setHiddenForFlash(false);
    setFlashCycleKey((k) => k + 1);
  };

  const handlePlayAgain = () => {
    clearTimers();
    const latestSettings = useAppStore.getState().settings;
    setSessionId((id) => id + 1);
    setSessionLength(latestSettings.sessionLength);
    setStarsEarned(0);
    setFirstTryCount(0);
    setTotalResponseMs(0);
    setIsFinished(false);
    startNextQuestion(0, undefined, preference);
  };

  if (isFinished) {
    const avgMs =
      sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0;
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Nhìn nhanh bắt chữ"
        totalQuestions={sessionLength}
        firstTryCorrect={firstTryCount}
        avgResponseMs={avgMs}
        streakDays={streakDays}
        starsAdded={starsEarned}
        onPlayAgain={handlePlayAgain}
        onBackHome={onBack}
      />
    );
  }

  const activeVariantLabel =
    VARIANT_OPTIONS.find((o) => o.value === preference)?.label ?? 'Hỗn hợp';

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <PlayTopBar
        current={questionIndex + 1}
        total={sessionLength}
        stars={starsEarned}
        accent="amber"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={onBack}
        quickOptionLabel={activeVariantLabel}
        quickOptionAriaLabel="Tùy chỉnh nhìn nhanh bắt chữ"
        quickOptionContent={
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Hướng đọc trơn
              </div>
              {VARIANT_OPTIONS.map((opt) => {
                const isActive = preference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handlePreferenceChange(opt.value)}
                    className={`min-h-11 w-full rounded-xl px-3 text-left text-sm font-extrabold transition-colors ${
                      isActive
                        ? 'bg-amber-400 text-amber-950 shadow-xs'
                        : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-amber-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Chế độ Chữ → Hình
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleFlashMode('always')}
                  className={`min-h-10 rounded-xl px-2 text-xs font-extrabold ${
                    flashMode === 'always'
                      ? 'bg-amber-400 text-amber-950'
                      : 'bg-slate-50 text-[var(--ink-kid)]'
                  }`}
                >
                  Hiện luôn
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFlashMode('flash-3s')}
                  className={`min-h-10 rounded-xl px-2 text-xs font-extrabold ${
                    flashMode === 'flash-3s'
                      ? 'bg-amber-400 text-amber-950'
                      : 'bg-slate-50 text-[var(--ink-kid)]'
                  }`}
                >
                  Nhìn nhanh 3s
                </button>
              </div>
            </div>
          </div>
        }
      />

      <h2 className="font-display text-center text-lg font-extrabold text-[var(--ink-kid)] sm:text-2xl">
        {question.prompt}
      </h2>

      {visual && (
        <SightReadingCard
          visual={visual}
          hiddenForFlash={hiddenForFlash}
          flashDurationMs={shouldFlash ? FLASH_DURATION_MS : 0}
          flashCycleKey={flashCycleKey}
          solved={correctValue !== null}
          showHint={wrongAttempts >= 2}
          onReplayFlash={() => {
            setHiddenForFlash(false);
            setFlashCycleKey((k) => k + 1);
          }}
          onSpeak={speakCurrent}
        />
      )}

      {visual?.variant === 'word-to-picture' && visual.imageChoices ? (
        <PictureChoiceGrid
          imageChoices={visual.imageChoices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          onSelect={handleSelectChoice}
        />
      ) : (
        <TextChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          columns={2}
          size="md"
          accent="amber"
          onSelect={handleSelectChoice}
        />
      )}
    </div>
  );
}
