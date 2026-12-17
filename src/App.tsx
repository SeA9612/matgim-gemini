import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { HomePage } from './pages/HomePage';
import { CaregiverProfilePage } from './pages/CaregiverProfilePage';
import { BookingPage } from './pages/BookingPage';
import { SessionPage } from './pages/SessionPage';
import { ReviewReportPage } from './pages/ReviewReportPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/caregiver/:id" element={<CaregiverProfilePage />} />
        <Route path="/booking/:id" element={<BookingPage />} />
        <Route path="/session/:id" element={<SessionPage />} />
        <Route path="/review/:id" element={<ReviewReportPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
