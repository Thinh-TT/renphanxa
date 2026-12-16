import { useEffect, useRef, useState } from 'react';
import { Grid2x2, Keyboard, Volume2 } from 'lucide-react';
import { ChoiceGrid, CustomNumPad } from '@/components/keypad';
import { QuickMathCardSVG } from '@/components/visuals';
import { PlayTopBar } from './PlayTopBar';
import {
  playCelebrationSound,
  playFeedbackTone,
  speakVietnamese,
  stopSpeech,
} from '@/engine/audio';
import { generateQuickMathQuestion } from '@/engine/generators/quickMath';
import type {
  NumberRangeSetting,
  Question,
  QuickMathInputMode,
} from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { SessionSummary } from './SessionSummary';

interface QuickMathPlayViewProps {
  onBack: () => void;
}

const RANGE_OPTIONS: ReadonlyArray<{
  value: NumberRangeSetting;
  label: string;
}> = [
  { value: '0-10', label: '0–10' },
  { value: '0-20-no-carry', label: '0–20' },
  { value: '0-20-carry', label: 'Qua 10' },
  { value: '0-100-tens', label: 'Tròn chục' },
];

function buildSpokenExpression(question: Question): string {
  if (question.visual?.kind !== 'quick-math') {
    return question.prompt;
  }
  const { operator, format, left, right, result } = question.visual;
  const opWord = operator === '+' ? 'cộng' : 'trừ';
  if (format === 'standard') {
    return `${left} ${opWord} ${right} bằng mấy?`;
  }
  return `${left} ${opWord} mấy bằng ${result}?`;
}

export function QuickMathPlayView({ onBack }: QuickMathPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [inputMode, setInputMode] = useState<QuickMathInputMode>('choices');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<Question>(() =>
    generateQuickMathQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
    }),
  );

  const [typedValue, setTypedValue] = useState('');
  const [shakeSlot, setShakeSlot] = useState(false);
  const [showHint, setShowHint] = useState(false);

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
      speakVietnamese(buildSpokenExpression(question));
    }
  }, [isFinished, question, settings.speechEnabled]);

  const startQuestion = (
    nextIdx: number,
    prevQuestion: Question | undefined,
    overrideRange?: NumberRangeSetting,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const effectiveSettings =
      overrideRange !== undefined
        ? { ...latestSettings, numberRange: overrideRange }
        : latestSettings;

    const nextQ = generateQuickMathQuestion(effectiveSettings, {
      questionIndex: nextIdx,
      previousQuestion: prevQuestion,
      skillMetrics: latestMetrics,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setTypedValue('');
    setShakeSlot(false);
    setShowHint(false);
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    questionStartedAtRef.current = Date.now();
  };

  const evaluateAnswer = (value: number, viaNumpad: boolean) => {
    if (correctValue !== null || isFinished || Number.isNaN(value)) {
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
          completeSession('quick-math', {
            totalQuestions: sessionLength,
            firstTryCorrect: nextFirstTry,
            starsEarned: sessionLength,
          });
          if (useAppStore.getState().settings.soundEnabled) {
            playCelebrationSound();
          }
          setIsFinished(true);
        } else {
          startQuestion(questionIndex + 1, question);
        }
      }, 720);
      return;
    }

    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }

    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);

    if (viaNumpad) {
      setTypedValue('');
      setShakeSlot(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeSlot(false);
      }, 380);
    } else {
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
    }

    if (nextWrong >= 2) {
      setShowHint(true);
    }
  };

  const handleRangeChange = (range: NumberRangeSetting) => {
    if (settings.numberRange === range) {
      return;
    }
    updateSettings({ numberRange: range });
    if (correctValue === null && !isFinished) {
      startQuestion(questionIndex, undefined, range);
    }
  };

  const handleInputModeChange = (mode: QuickMathInputMode) => {
    setInputMode(mode);
    setTypedValue('');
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
    startQuestion(0, undefined, latestSettings.numberRange);
  };

  if (isFinished) {
    const avgMs =
      sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0;
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Phản xạ cộng trừ"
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

  const activeRangeLabel =
    RANGE_OPTIONS.find((o) => o.value === settings.numberRange)?.label ?? '0–10';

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
        quickOptionLabel={activeRangeLabel}
        quickOptionAriaLabel="Chọn nhanh dải số và kiểu nhập"
        quickOptionContent={
          <div className="flex flex-col gap-3">
            <div>
              <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Phạm vi số
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {RANGE_OPTIONS.map((opt) => {
                  const isActive = settings.numberRange === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleRangeChange(opt.value)}
                      className={`min-h-11 rounded-xl px-2.5 text-xs font-extrabold transition-colors sm:text-sm ${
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
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Kiểu nhập đáp án
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleInputModeChange('choices')}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-extrabold transition-colors ${
                    inputMode === 'choices'
                      ? 'bg-[var(--ink-kid)] text-white shadow-xs'
                      : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-slate-100'
                  }`}
                >
                  <Grid2x2 className="h-4 w-4" />
                  4 đáp án
                </button>
                <button
                  type="button"
                  onClick={() => handleInputModeChange('numpad')}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-extrabold transition-colors ${
                    inputMode === 'numpad'
                      ? 'bg-[var(--ink-kid)] text-white shadow-xs'
                      : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-slate-100'
                  }`}
                >
                  <Keyboard className="h-4 w-4" />
                  Bàn phím
                </button>
              </div>
            </div>
          </div>
        }
      />

      {/* Prompt + Read aloud */}
      <div className="flex items-center justify-center gap-2">
        <h2 className="font-display text-center text-lg font-extrabold text-[var(--ink-kid)] sm:text-xl">
          Tính nhanh kết quả
        </h2>
        <button
          type="button"
          onClick={() => speakVietnamese(buildSpokenExpression(question))}
          aria-label="Đọc phép tính"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-violet-600 hover:bg-violet-50 active:scale-95"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Expression Card + Ten-Frame Hint */}
      {question.visual?.kind === 'quick-math' && (
        <QuickMathCardSVG
          visual={question.visual}
          inputMode={inputMode}
          typedValue={typedValue}
          shakeAnswerSlot={shakeSlot}
          showHint={showHint}
          solved={correctValue !== null}
        />
      )}

      {/* Input method */}
      {inputMode === 'choices' ? (
        <ChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          accent="violet"
          onSelect={(val) => evaluateAnswer(val, false)}
        />
      ) : (
        <div className="mx-auto w-full max-w-sm">
          <CustomNumPad
            value={typedValue}
            maxLength={3}
            onChange={setTypedValue}
            submitDisabled={correctValue !== null}
            onSubmit={() => {
              const parsed = Number.parseInt(typedValue, 10);
              evaluateAnswer(parsed, true);
            }}
          />
        </div>
      )}
    </div>
  );
}
