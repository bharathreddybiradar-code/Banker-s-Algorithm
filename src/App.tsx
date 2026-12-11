import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { SimulatorProvider } from './context/SimulatorContext';
import { AboutPage } from './pages/AboutPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LearnPage } from './pages/LearnPage';
import { QuizPage } from './pages/QuizPage';
import { ResourceRequestPage } from './pages/ResourceRequestPage';
import { SimulatorPage } from './pages/SimulatorPage';

export const App: React.FC = () => {
  return (
    <SimulatorProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SidebarLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/request" element={<ResourceRequestPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SidebarLayout>
      </BrowserRouter>
    </SimulatorProvider>
  );
};

export default App;
