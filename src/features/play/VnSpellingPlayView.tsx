import { useEffect, useRef, useState } from 'react';
import { TextChoiceGrid } from '@/components/keypad';
import { SpellingCard } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  playVietnameseAudio,
  stopAllAudio,
} from '@/engine/audio';
import {
  generateVnSpellingQuestion,
  type VnSpellingFilter,
} from '@/engine/generators/vnSpelling';
import type { VnQuestion } from '@/engine/types';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnSpellingPlayViewProps {
  onBack: () => void;
}

const FILTER_OPTIONS: ReadonlyArray<{
  value: VnSpellingFilter;
  label: string;
}> = [
  { value: 'enabled', label: 'Tất cả nhóm bật' },
  { value: 'rules-only', label: 'Luật c/k, g/gh, ng/ngh' },
  { value: 'south-only', label: 'Chính tả miền Nam' },
];

export function VnSpellingPlayView({ onBack }: VnSpellingPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [quickFilter, setQuickFilter] = useState<VnSpellingFilter>('enabled');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnSpellingQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
      quickFilter: 'enabled',
    }),
  );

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
    question.visual.kind === 'vn-spelling' ? question.visual : null;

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

  useEffect(() => {
    if (!isFinished && visual && (settings.vnAutoSpeak ?? true)) {
      void playVietnameseAudio(visual.audioId, visual.fullWord);
    }
  }, [isFinished, question.id, settings.vnAutoSpeak, visual]);

  const speakCurrent = () => {
    if (!visual) return;
    void playVietnameseAudio(visual.audioId, visual.fullWord);
  };

  const startNextQuestion = (
    nextIdx: number,
    prevEntryId: string | undefined,
    nextFilter: VnSpellingFilter = quickFilter,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const nextQ = generateVnSpellingQuestion(latestSettings, {
      questionIndex: nextIdx,
      previousEntryId: prevEntryId,
      skillMetrics: latestMetrics,
      quickFilter: nextFilter,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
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
          completeSession('vn-spelling', {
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
      }, 720);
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

    if (nextWrong >= 2 && visual) {
      void playVietnameseAudio(visual.audioId, visual.fullWord);
    }
  };

  const handleFilterChange = (nextFilter: VnSpellingFilter) => {
    if (nextFilter === quickFilter) return;
    setQuickFilter(nextFilter);
    if (correctValue === null && !isFinished) {
      startNextQuestion(questionIndex, undefined, nextFilter);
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
    startNextQuestion(0, undefined, quickFilter);
  };

  if (isFinished) {
    const avgMs =
      sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0;
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Thám tử chính tả"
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

  const activeFilterLabel =
    FILTER_OPTIONS.find((o) => o.value === quickFilter)?.label ?? 'Tất cả';

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <PlayTopBar
        current={questionIndex + 1}
        total={sessionLength}
        stars={starsEarned}
        accent="teal"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={onBack}
        quickOptionLabel={activeFilterLabel}
        quickOptionAriaLabel="Chọn nhóm chính tả"
        quickOptionContent={
          <div className="flex flex-col gap-2">
            <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
              Nhóm bài chính tả
            </div>
            <div className="flex flex-col gap-1.5">
              {FILTER_OPTIONS.map((opt) => {
                const isActive = quickFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleFilterChange(opt.value)}
                    className={`min-h-11 w-full rounded-xl px-3 text-left text-sm font-extrabold transition-colors ${
                      isActive
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-teal-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      <h2 className="font-display text-center text-lg font-extrabold text-[var(--ink-kid)] sm:text-2xl">
        Chọn chữ đúng để điền vào chỗ trống nhé!
      </h2>

      {visual && (
        <SpellingCard
          visual={visual}
          solved={correctValue !== null}
          correctOption={question.correctAnswer}
          showHint={wrongAttempts >= 2}
          onSpeak={speakCurrent}
        />
      )}

      <TextChoiceGrid
        choices={question.choices}
        eliminatedValues={eliminatedValues}
        shakingValue={shakingValue}
        correctValue={correctValue}
        columns={2}
        size="lg"
        accent="teal"
        onSelect={handleSelectChoice}
      />
    </div>
  );
}
