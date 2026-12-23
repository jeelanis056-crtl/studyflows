import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { StudyProvider, useStudy } from './context/StudyContext';
import { AppShell } from './components/layout/AppShell';
import { AuthModal } from './components/auth/AuthModal';
import { FloatingAiBot } from './components/ui/FloatingAiBot';
import { SplashLoader } from './components/ui/SplashLoader';
import { DashboardPage } from './pages/DashboardPage';
import { TutorPage } from './pages/TutorPage';
import { PdfLearningPage } from './pages/PdfLearningPage';
import { GamifiedPage } from './pages/GamifiedPage';
import { ExamPrepPage } from './pages/ExamPrepPage';
import { YouTubePage } from './pages/YouTubePage';
import { VisualizerPage } from './pages/VisualizerPage';
import { ToolsPage } from './pages/ToolsPage';
import { SettingsPage } from './pages/SettingsPage';

function PageRouter() {
  const { activePage } = useStudy();
  switch (activePage) {
    case 'tutor':
      return <TutorPage />;
    case 'pdf':
      return <PdfLearningPage />;
    case 'games':
      return <GamifiedPage />;
    case 'exam':
      return <ExamPrepPage />;
    case 'youtube':
      return <YouTubePage />;
    case 'visualizer':
      return <VisualizerPage />;
    case 'tools':
      return <ToolsPage />;
    case 'settings':
      return <SettingsPage />;
    case 'dashboard':
    default:
      return <DashboardPage />;
  }
}

function ThemedApp() {
  const { reducedMotion } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {showSplash && <SplashLoader onFinish={handleSplashDone} />}
      <AuthProvider>
        <StudyProvider>
          <AppShell>
            <PageRouter />
          </AppShell>
          <FloatingAiBot />
          <AuthModal />
        </StudyProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  );
}
