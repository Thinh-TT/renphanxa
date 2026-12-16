import { useState } from 'react';
import { Lock, RefreshCw } from 'lucide-react';
import { CustomNumPad } from '@/components/keypad';

interface ParentGateProps {
  onUnlock: () => void;
}

interface Challenge {
  a: number;
  b: number;
}

function createChallenge(): Challenge {
  const a = 3 + Math.floor(Math.random() * 7); // 3..9
  const b = 3 + Math.floor(Math.random() * 7); // 3..9
  return { a, b };
}

export function ParentGate({ onUnlock }: ParentGateProps) {
  const [challenge, setChallenge] = useState<Challenge>(createChallenge);
  const [input, setInput] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = () => {
    const answer = Number.parseInt(input, 10);
    if (answer === challenge.a * challenge.b) {
      onUnlock();
      return;
    }

    setErrorMsg('Kết quả chưa đúng, vui lòng thử lại.');
    setErrorShake(true);
    setInput('');
    window.setTimeout(() => setErrorShake(false), 380);
  };

  const handleRefresh = () => {
    setChallenge(createChallenge());
    setInput('');
    setErrorMsg(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-5 rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">
          Xác nhận người lớn
        </h2>
        <p className="text-sm text-slate-500">
          Giải phép nhân để mở Cài đặt & Báo cáo
        </p>
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <span className="text-2xl font-extrabold tracking-wide text-slate-900">
          {challenge.a} × {challenge.b} = ?
        </span>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Đổi phép tính khác"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 active:scale-95"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>

      <div
        className={`flex min-h-14 items-center justify-center rounded-2xl border-2 px-4 text-3xl font-extrabold ${
          errorShake
            ? 'animate-gentle-shake border-rose-400 bg-rose-50 text-rose-700'
            : 'border-sky-200 bg-sky-50/40 text-slate-900'
        }`}
        aria-live="polite"
      >
        {input.length > 0 ? input : <span className="text-slate-300">__</span>}
      </div>

      {errorMsg && (
        <p className="text-center text-sm font-semibold text-rose-600">{errorMsg}</p>
      )}

      <CustomNumPad
        value={input}
        maxLength={2}
        onChange={(next) => {
          setErrorMsg(null);
          setInput(next);
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
