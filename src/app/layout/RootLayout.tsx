import { Outlet } from '@tanstack/react-router';
import { useState } from 'react';
import { TabBar } from '@/app/layout/TabBar';
import { UpdatePrompt } from '@/app/pwa/UpdatePrompt';
import { RestEffects } from '@/features/workouts/components/RestEffects';
import { ActiveWorkoutBar } from '@/features/workouts/components/ActiveWorkoutBar';
import { BottomDockProvider, Toaster } from '@/shared/ui';

export function RootLayout() {
  const [dock, setDock] = useState<HTMLDivElement | null>(null);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <BottomDockProvider node={dock}>
        <Outlet />
      </BottomDockProvider>
      <div className="pointer-events-none sticky bottom-0 z-30 flex flex-col">
        <div ref={setDock} className="peer empty:hidden" />
        <div className="flex flex-col gap-2 bg-linear-to-t from-background/80 via-background/30 to-transparent px-4 pt-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] peer-not-empty:bg-background peer-not-empty:bg-none peer-not-empty:pt-1 empty:hidden">
          <ActiveWorkoutBar />
          <TabBar />
        </div>
      </div>
      <RestEffects />
      <UpdatePrompt />
      <Toaster />
    </div>
  );
}
