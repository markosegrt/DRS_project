import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MePage from "./pages/MePage";
import AdminUsersPage from "./pages/AdminUsersPage";

import ProtectedRoute from "./auth/ProtectedRoute";
import AdminRoute from "./auth/AdminRoute";
import { useAuth } from "./auth/AuthContext";
import Layout from "./components/Layout";

import QuizzesPage from "./pages/QuizzesPage";
import QuizPlayPage from "./pages/QuizPlayPage";

import CreateQuizPage from "./pages/CreateQuizPage";
import AdminPendingQuizzesPage from "./pages/AdminPendingQuizzesPage";

import ModeratorRoute from "./auth/ModeratorRoute";
import EditQuizPage from "./pages/EditQuizPage";

import LeaderboardPage from "./pages/LeaderboardPage";

import PlayerRoute from "./auth/PlayerRoute";

import ModeratorRejectedQuizzesPage from "./pages/ModeratorRejectedQuizzesPage";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: 20 }}>Loading...</div>;
  }

  return (
    <Layout>
      <Routes>
        {/* Root */}
        <Route
          path="/"
          element={<Navigate to={user ? "/me" : "/login"} replace />}
        />
        <Route
          path="/moderator/quizzes/new"
          element={
            <ModeratorRoute>
              <CreateQuizPage />
            </ModeratorRoute>
          }
        />
        <Route
          path="/moderator/quizzes/:id/edit"
          element={
            <ModeratorRoute>
              <EditQuizPage />
            </ModeratorRoute>
          }
        />

        <Route
          path="/moderator/quizzes/rejected"
          element={
            <ModeratorRoute>
              <ModeratorRejectedQuizzesPage />
            </ModeratorRoute>
          }
        />


        <Route
          path="/admin/quizzes"
          element={
            <AdminRoute>
              <AdminPendingQuizzesPage />
            </AdminRoute>
          }
        />

        <Route
          path="/quizzes/:id/leaderboard"
          element={
            <ProtectedRoute>
              <LeaderboardPage />
            </ProtectedRoute>
          }
        />
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* User */}
        <Route
          path="/me"
          element={
            <ProtectedRoute>
              <MePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute>
              <QuizzesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/quizzes/:id"
          element={
            <PlayerRoute>
              <QuizPlayPage />
            </PlayerRoute>
          }
        />



        {/* Admin */}
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
