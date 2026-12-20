import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { TextChoiceGrid } from '@/components/keypad';
import { BlendingCard } from '@/components/visuals';
import {
  playCelebrationSound,
  playFeedbackTone,
  playPhoneticSequence,
  playVietnameseAudio,
  stopAllAudio,
} from '@/engine/audio';
import { generateVnBlendingQuestion } from '@/engine/generators/vnBlending';
import type {
  VnBlendingPreference,
  VnLevelSetting,
  VnQuestion,
  VnTone,
} from '@/engine/types';
import {
  composeSyllable,
  rimeToAudioId,
  VN_ONSET_READINGS,
  VN_TONE_META,
} from '@/engine/vietnamese/phonology';
import { useAppStore } from '@/store/useAppStore';
import { PlayTopBar } from './PlayTopBar';
import { SessionSummary } from './SessionSummary';

interface VnBlendingPlayViewProps {
  onBack: () => void;
}

const VARIANT_OPTIONS: ReadonlyArray<{
  value: VnBlendingPreference;
  label: string;
}> = [
  { value: 'mixed', label: 'Hỗn hợp' },
  { value: 'missing-rime', label: 'Điền vần' },
  { value: 'missing-tone', label: 'Chọn dấu' },
  { value: 'assemble-syllable', label: 'Ghép tiếng' },
];

const LEVEL_OPTIONS: ReadonlyArray<{
  value: VnLevelSetting;
  label: string;
}> = [
  { value: 'hk1-early', label: 'Đầu HK1' },
  { value: 'hk1-mid', label: 'Giữa HK1' },
  { value: 'hk1-late', label: 'Cuối HK1' },
];

export function VnBlendingPlayView({ onBack }: VnBlendingPlayViewProps) {
  const settings = useAppStore((s) => s.settings);
  const skillMetrics = useAppStore((s) => s.skillMetrics);
  const streakDays = useAppStore((s) => s.streakDays);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordAnswerMetric = useAppStore((s) => s.recordAnswerMetric);
  const completeSession = useAppStore((s) => s.completeSession);

  const [sessionId, setSessionId] = useState(1);
  const [sessionLength, setSessionLength] = useState(settings.sessionLength);
  const [preference, setPreference] = useState<VnBlendingPreference>('mixed');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<VnQuestion>(() =>
    generateVnBlendingQuestion(settings, {
      questionIndex: 0,
      skillMetrics,
      preference: 'mixed',
    }),
  );

  // State for missing-rime / missing-tone
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [eliminatedValues, setEliminatedValues] = useState<Set<string>>(
    () => new Set(),
  );
  const [shakingValue, setShakingValue] = useState<string | null>(null);
  const [correctValue, setCorrectValue] = useState<string | null>(null);

  // State for assemble-syllable
  const [chosenOnset, setChosenOnset] = useState<string | null>(null);
  const [chosenRime, setChosenRime] = useState<string | null>(null);
  const [chosenTone, setChosenTone] = useState<VnTone | null>(null);
  const [assembleShake, setAssembleShake] = useState(false);

  const [starsEarned, setStarsEarned] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [totalResponseMs, setTotalResponseMs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questionStartedAtRef = useRef<number>(Date.now());
  const shakeTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const visual =
    question.visual.kind === 'vn-blending' ? question.visual : null;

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
      void playVietnameseAudio(visual.targetAudioId, visual.targetSyllable);
    }
  }, [isFinished, question.id, settings.vnAutoSpeak, visual]);

  const speakCurrent = () => {
    if (!visual) {
      return;
    }
    void playVietnameseAudio(visual.targetAudioId, visual.targetSyllable);
  };

  const speakSlowHint = () => {
    if (!visual) {
      return;
    }
    const onsetReading = VN_ONSET_READINGS[visual.onset];
    const steps: Array<{ clipId: string; fallbackText: string }> = [];
    if (onsetReading && onsetReading.speakText) {
      steps.push({
        clipId: onsetReading.clipId,
        fallbackText: onsetReading.speakText,
      });
    }
    steps.push({
      clipId: rimeToAudioId(visual.rime),
      fallbackText: visual.rime,
    });
    steps.push({
      clipId: visual.targetAudioId,
      fallbackText: visual.targetSyllable,
    });
    void playPhoneticSequence(steps);
  };

  const startNextQuestion = (
    nextIdx: number,
    prevEntryId: string | undefined,
    nextPref: VnBlendingPreference = preference,
  ) => {
    const latestMetrics = useAppStore.getState().skillMetrics;
    const latestSettings = useAppStore.getState().settings;
    const nextQ = generateVnBlendingQuestion(latestSettings, {
      questionIndex: nextIdx,
      previousEntryId: prevEntryId,
      skillMetrics: latestMetrics,
      preference: nextPref,
    });

    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setWrongAttempts(0);
    setEliminatedValues(new Set());
    setShakingValue(null);
    setCorrectValue(null);
    setChosenOnset(null);
    setChosenRime(null);
    setChosenTone(null);
    setAssembleShake(false);
    questionStartedAtRef.current = Date.now();
  };

  const finishCorrectAnswer = (displayAnswer: string) => {
    const elapsedMs = Date.now() - questionStartedAtRef.current;
    const isFirstTry = wrongAttempts === 0;

    if (settings.soundEnabled) {
      playFeedbackTone('correct');
    }
    if (visual) {
      void playVietnameseAudio(visual.audioId, visual.word);
    }

    setCorrectValue(displayAnswer);
    recordAnswerMetric(question.skillKey, isFirstTry, elapsedMs);

    const nextFirstTry = firstTryCount + (isFirstTry ? 1 : 0);
    const nextTotalMs =
      totalResponseMs + Math.min(30_000, Math.max(100, elapsedMs));
    setStarsEarned((s) => s + 1);
    setFirstTryCount(nextFirstTry);
    setTotalResponseMs(nextTotalMs);

    advanceTimerRef.current = window.setTimeout(() => {
      if (questionIndex + 1 >= sessionLength) {
        completeSession('vn-blending', {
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
    }, 850);
  };

  const triggerWrong = (value?: string) => {
    if (settings.soundEnabled) {
      playFeedbackTone('wrong');
    }

    const nextWrong = wrongAttempts + 1;
    setWrongAttempts(nextWrong);

    if (value !== undefined) {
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
    } else {
      setAssembleShake(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setAssembleShake(false);
      }, 400);
    }

    if (nextWrong >= 2) {
      speakSlowHint();
    }
  };

  const handleSelectChoice = (value: string) => {
    if (correctValue !== null || isFinished) {
      return;
    }
    if (value === question.correctAnswer) {
      finishCorrectAnswer(value);
    } else {
      triggerWrong(value);
    }
  };

  const handleCheckAssemble = () => {
    if (
      !visual ||
      visual.variant !== 'assemble-syllable' ||
      correctValue !== null ||
      isFinished
    ) {
      return;
    }
    if (!chosenOnset || !chosenRime || !chosenTone) {
      return;
    }

    const composed = composeSyllable(chosenOnset, chosenRime, chosenTone);
    if (composed === visual.targetSyllable) {
      finishCorrectAnswer(composed);
      return;
    }

    // Clear only wrong slots so child keeps any correct pieces
    if (chosenOnset !== visual.onset) setChosenOnset(null);
    if (chosenRime !== visual.rime) setChosenRime(null);
    if (chosenTone !== visual.tone) setChosenTone(null);
    triggerWrong();
  };

  const handlePreferenceChange = (nextPref: VnBlendingPreference) => {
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
        modeTitle="Ghép vần & Thanh điệu"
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
  const assembleReady = Boolean(chosenOnset && chosenRime && chosenTone);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <PlayTopBar
        current={questionIndex + 1}
        total={sessionLength}
        stars={starsEarned}
        accent="rose"
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({ soundEnabled: !settings.soundEnabled })
        }
        onBack={onBack}
        quickOptionLabel={activeVariantLabel}
        quickOptionAriaLabel="Tùy chỉnh ghép vần"
        quickOptionContent={
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-muted)]">
                Kiểu luyện ghép vần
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
                        ? 'bg-rose-500 text-white shadow-xs'
                        : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-rose-50'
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
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-50 text-[var(--ink-kid)] hover:bg-rose-50'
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
        <BlendingCard
          visual={visual}
          solved={correctValue !== null}
          showHint={wrongAttempts >= 2}
          chosenOnset={chosenOnset}
          chosenRime={chosenRime}
          chosenTone={chosenTone}
          onSpeak={speakCurrent}
          onClearSlot={(slot) => {
            if (slot === 'onset') setChosenOnset(null);
            if (slot === 'rime') setChosenRime(null);
            if (slot === 'tone') setChosenTone(null);
          }}
        />
      )}

      {visual?.variant === 'missing-rime' && (
        <TextChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          accent="rose"
          size="md"
          onSelect={handleSelectChoice}
        />
      )}

      {visual?.variant === 'missing-tone' && (
        <TextChoiceGrid
          choices={question.choices}
          eliminatedValues={eliminatedValues}
          shakingValue={shakingValue}
          correctValue={correctValue}
          columns={3}
          size="tone"
          accent="rose"
          onSelect={handleSelectChoice}
        />
      )}

      {visual?.variant === 'assemble-syllable' && (
        <div
          className={`flex flex-col gap-2.5 ${
            assembleShake ? 'animate-gentle-shake' : ''
          }`}
        >
          {/* Row 1: Onset */}
          <div className="grid grid-cols-3 gap-2">
            {(visual.onsetPool ?? []).map((onset) => {
              const active = chosenOnset === onset;
              return (
                <button
                  key={onset}
                  type="button"
                  disabled={correctValue !== null}
                  onClick={() => setChosenOnset(onset)}
                  className={`clay-btn font-display min-h-14 rounded-2xl text-2xl font-extrabold ${
                    active
                      ? 'clay-btn-sky text-white'
                      : 'clay-btn-white text-sky-800'
                  }`}
                >
                  {onset}
                </button>
              );
            })}
          </div>

          {/* Row 2: Rime */}
          <div className="grid grid-cols-3 gap-2">
            {(visual.rimePool ?? []).map((rime) => {
              const active = chosenRime === rime;
              return (
                <button
                  key={rime}
                  type="button"
                  disabled={correctValue !== null}
                  onClick={() => setChosenRime(rime)}
                  className={`clay-btn font-display min-h-14 rounded-2xl text-2xl font-extrabold ${
                    active
                      ? 'clay-btn-amber'
                      : 'clay-btn-white text-amber-800'
                  }`}
                >
                  {rime}
                </button>
              );
            })}
          </div>

          {/* Row 3: Tone + Check */}
          <div className="grid grid-cols-4 gap-2">
            {(visual.tonePool ?? []).map((tone) => {
              const meta = VN_TONE_META[tone];
              const active = chosenTone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  disabled={correctValue !== null}
                  onClick={() => setChosenTone(tone)}
                  aria-label={meta.label}
                  className={`clay-btn font-display flex min-h-14 flex-col items-center justify-center rounded-2xl leading-none font-extrabold ${
                    active
                      ? 'clay-btn-violet text-white'
                      : 'clay-btn-white text-violet-800'
                  }`}
                >
                  <span className="text-xl">{meta.symbol}</span>
                  <span className="mt-0.5 text-[10px]">{meta.shortLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              disabled={!assembleReady || correctValue !== null}
              onClick={handleCheckAssemble}
              className={`clay-btn font-display flex min-h-14 items-center justify-center gap-1 rounded-2xl text-sm font-extrabold sm:text-base ${
                assembleReady
                  ? 'clay-btn-emerald text-white'
                  : 'border-2 border-slate-200 bg-slate-100 text-slate-400'
              }`}
            >
              <Check className="h-5 w-5" />
              <span>Ghép</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
