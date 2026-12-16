import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ChoiceGrid } from '@/components/keypad';
import { ProgressBar } from '@/components/ui';
import { ShapeCanvasSVG } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  speakVietnamese,
  stopSpeech,
} from '@/engine/audio';
import {
  describeShapeTarget,
  generateShapeGroupingQuestion,
} from '@/engine/generators/shapeGrouping';
import type {
  Question,
  ShapeItem,
  ShapePlayPreference,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { SessionSummary } from './SessionSummary';

interface ShapeGroupingPlayViewProps {
  onBack: () => void;
}

const VARIANT_OPTIONS: ReadonlyArray<{
  value: ShapePlayPreference;
  label: string;
}> = [
  { value: 'mixed', label: 'Hỗn hợp' },
  { value: 'count-direct', label: 'Đếm hình' },
  { value: 'tap-to-basket', label: 'Gom vào giỏ' },
];

export function ShapeGroupingPlayView({ onBack }: ShapeGroupingPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [preference, setPreference] = useState<ShapePlayPreference>('mixed');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<Question>(() =>
    generateShapeGroupingQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
      preference: 'mixed',
    }),
  );

  const [collectedIds, setCollectedIds] = useState<Set<string>>(() => new Set());
  const [basketDone, setBasketDone] = useState(false);
  const [shakingItemId, setShakingItemId] = useState<string | null>(null);
  const [dimNonTarget, setDimNonTarget] = useState(false);

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [eliminatedValues, setEliminatedValues] = useState<Set<number>>(
    () => new Set(),
  );
  const [shakingValue, setShakingValue] = useState<number | null>(null);
  const [correctValue, setCorrectValue] = useState<number | null>(null);

  const [starsEarned, setStarsEarned] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [totalResponseMs, setTotalResponseMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questionStartedAtRef = useRef<number>(Date.now());
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const visual =
    question.visual?.kind === 'shape-grouping' ? question.visual : null;

  const activePrompt =
    visual?.variant === 'tap-to-basket' && basketDone
      ? `Trong giỏ có tất cả mấy ${describeShapeTarget(
          visual.filterMode,
          visual.targetKind,
          visual.targetColor,
        )}?`
      : question.prompt;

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
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!isFinished && settings.speechEnabled) {
      speakVietnamese(activePrompt);
    }
  }, [activePrompt, isFinished, settings.speechEnabled]);

  const startQuestion = (
    nextIdx: number,
    prevQuestion: Question | undefined,
    nextPreference: ShapePlayPreference = preference,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const nextQ = generateShapeGroupingQuestion(latestSettings, {
      questionIndex: nextIdx,
      previousQuestion: prevQuestion,
      skillMetrics: latestMetrics,
      preference: nextPreference,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setCollectedIds(new Set());
    setBasketDone(false);
    setShakingItemId(null);
    setDimNonTarget(false);
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    questionStartedAtRef.current = Date.now();
  };

  const triggerShakeItem = (itemId: string) => {
    setShakingItemId(itemId);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    shakeTimerRef.current = window.setTimeout(() => {
      setShakingItemId(null);
    }, 380);
  };

  const handleTapShape = (item: ShapeItem) => {
    if (!visual || visual.variant !== 'tap-to-basket' || basketDone || isFinished) {
      return;
    }

    if (item.matchesTarget) {
      if (collectedIds.has(item.id)) {
        return;
      }
      if (settings.soundEnabled) {
        playFeedbackTone('correct');
      }

      const nextCollected = new Set(collectedIds);
      nextCollected.add(item.id);
      setCollectedIds(nextCollected);

      if (nextCollected.size >= visual.targetCount) {
        setBasketDone(true);
      }
      return;
    }

    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }
    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);
    triggerShakeItem(item.id);
    if (nextWrong >= 2) {
      setDimNonTarget(true);
    }
  };

  const handleSelectChoice = (value: number) => {
    if (correctValue !== null || isFinished) {
      return;
    }

    if (value === question.correctAnswer) {
      const elapsedMs = Date.now() - questionStartedAtRef.current;
      const isFirstTry = wrongAttempts === 0;

      if (settings.soundEnabled) {
        playFeedbackTone('correct');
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
          completeSession('shape-grouping', {
            totalQuestions: sessionLength,
            firstTryCorrect: nextFirstTry,
          });
          if (useAppStore.getState().settings.soundEnabled) {
            playCelebrationSound();
          }
          setIsFinished(true);
        } else {
          startQuestion(questionIndex + 1, question);
        }
      }, 750);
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
      setDimNonTarget(true);
    }
  };

  const handlePreferenceChange = (nextPref: ShapePlayPreference) => {
    if (nextPref === preference) {
      return;
    }
    setPreference(nextPref);
    if (correctValue === null && !isFinished) {
      startQuestion(questionIndex, undefined, nextPref);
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
    startQuestion(0, undefined, preference);
  };

  if (isFinished) {
    const avgMs =
      sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0;
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Gom nhóm & Đếm hình"
        totalQuestions={sessionLength}
        firstTryCorrect={firstTryCount}
        avgResponseMs={avgMs}
        streakDays={streakDays}
        onPlayAgain={handlePlayAgain}
        onBackHome={onBack}
      />
    );
  }

  const showChoiceGrid =
    visual?.variant === 'count-direct' ||
    (visual?.variant === 'tap-to-basket' && basketDone);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Progress & audio controls */}
      <div className="flex items-center gap-3">
        <ProgressBar
          current={questionIndex + 1}
          total={sessionLength}
          stars={starsEarned}
        />

        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="inline-flex min-h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm active:scale-95"
        >
          {settings.soundEnabled ? (
            <Volume2 className="h-6 w-6 text-amber-600" />
          ) : (
            <VolumeX className="h-6 w-6 text-slate-400" />
          )}
        </button>
      </div>

      {/* Quick variant selector */}
      <div
        className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs"
        role="group"
        aria-label="Chọn kiểu chơi gom nhóm"
      >
        {VARIANT_OPTIONS.map((opt) => {
          const isActive = preference === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handlePreferenceChange(opt.value)}
              className={`min-h-11 flex-1 rounded-xl px-2 text-xs font-bold transition-colors sm:text-sm ${
                isActive
                  ? 'bg-amber-400 text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Prompt row */}
      <div className="flex items-center justify-center gap-2">
        <h2 className="text-center text-lg font-extrabold text-slate-900 sm:text-2xl">
          {activePrompt}
        </h2>
        <button
          type="button"
          onClick={() => speakVietnamese(activePrompt)}
          aria-label="Đọc câu hỏi"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-amber-600 hover:bg-amber-50 active:scale-95"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Interactive SVG Canvas + Basket */}
      {visual && (
        <ShapeCanvasSVG
          visual={visual}
          collectedIds={collectedIds}
          shakingItemId={shakingItemId}
          dimNonTarget={dimNonTarget}
          solved={correctValue !== null}
          interactive={visual.variant === 'tap-to-basket' && !basketDone}
          onTapShape={handleTapShape}
        />
      )}

      {/* 4 large answer buttons */}
      {showChoiceGrid && (
        <ChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          onSelect={handleSelectChoice}
        />
      )}
    </div>
  );
}
