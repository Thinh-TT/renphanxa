import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DraggablePhonicsTile,
} from '@/components/visuals/vn/DraggablePhonicsTile';
import { PhonicsTileBoard } from '@/components/visuals/vn/PhonicsTileBoard';
import { playCelebrationSound, playFeedbackTone } from '@/engine/audio';
import { generateVnPhonicsTilesQuestion } from '@/engine/generators/vnPhonicsTiles';
import {
  playPhonicsClip,
  playSpellingThenFluent,
  playSyllableOrBlend,
  preloadPhonicsClips,
  stopPhonicsAudio,
} from '@/engine/phonicsAudio';
import type {
  VnLevelSetting,
  VnQuestion,
  VnTone,
} from '@/engine/types';
import {
  onsetToAudioId,
  rimeToAudioId,
  VN_TONE_META,
} from '@/engine/vietnamese/phonology';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnPhonicsTilesPlayViewProps {
  onBack: () => void;
}

const LEVEL_OPTIONS: ReadonlyArray<{ value: VnLevelSetting; label: string }> = [
  { value: 'hk1-early', label: 'Đầu HK1' },
  { value: 'hk1-mid', label: 'Giữa HK1' },
  { value: 'hk1-late', label: 'Cuối HK1' },
];

export function VnPhonicsTilesPlayView({ onBack }: VnPhonicsTilesPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength] = useState(settings.sessionLength);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnPhonicsTilesQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
    }),
  );

  const [chosenOnset, setChosenOnset] = useState<string | null>(null);
  const [chosenRime, setChosenRime] = useState<string | null>(null);
  const [chosenTone, setChosenTone] = useState<VnTone | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [shakeSlots, setShakeSlots] = useState(false);
  const [isSolved, setIsSolved] = useState(false);

  const [starsEarned, setStarsEarned] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [totalResponseMs, setTotalResponseMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questionStartedAtRef = useRef<number>(Date.now());
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const evalTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const activeQuestionIdRef = useRef<string>(question.id);
  activeQuestionIdRef.current = question.id;
  const lastEvaluatedComboRef = useRef<string>('');
  const wrongAttemptsRef = useRef<number>(0);

  const visual =
    question.visual.kind === 'vn-phonics-tiles' ? question.visual : null;

  const clearTimers = () => {
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (evalTimerRef.current !== null) {
      window.clearTimeout(evalTimerRef.current);
      evalTimerRef.current = null;
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeQuestionIdRef.current = '';
      clearTimers();
      stopPhonicsAudio();
    };
  }, []);

  // Preload all clip IDs for the active question and optionally speak the target
  useEffect(() => {
    if (isFinished || !visual) {
      return;
    }
    const clipsToPreload = [
      visual.phonicsAudioId,
      visual.targetAudioId,
      visual.audioId,
      ...visual.onsetPool.map((o) => onsetToAudioId(o)),
      ...visual.rimePool.map((r) => rimeToAudioId(r)),
      ...visual.tonePool.map((t) => VN_TONE_META[t].audioId),
    ];
    void preloadPhonicsClips(clipsToPreload);

    if (settings.vnAutoSpeak ?? true) {
      void playSyllableOrBlend(visual.onset, visual.rime, visual.tone, [
        visual.phonicsAudioId,
        visual.targetAudioId,
      ]);
    }
  }, [isFinished, question.id, settings.vnAutoSpeak, visual]);

  const speakTarget = useCallback(() => {
    if (!visual) {
      return;
    }
    void playSyllableOrBlend(visual.onset, visual.rime, visual.tone, [
      visual.phonicsAudioId,
      visual.targetAudioId,
    ]);
  }, [visual]);

  const goToNextQuestion = useCallback(
    (prevEntryId: string, nextIndex: number) => {
      if (nextIndex >= sessionLength) {
        setIsFinished(true);
        if (settings.soundEnabled) {
          playCelebrationSound();
        }
        return;
      }

      const nextQ = generateVnPhonicsTilesQuestion(settings, {
        questionIndex: nextIndex,
        prevEntryId,
        skillMetrics,
      });
      setQuestionIndex(nextIndex);
      setQuestion(nextQ);
      setChosenOnset(null);
      setChosenRime(null);
      setChosenTone(null);
      setWrongAttempts(0);
      wrongAttemptsRef.current = 0;
      lastEvaluatedComboRef.current = '';
      setShakeSlots(false);
      setIsSolved(false);
      questionStartedAtRef.current = Date.now();
    },
    [sessionLength, settings, skillMetrics],
  );

  // Auto-evaluate once all 3 slots are filled
  useEffect(() => {
    if (
      isSolved ||
      isFinished ||
      !visual ||
      chosenOnset === null ||
      chosenRime === null ||
      chosenTone === null
    ) {
      return;
    }

    const comboKey = `${question.id}|${chosenOnset}|${chosenRime}|${chosenTone}`;
    if (comboKey === lastEvaluatedComboRef.current) {
      return;
    }

    evalTimerRef.current = window.setTimeout(() => {
      if (comboKey === lastEvaluatedComboRef.current) {
        return;
      }
      lastEvaluatedComboRef.current = comboKey;

      const onsetOk = chosenOnset === visual.onset;
      const rimeOk = chosenRime === visual.rime;
      const toneOk = chosenTone === visual.tone;

      if (onsetOk && rimeOk && toneOk) {
        const responseMs = Math.max(
          250,
          Date.now() - questionStartedAtRef.current,
        );
        const isFirstTry = wrongAttemptsRef.current === 0;
        setIsSolved(true);
        setStarsEarned((s) => s + 1);
        setTotalResponseMs((t) => t + responseMs);
        if (isFirstTry) {
          setFirstTryCount((c) => c + 1);
        }
        recordAnswerMetric(question.skillKey, isFirstTry, responseMs);

        if (settings.soundEnabled) {
          playFeedbackTone('correct');
        }
        const solvedQuestionId = question.id;
        const nextIndex = questionIndex + 1;
        if (nextIndex >= sessionLength) {
          completeSession('vn-phonics-tiles', {
            totalQuestions: sessionLength,
            firstTryCorrect: firstTryCount + (isFirstTry ? 1 : 0),
            starsEarned: starsEarned + 1,
          });
        }

        // Wait until the full spelling + fluent pronunciation finishes before advancing
        void playSpellingThenFluent(visual.onset, visual.rime, visual.tone, [
          visual.phonicsAudioId,
          visual.targetAudioId,
        ]).finally(() => {
          if (
            !mountedRef.current ||
            activeQuestionIdRef.current !== solvedQuestionId
          ) {
            return;
          }
          advanceTimerRef.current = window.setTimeout(() => {
            if (
              !mountedRef.current ||
              activeQuestionIdRef.current !== solvedQuestionId
            ) {
              return;
            }
            goToNextQuestion(visual.entryId, nextIndex);
          }, 450);
        });
      } else {
        const nextWrong = wrongAttemptsRef.current + 1;
        wrongAttemptsRef.current = nextWrong;
        setWrongAttempts(nextWrong);
        setShakeSlots(true);
        if (settings.soundEnabled) {
          playFeedbackTone('wrong');
        }
        if (nextWrong >= 2) {
          void playSpellingThenFluent(visual.onset, visual.rime, visual.tone, [
            visual.phonicsAudioId,
            visual.targetAudioId,
          ]);
        }

        shakeTimerRef.current = window.setTimeout(() => {
          setShakeSlots(false);
        }, 550);
      }
    }, 420);

    return () => {
      if (evalTimerRef.current !== null) {
        window.clearTimeout(evalTimerRef.current);
        evalTimerRef.current = null;
      }
    };
  }, [
    chosenOnset,
    chosenRime,
    chosenTone,
    completeSession,
    firstTryCount,
    goToNextQuestion,
    isFinished,
    isSolved,
    question.id,
    question.skillKey,
    questionIndex,
    recordAnswerMetric,
    sessionLength,
    settings.soundEnabled,
    starsEarned,
    visual,
  ]);

  const handleRestart = () => {
    activeQuestionIdRef.current = '';
    clearTimers();
    stopPhonicsAudio();
    setSessionId((s) => s + 1);
    setQuestionIndex(0);
    setQuestion(
      generateVnPhonicsTilesQuestion(settings, {
        questionIndex: 0,
        skillMetrics,
      }),
    );
    setChosenOnset(null);
    setChosenRime(null);
    setChosenTone(null);
    setWrongAttempts(0);
    wrongAttemptsRef.current = 0;
    lastEvaluatedComboRef.current = '';
    setShakeSlots(false);
    setIsSolved(false);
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
        modeTitle="Ghép mảnh trực quan"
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
    <div className="flex flex-col gap-3 sm:gap-4">
      <PlayTopBar
        current={questionIndex + (isSolved ? 1 : 0)}
        total={sessionLength}
        stars={starsEarned}
        accent="sky"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={() => {
          activeQuestionIdRef.current = '';
          clearTimers();
          stopPhonicsAudio();
          onBack();
        }}
        quickOptionLabel={activeLevelLabel}
        quickOptionContent={
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--ink-muted)]">
              Trình độ đánh vần
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateSettings({ vnLevel: opt.value })}
                  className={`min-h-11 rounded-xl px-2 text-xs font-extrabold transition ${
                    activeLevel === opt.value
                      ? 'bg-sky-500 text-white'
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
          <PhonicsTileBoard
            visual={visual}
            chosenOnset={chosenOnset}
            chosenRime={chosenRime}
            chosenTone={chosenTone}
            isSolved={isSolved}
            shakeSlots={shakeSlots}
            showHint={wrongAttempts >= 2}
            onClearSlot={(slot) => {
              lastEvaluatedComboRef.current = '';
              if (slot === 'onset') setChosenOnset(null);
              if (slot === 'rime') setChosenRime(null);
              if (slot === 'tone') setChosenTone(null);
            }}
            onSpeakTarget={speakTarget}
          />

          {/* Tray: Onsets */}
          <div className="flex flex-col gap-1.5">
            <span className="px-1 text-xs font-extrabold uppercase tracking-wide text-sky-700">
              1. Chọn hoặc kéo Âm đầu
            </span>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {visual.onsetPool.map((onset) => (
                <DraggablePhonicsTile
                  key={`onset-${onset}`}
                  slotType="onset"
                  label={onset}
                  isSelected={chosenOnset === onset}
                  disabled={isSolved}
                  onAudioPreview={() => {
                    void playPhonicsClip(onsetToAudioId(onset));
                  }}
                  onSnap={() => setChosenOnset(onset)}
                />
              ))}
            </div>
          </div>

          {/* Tray: Rimes */}
          <div className="flex flex-col gap-1.5">
            <span className="px-1 text-xs font-extrabold uppercase tracking-wide text-amber-700">
              2. Chọn hoặc kéo Vần
            </span>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {visual.rimePool.map((rime) => (
                <DraggablePhonicsTile
                  key={`rime-${rime}`}
                  slotType="rime"
                  label={rime}
                  isSelected={chosenRime === rime}
                  disabled={isSolved}
                  onAudioPreview={() => {
                    void playPhonicsClip(rimeToAudioId(rime));
                  }}
                  onSnap={() => setChosenRime(rime)}
                />
              ))}
            </div>
          </div>

          {/* Tray: Tones */}
          <div className="flex flex-col gap-1.5">
            <span className="px-1 text-xs font-extrabold uppercase tracking-wide text-rose-700">
              3. Chọn hoặc kéo Dấu thanh
            </span>
            <div
              className={`grid gap-2 sm:gap-3 ${
                visual.tonePool.length === 2 ? 'grid-cols-2' : 'grid-cols-4'
              }`}
            >
              {visual.tonePool.map((tone) => {
                const meta = VN_TONE_META[tone];
                return (
                  <DraggablePhonicsTile
                    key={`tone-${tone}`}
                    slotType="tone"
                    label={meta.symbol}
                    subLabel={meta.shortLabel}
                    toneColorClass={meta.colorClass}
                    isSelected={chosenTone === tone}
                    disabled={isSolved}
                    onAudioPreview={() => {
                      void playPhonicsClip(meta.audioId);
                    }}
                    onSnap={() => setChosenTone(tone)}
                  />
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
