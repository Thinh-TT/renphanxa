import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { TextChoiceGrid } from '@/components/keypad';
import { SentenceCard } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  playVietnameseAudio,
  stopAllAudio,
} from '@/engine/audio';
import { generateVnSentenceQuestion } from '@/engine/generators/vnSentence';
import type {
  VnLevelSetting,
  VnQuestion,
  VnSentencePreference,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnSentencePlayViewProps {
  onBack: () => void;
}

const VARIANT_OPTIONS: ReadonlyArray<{
  value: VnSentencePreference;
  label: string;
}> = [
  { value: 'mixed', label: 'Hỗn hợp' },
  { value: 'order-words', label: 'Xếp câu' },
  { value: 'cloze-reading', label: 'Điền từ vào câu' },
];

const LEVEL_OPTIONS: ReadonlyArray<{
  value: VnLevelSetting;
  label: string;
}> = [
  { value: 'hk1-early', label: 'Đầu HK1' },
  { value: 'hk1-mid', label: 'Giữa HK1' },
  { value: 'hk1-late', label: 'Cuối HK1' },
];

export function VnSentencePlayView({ onBack }: VnSentencePlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [preference, setPreference] = useState<VnSentencePreference>('mixed');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnSentenceQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
      preference: 'mixed',
    }),
  );

  // Order-words state
  const [placedIndices, setPlacedIndices] = useState<number[]>([]);
  const [lockedFirstSlot, setLockedFirstSlot] = useState(false);
  const [shakingTray, setShakingTray] = useState(false);

  // Cloze state & shared result state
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
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const visual =
    question.visual.kind === 'vn-sentence' ? question.visual : null;

  const clearTimers = () => {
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

  const speakCurrent = () => {
    if (!visual) return;
    const text =
      visual.variant === 'order-words'
        ? question.correctAnswer
        : `${visual.beforeBlank ?? ''} ... ${visual.afterBlank ?? ''}`;
    void playVietnameseAudio(visual.audioId, text);
  };

  const startNextQuestion = (
    nextIdx: number,
    prevEntryId: string | undefined,
    nextPref: VnSentencePreference = preference,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const nextQ = generateVnSentenceQuestion(latestSettings, {
      questionIndex: nextIdx,
      previousEntryId: prevEntryId,
      skillMetrics: latestMetrics,
      preference: nextPref,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setPlacedIndices([]);
    setLockedFirstSlot(false);
    setShakingTray(false);
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    questionStartedAtRef.current = Date.now();
  };

  const finishCorrect = (displayValue: string) => {
    const elapsedMs = Date.now() - questionStartedAtRef.current;
    const isFirstTry = wrongAttempts === 0;

    if (settings.soundEnabled) {
      playFeedbackTone('correct');
    }
    if (visual) {
      const fullSentence =
        visual.variant === 'order-words'
          ? question.correctAnswer
          : `${visual.beforeBlank ?? ''}${displayValue}${visual.afterBlank ?? ''}`;
      void playVietnameseAudio(visual.audioId, fullSentence);
    }

    setCorrectValue(displayValue);
    recordAnswerMetric(question.skillKey, isFirstTry, elapsedMs);

    const nextFirstTry = firstTryCount + (isFirstTry ? 1 : 0);
    const nextTotalMs =
      totalResponseMs + Math.min(30_000, Math.max(100, elapsedMs));
    setStarsEarned((s) => s + 1);
    setFirstTryCount(nextFirstTry);
    setTotalResponseMs(nextTotalMs);

    advanceTimerRef.current = window.setTimeout(() => {
      if (questionIndex + 1 >= sessionLength) {
        completeSession('vn-sentence', {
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
    }, 900);
  };

  const handleSelectCloze = (value: string) => {
    if (correctValue !== null || isFinished) return;
    if (value === question.correctAnswer) {
      finishCorrect(value);
      return;
    }

    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }
    setWrongAttempts((w) => w + 1);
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
  };

  const handleAddToken = (tokenIdx: number) => {
    if (correctValue !== null || isFinished) return;
    if (placedIndices.includes(tokenIdx)) return;
    setPlacedIndices((prev) => [...prev, tokenIdx]);
  };

  const handleRemovePlaced = (trayPos: number) => {
    if (correctValue !== null || isFinished) return;
    if (lockedFirstSlot && trayPos === 0) return;
    setPlacedIndices((prev) => prev.filter((_, idx) => idx !== trayPos));
  };

  const handleResetTray = () => {
    if (correctValue !== null || isFinished) return;
    if (lockedFirstSlot && placedIndices.length > 0) {
      setPlacedIndices([placedIndices[0]!]);
    } else {
      setPlacedIndices([]);
    }
  };

  const handleCheckOrder = () => {
    if (!visual || visual.variant !== 'order-words' || correctValue !== null) {
      return;
    }
    const scrambled = visual.scrambledTokens ?? [];
    const accepted = visual.acceptedOrders ?? [];
    if (placedIndices.length < scrambled.length) {
      return;
    }

    const assembled = placedIndices.map((idx) => scrambled[idx] ?? '');
    const isCorrect = accepted.some(
      (order) => order.join(' ') === assembled.join(' '),
    );

    if (isCorrect) {
      finishCorrect(assembled.join(' '));
      return;
    }

    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }

    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    setShakingTray(true);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    shakeTimerRef.current = window.setTimeout(() => {
      setShakingTray(false);
    }, 400);

    if (nextWrong >= 2) {
      // Lock the capitalized first token into slot 0 as visual hint
      const firstExpected = accepted[0]?.[0];
      const firstIdx = firstExpected ? scrambled.indexOf(firstExpected) : -1;
      if (firstIdx >= 0) {
        setLockedFirstSlot(true);
        setPlacedIndices([firstIdx]);
      } else {
        setPlacedIndices([]);
      }
    } else {
      setPlacedIndices([]);
    }
  };

  const handlePreferenceChange = (nextPref: VnSentencePreference) => {
    if (nextPref === preference) return;
    setPreference(nextPref);
    if (correctValue === null && !isFinished) {
      startNextQuestion(questionIndex, undefined, nextPref);
    }
  };

  const handleLevelChange = (nextLevel: VnLevelSetting) => {
    if ((settings.vnLevel ?? 'hk1-mid') === nextLevel) return;
    updateSettings({ vnLevel: nextLevel });
    if (correctValue === null && !isFinished) {
      window.setTimeout(() => startNextQuestion(questionIndex, undefined), 0);
    }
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
        modeTitle="Xếp câu & Đọc hiểu"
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
  const currentLevel = settings.vnLevel ?? 'hk1-mid';
  const scrambled = visual?.scrambledTokens ?? [];
  const allPlaced =
    visual?.variant === 'order-words' &&
    scrambled.length > 0 &&
    placedIndices.length === scrambled.length;

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <PlayTopBar
        current={questionIndex + 1}
        total={sessionLength}
        stars={starsEarned}
        accent="violet"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={onBack}
        quickOptionLabel={activeVariantLabel}
        quickOptionAriaLabel="Tùy chỉnh xếp câu"
        quickOptionContent={
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Dạng bài câu ngắn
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
                        ? 'bg-violet-500 text-white shadow-xs'
                        : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-violet-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Trình độ HK1
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LEVEL_OPTIONS.map((lvl) => {
                  const isActive = currentLevel === lvl.value;
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => handleLevelChange(lvl.value)}
                      className={`min-h-10 rounded-xl px-1.5 text-xs font-extrabold transition-colors ${
                        isActive
                          ? 'bg-violet-500 text-white'
                          : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-violet-50'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        }
      />

      <h2 className="font-display text-center text-lg font-extrabold text-[var(--ink-kid)] sm:text-2xl">
        {question.prompt}
      </h2>

      {visual && (
        <SentenceCard
          visual={visual}
          placedIndices={placedIndices}
          lockedFirstSlot={lockedFirstSlot}
          solved={correctValue !== null}
          correctAnswer={question.correctAnswer}
          showHint={wrongAttempts >= 2}
          shakingTray={shakingTray}
          onRemovePlaced={handleRemovePlaced}
          onSpeak={speakCurrent}
        />
      )}

      {visual?.variant === 'order-words' ? (
        <div className="flex flex-col gap-3">
          {/* Scrambled word tokens */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {scrambled.map((token, idx) => {
              const used = placedIndices.includes(idx);
              return (
                <button
                  key={`${token}-${idx}`}
                  type="button"
                  disabled={used || correctValue !== null}
                  onClick={() => handleAddToken(idx)}
                  className={`clay-btn font-display min-h-14 rounded-2xl px-4 text-xl font-extrabold transition-all sm:min-h-16 sm:px-5 sm:text-2xl ${
                    used
                      ? 'border-2 border-slate-200 bg-slate-100 text-slate-300 opacity-50 shadow-none'
                      : 'clay-btn-white text-[var(--ink-kid)] hover:border-violet-300 hover:bg-violet-50/70'
                  }`}
                >
                  {token}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={placedIndices.length === 0 || correctValue !== null}
              onClick={handleResetTray}
              className="clay-btn clay-btn-white font-display flex min-h-14 items-center justify-center gap-1.5 rounded-2xl text-sm font-extrabold text-slate-600 disabled:opacity-50 sm:text-base"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Xếp lại</span>
            </button>

            <button
              type="button"
              disabled={!allPlaced || correctValue !== null}
              onClick={handleCheckOrder}
              className={`clay-btn font-display col-span-2 flex min-h-14 items-center justify-center gap-2 rounded-2xl text-lg font-extrabold ${
                allPlaced
                  ? 'clay-btn-violet text-white'
                  : 'border-2 border-slate-200 bg-slate-100 text-slate-400'
              }`}
            >
              <Check className="h-5 w-5" />
              <span>Kiểm tra</span>
            </button>
          </div>
        </div>
      ) : (
        <TextChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          columns={2}
          size="md"
          accent="violet"
          onSelect={handleSelectCloze}
        />
      )}
    </div>
  );
}
