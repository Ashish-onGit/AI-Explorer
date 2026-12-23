import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import Dashboard from '@/pages/Dashboard';

// Lazy load heavier routes for snappy initial load
const Architecture = lazy(() => import('@/pages/Architecture'));
const PromptJourney = lazy(() => import('@/pages/PromptJourney'));
const Lesson = lazy(() => import('@/pages/Lesson'));
const Playground = lazy(() => import('@/pages/Playground'));
const Glossary = lazy(() => import('@/pages/Glossary'));

function RouteLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2.5 text-xs text-[#A1A1AA]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#A78BFA]" />
        <span>Loading module...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell>
                <Dashboard />
              </AppShell>
            }
          />
          <Route
            path="/architecture"
            element={
              <AppShell fullWidth>
                <Suspense fallback={<RouteLoader />}>
                  <Architecture />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/journey"
            element={
              <AppShell>
                <Suspense fallback={<RouteLoader />}>
                  <PromptJourney />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/learn/:moduleId"
            element={
              <AppShell fullWidth>
                <Suspense fallback={<RouteLoader />}>
                  <Lesson />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/playground"
            element={
              <AppShell>
                <Suspense fallback={<RouteLoader />}>
                  <Playground />
                </Suspense>
              </AppShell>
            }
          />
          <Route
            path="/glossary"
            element={
              <AppShell>
                <Suspense fallback={<RouteLoader />}>
                  <Glossary />
                </Suspense>
              </AppShell>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
