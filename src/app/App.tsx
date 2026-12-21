import { FullscreenButton } from '@/components/ui';
import { HomeScreen } from '@/features/home/HomeScreen';
import { ParentScreen } from '@/features/parent/ParentScreen';
import { PlayScreen } from '@/features/play/PlayScreen';
import { useAppStore } from '@/store/useAppStore';

export function App() {
  const route = useAppStore((state) => state.route);
  const activeMode = useAppStore((state) => state.activeMode);
  const setRoute = useAppStore((state) => state.setRoute);
  const setActiveMode = useAppStore((state) => state.setActiveMode);

  const handleSelectMode = (mode: Parameters<typeof setActiveMode>[0]) => {
    setActiveMode(mode);
    setRoute('play');
  };

  const canvasClass =
    route === 'parent'
      ? 'bg-[var(--canvas-parent)] text-slate-900'
      : 'clay-canvas text-[var(--ink-kid)]';

  const containerPadding =
    route === 'play'
      ? 'min-h-[100dvh] px-3.5 py-3 sm:px-6 sm:py-5'
      : 'min-h-[100dvh] px-4 py-5 sm:px-6 sm:py-7';

  return (
    <div className={`min-h-[100dvh] w-full transition-colors duration-200 ${canvasClass}`}>
      <main className={`mx-auto flex w-full max-w-3xl flex-col ${containerPadding}`}>
        {route === 'home' && (
          <HomeScreen
            onSelectMode={handleSelectMode}
            onOpenParent={() => setRoute('parent')}
          />
        )}

        {route === 'play' && (
          <PlayScreen
            mode={activeMode}
            onBack={() => {
              setActiveMode(null);
              setRoute('home');
            }}
          />
        )}

        {route === 'parent' && (
          <ParentScreen onBack={() => setRoute('home')} />
        )}
      </main>
      <FullscreenButton />
    </div>
  );
}
