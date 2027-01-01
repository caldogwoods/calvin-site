import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LotrMap from './lotr/LotrMap';
import MediaReviews from './media/MediaReviews';
import ReviewTable from './media/ReviewTable';
import TopGames2026 from './media/TopGames2026';
import { TYPE_KEYS } from './media/mediaTypes';
import AddReview from './media/AddReview';
import ExerciseLayout from './exercise/ExerciseLayout';
import ExerciseTracker from './exercise/ExerciseTracker';
import OnePunchMan from './exercise/OnePunchMan';
import ExerciseStats from './exercise/ExerciseStats';
import LanguageStudy from './languages/LanguageStudy';
import Login from './components/Login';
import Register from './components/Register';
import PlayHistory from './play/PlayHistory';
import PsnGameTrophies from './play/PsnGameTrophies';
import GameLibrary from './game-library/GameLibrary';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import PaletteSwitcher from './components/PaletteSwitcher';
import NavBar from './components/NavBar';
import Home from './components/Home';

function AppContent() {
  const { isAdmin } = useAuth();
  return (
    <div>
      <NavBar />
      {/* Palette preview (src/theme.css): always in development, and for the admin on the live site */}
      {(process.env.NODE_ENV === 'development' || isAdmin) && <PaletteSwitcher />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="lotr-map" element={<LotrMap />} />
        <Route path="media-reviews" element={<MediaReviews />}>
          <Route index element={<Navigate to="games" replace />} />
          {/* key resets sort and open rows when switching tabs */}
          {TYPE_KEYS.map((type) => (
            <Route key={type} path={type} element={<ReviewTable key={type} type={type} />} />
          ))}
          <Route path="top-games-2026" element={<TopGames2026 />} />
        </Route>
        <Route
          path="media-reviews/new"
          element={
            <AdminRoute>
              <AddReview />
            </AdminRoute>
          }
        />
        <Route
          path="media-reviews/games/new"
          element={<Navigate to="/media-reviews/new?type=games" replace />}
        />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route
          path="exercise-tracker"
          element={
            <ProtectedRoute>
              <ExerciseLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ExerciseTracker />} />
          <Route path="one-punch-man" element={<OnePunchMan />} />
        </Route>
        <Route
          path="exercise-stats"
          element={
            <ProtectedRoute>
              <ExerciseStats />
            </ProtectedRoute>
          }
        />
        <Route
          path="play-history"
          element={
            <ProtectedRoute>
              <PlayHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="play-history/playstation/:titleId"
          element={
            <ProtectedRoute>
              <PsnGameTrophies />
            </ProtectedRoute>
          }
        />
        <Route
          path="game-library"
          element={
            <ProtectedRoute>
              <GameLibrary />
            </ProtectedRoute>
          }
        />
        <Route
          path="language-study"
          element={
            <LanguageStudy />
          }
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
