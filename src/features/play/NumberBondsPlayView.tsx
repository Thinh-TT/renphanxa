import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ChoiceGrid } from '@/components/keypad';
import { ProgressBar } from '@/components/ui';
import { TenFrameSVG, type TenFrameVisualState } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  speakVietnamese,
  stopSpeech,
} from '@/engine/audio';
import { generateNumberBondQuestion } from '@/engine/generators/numberBonds';
import type { BondTargetSetting, Question } from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { SessionSummary } from './SessionSummary';

interface NumberBondsPlayViewProps {
  onBack: () => void;
}

const TARGET_OPTIONS: ReadonlyArray<{
  value: BondTargetSetting;
  label: string;
}> = [
  { value: 5, label: 'Mốc 5' },
  { value: 10, label: 'Mốc 10' },
  { value: 20, label: 'Mốc 20' },
];

export function NumberBondsPlayView({ onBack }: NumberBondsPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<Question>(() =>
    generateNumberBondQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
    }),
  );

  const [visualState, setVisualState] = useState<TenFrameVisualState>('normal');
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
      speakVietnamese(question.prompt);
    }
  }, [isFinished, question.id, question.prompt, settings.speechEnabled]);

  const startQuestion = (
    nextIdx: number,
    prevQuestion: Question | undefined,
    overrideTarget?: BondTargetSetting,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const effectiveSettings =
      overrideTarget !== undefined
        ? { ...latestSettings, bondTarget: overrideTarget }
        : latestSettings;

    const nextQ = generateNumberBondQuestion(effectiveSettings, {
      questionIndex: nextIdx,
      previousQuestion: prevQuestion,
      skillMetrics: latestMetrics,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setVisualState('normal');
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    questionStartedAtRef.current = Date.now();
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
      setVisualState('solved');
      recordAnswerMetric(question.skillKey, isFirstTry, elapsedMs);

      const nextFirstTry = firstTryCount + (isFirstTry ? 1 : 0);
      const nextTotalMs =
        totalResponseMs + Math.min(30_000, Math.max(100, elapsedMs));
      setStarsEarned((s) => s + 1);
      setFirstTryCount(nextFirstTry);
      setTotalResponseMs(nextTotalMs);

      advanceTimerRef.current = window.setTimeout(() => {
        if (questionIndex + 1 >= sessionLength) {
          completeSession('number-bonds', {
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
      }, 850);
      return;
    }

    // Wrong answer: 2-step gentle feedback
    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }

    const nextWrongAttempts = wrongAttempts + 1;
    setWrongAttempts(nextWrongAttempts);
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

    if (nextWrongAttempts >= 2) {
      setVisualState('hint');
    }
  };

  const handleQuickTargetChange = (target: BondTargetSetting) => {
    if (settings.bondTarget === target) {
      return;
    }
    updateSettings({ bondTarget: target });
    if (correctValue === null && !isFinished) {
      startQuestion(questionIndex, undefined, target);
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
    startQuestion(0, undefined, latestSettings.bondTarget);
  };

  if (isFinished) {
    const avgMs =
      sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0;
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Ghép tròn 10"
        totalQuestions={sessionLength}
        firstTryCorrect={firstTryCount}
        avgResponseMs={avgMs}
        streakDays={streakDays}
        onPlayAgain={handlePlayAgain}
        onBackHome={onBack}
      />
    );
  }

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
            <Volume2 className="h-6 w-6 text-emerald-600" />
          ) : (
            <VolumeX className="h-6 w-6 text-slate-400" />
          )}
        </button>
      </div>

      {/* Quick bond-target selector */}
      <div
        className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs"
        role="group"
        aria-label="Chọn nhanh mốc tách gộp"
      >
        {TARGET_OPTIONS.map((opt) => {
          const isActive = settings.bondTarget === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleQuickTargetChange(opt.value)}
              className={`min-h-11 flex-1 rounded-xl px-2 text-xs font-bold transition-colors sm:text-sm ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-xs'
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
        <h2 className="text-center text-xl font-extrabold text-slate-900 sm:text-2xl">
          {question.prompt}
        </h2>
        <button
          type="button"
          onClick={() => speakVietnamese(question.prompt)}
          aria-label="Đọc câu hỏi"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-emerald-600 hover:bg-emerald-50 active:scale-95"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Visual Ten-Frame + Number Bond Tree */}
      {question.visual?.kind === 'number-bonds' && (
        <TenFrameSVG visual={question.visual} visualState={visualState} />
      )}

      {/* 4 large answer buttons */}
      <ChoiceGrid
        choices={question.choices}
        eliminatedValues={eliminatedValues}
        shakingValue={shakingValue}
        correctValue={correctValue}
        onSelect={handleSelectChoice}
      />
    </div>
  );
}
