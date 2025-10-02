import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Agents from './pages/Agents';
import Quizzes from './pages/Quizzes';
import Videos from './pages/Videos';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

// Ultra simple version with no state management or side effects
const App = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/agents" element={<Agents />} />
        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
};

export default App;