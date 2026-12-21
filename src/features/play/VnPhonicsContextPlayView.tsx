import { useCallback, useEffect, useRef, useState } from 'react';
import { PhonicsContextCard } from '@/components/visuals/vn/PhonicsContextCard';
import { playCelebrationSound, playFeedbackTone } from '@/engine/audio';
import { generateVnPhonicsContextQuestion } from '@/engine/generators/vnPhonicsContext';
import {
  playSpellingThenFluent,
  playSyllableOrBlend,
  preloadPhonicsClips,
  stopPhonicsAudio,
} from '@/engine/phonicsAudio';
import type {
  PhonicsChoiceItem,
  PhonicsReadingMode,
  VnLevelSetting,
  VnQuestion,
} from '@/engine/types';
import { onsetToAudioId, rimeToAudioId, VN_TONE_META } from '@/engine/vietnamese/phonology';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnPhonicsContextPlayViewProps {
  onBack: () => void;
}

const LEVEL_OPTIONS: ReadonlyArray<{ value: VnLevelSetting; label: string }> = [
  { value: 'hk1-early', label: 'Đầu HK1' },
  { value: 'hk1-mid', label: 'Giữa HK1' },
  { value: 'hk1-late', label: 'Cuối HK1' },
];

export function VnPhonicsContextPlayView({
  onBack,
}: VnPhonicsContextPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const readingMode: PhonicsReadingMode =
    settings.phonicsReadingMode ?? 'spelling';

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength] = useState(settings.sessionLength);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnPhonicsContextQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
    }),
  );

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [eliminatedSyllables, setEliminatedSyllables] = useState<Set<string>>(
    () => new Set(),
  );
  const [shakingSyllable, setShakingSyllable] = useState<string | null>(null);
  const [lastWrongWord, setLastWrongWord] = useState<string | null>(null);
  const [correctSyllable, setCorrectSyllable] = useState<string | null>(null);

  const [starsEarned, setStarsEarned] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [totalResponseMs, setTotalResponseMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questionStartedAtRef = useRef<number>(Date.now());
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const lastAutoSpokenQuestionIdRef = useRef<string>('');

  const visual =
    question.visual.kind === 'vn-phonics-context' ? question.visual : null;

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
      stopPhonicsAudio();
    };
  }, []);

  const speakPrompt = useCallback(
    (modeOverride?: PhonicsReadingMode) => {
      if (!visual) {
        return;
      }
      const mode = modeOverride ?? readingMode;
      const { target } = visual;
      if (mode === 'spelling') {
        void playSpellingThenFluent(target.onset, target.rime, target.tone, [
          target.audioId,
        ]);
      } else {
        void playSyllableOrBlend(target.onset, target.rime, target.tone, [
          target.audioId,
          visual.wordAudioId,
        ]);
      }
    },
    [readingMode, visual],
  );

  useEffect(() => {
    if (isFinished || !visual) {
      return;
    }
    const clipsToPreload = [
      visual.wordAudioId,
      visual.target.audioId,
      ...visual.options.flatMap((opt) => [
        opt.audioId,
        onsetToAudioId(opt.onset),
        rimeToAudioId(opt.rime),
        VN_TONE_META[opt.tone].audioId,
      ]),
    ];
    void preloadPhonicsClips(clipsToPreload);

    if (
      (settings.vnAutoSpeak ?? true) &&
      lastAutoSpokenQuestionIdRef.current !== question.id
    ) {
      lastAutoSpokenQuestionIdRef.current = question.id;
      speakPrompt();
    }
  }, [isFinished, question.id, settings.vnAutoSpeak, speakPrompt, visual]);

  const goToNextQuestion = useCallback(
    (prevEntryId: string, nextIndex: number) => {
      if (nextIndex >= sessionLength) {
        setIsFinished(true);
        if (settings.soundEnabled) {
          playCelebrationSound();
        }
        return;
      }
      const nextQ = generateVnPhonicsContextQuestion(settings, {
        questionIndex: nextIndex,
        prevEntryId,
        skillMetrics,
      });
      setQuestionIndex(nextIndex);
      setQuestion(nextQ);
      setWrongAttempts(0);
      setEliminatedSyllables(new Set());
      setShakingSyllable(null);
      setLastWrongWord(null);
      setCorrectSyllable(null);
      questionStartedAtRef.current = Date.now();
    },
    [sessionLength, settings, skillMetrics],
  );

  const handleChoose = (choice: PhonicsChoiceItem) => {
    if (!visual || correctSyllable !== null) {
      return;
    }

    if (choice.syllable === visual.target.syllable) {
      const responseMs = Math.max(
        250,
        Date.now() - questionStartedAtRef.current,
      );
      const isFirstTry = wrongAttempts === 0;
      setCorrectSyllable(choice.syllable);
      setLastWrongWord(null);
      setStarsEarned((s) => s + 1);
      setTotalResponseMs((t) => t + responseMs);
      if (isFirstTry) {
        setFirstTryCount((c) => c + 1);
      }
      recordAnswerMetric(question.skillKey, isFirstTry, responseMs);

      if (settings.soundEnabled) {
        playFeedbackTone('correct');
      }
      void playSyllableOrBlend(choice.onset, choice.rime, choice.tone, [
        choice.audioId,
        visual.wordAudioId,
      ]);

      const nextIndex = questionIndex + 1;
      if (nextIndex >= sessionLength) {
        completeSession('vn-phonics-context', {
          totalQuestions: sessionLength,
          firstTryCorrect: firstTryCount + (isFirstTry ? 1 : 0),
          starsEarned: starsEarned + 1,
        });
      }

      advanceTimerRef.current = window.setTimeout(() => {
        goToNextQuestion(visual.entryId, nextIndex);
      }, 1350);
    } else {
      // Gentle feedback: read aloud the exact wrong syllable the child tapped!
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setLastWrongWord(choice.syllable);
      setShakingSyllable(choice.syllable);
      setEliminatedSyllables((prev) => {
        const next = new Set(prev);
        next.add(choice.syllable);
        return next;
      });

      if (settings.soundEnabled) {
        playFeedbackTone('wrong');
      }
      void playSyllableOrBlend(choice.onset, choice.rime, choice.tone, [
        choice.audioId,
      ]);

      shakeTimerRef.current = window.setTimeout(() => {
        setShakingSyllable(null);
      }, 450);
    }
  };

  const handleChangeReadingMode = (nextMode: PhonicsReadingMode) => {
    updateSettings({ phonicsReadingMode: nextMode });
    speakPrompt(nextMode);
  };

  const handleRestart = () => {
    lastAutoSpokenQuestionIdRef.current = '';
    clearTimers();
    stopPhonicsAudio();
    setSessionId((s) => s + 1);
    setQuestionIndex(0);
    setQuestion(
      generateVnPhonicsContextQuestion(settings, {
        questionIndex: 0,
        skillMetrics,
      }),
    );
    setWrongAttempts(0);
    setEliminatedSyllables(new Set());
    setShakingSyllable(null);
    setLastWrongWord(null);
    setCorrectSyllable(null);
    setStarsEarned(0);
    setFirstTryCount(0);
    setTotalResponseMs(0);
    setIsFinished(false);
    questionStartedAtRef.current = Date.now();
  };

  if (isFinished) {
    return (
      <SessionSummary
        key={sessionId}
        modeTitle="Nghe – Nhìn gắn ngữ cảnh"
        totalQuestions={sessionLength}
        firstTryCorrect={firstTryCount}
        avgResponseMs={
          sessionLength > 0 ? Math.round(totalResponseMs / sessionLength) : 0
        }
        streakDays={streakDays}
        starsAdded={starsEarned}
        onPlayAgain={handleRestart}
        onBackHome={onBack}
      />
    );
  }

  const activeLevel: VnLevelSetting = settings.vnLevel ?? 'hk1-mid';
  const activeLevelLabel =
    LEVEL_OPTIONS.find((l) => l.value === activeLevel)?.label ?? 'Giữa HK1';

  return (
    <div className="flex flex-col gap-3.5 sm:gap-5">
      <PlayTopBar
        current={questionIndex + (correctSyllable ? 1 : 0)}
        total={sessionLength}
        stars={starsEarned}
        accent="violet"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={() => {
          clearTimers();
          stopPhonicsAudio();
          onBack();
        }}
        quickOptionLabel={activeLevelLabel}
        quickOptionContent={
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
              Trình độ từ vựng
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateSettings({ vnLevel: opt.value })}
                  className={`min-h-11 rounded-xl px-2 text-xs font-extrabold transition ${
                    activeLevel === opt.value
                      ? 'bg-violet-500 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {visual && (
        <>
          <PhonicsContextCard
            visual={visual}
            readingMode={readingMode}
            onChangeReadingMode={handleChangeReadingMode}
            onSpeak={() => speakPrompt()}
            lastWrongWord={lastWrongWord}
            showHint={wrongAttempts >= 2}
            isSolved={correctSyllable !== null}
          />

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {visual.options.map((choice) => {
              const isCorrect = correctSyllable === choice.syllable;
              const isShaking = shakingSyllable === choice.syllable;
              const isEliminated =
                eliminatedSyllables.has(choice.syllable) && !isCorrect;

              return (
                <button
                  key={choice.syllable}
                  type="button"
                  disabled={correctSyllable !== null}
                  onClick={() => handleChoose(choice)}
                  className={`clay-btn font-phonics flex min-h-[82px] select-none items-center justify-center rounded-3xl border-2 px-4 text-4xl font-bold transition sm:min-h-[96px] sm:text-5xl ${
                    isCorrect
                      ? 'animate-pop-celebrate clay-btn-emerald text-white'
                      : isShaking
                        ? 'animate-gentle-shake border-rose-400 bg-rose-50 text-rose-700'
                        : isEliminated
                          ? 'border-rose-200 bg-rose-50/60 text-rose-400'
                          : 'clay-btn-white text-[var(--ink-kid)]'
                  }`}
                >
                  {choice.syllable}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
