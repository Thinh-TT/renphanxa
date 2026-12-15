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

  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6">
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
  );
}
