import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthPage from "@/pages/AuthPage";
import DashboardPage from "@/pages/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import ProjectDetailPage from "@/pages/ProjectDetailPage";
import PromptsPage from "@/pages/PromptsPage";
import PromptDetailPage from "@/pages/PromptDetailPage";
import TestCasesPage from "@/pages/TestCasesPage";
import RubricsPage from "@/pages/RubricsPage";
import RubricDetailPage from "@/pages/RubricDetailPage";
import EvaluationsPage from "@/pages/EvaluationsPage";
import EvalRunDetailPage from "@/pages/EvalRunDetailPage";
import ProfilePage from "@/pages/ProfilePage";
import SettingsPage from "@/pages/SettingsPage";

import ProtectedRoute from "@/features/auth/ProtectedRoute";
import DashboardLayout from "@/layouts/DashboardLayout";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Authentication Route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected Application Shell */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          
          <Route path="/prompts" element={<PromptsPage />} />
          <Route path="/prompts/:promptId" element={<PromptDetailPage />} />
          <Route path="/projects/:projectId/prompts" element={<PromptsPage />} />
          <Route path="/projects/:projectId/prompts/:promptId" element={<PromptDetailPage />} />
          
          <Route path="/test-cases" element={<TestCasesPage />} />
          <Route path="/projects/:projectId/test-cases" element={<TestCasesPage />} />
          
          <Route path="/rubrics" element={<RubricsPage />} />
          <Route path="/rubrics/:rubricId" element={<RubricDetailPage />} />
          <Route path="/projects/:projectId/rubrics" element={<RubricsPage />} />
          <Route path="/projects/:projectId/rubrics/:rubricId" element={<RubricDetailPage />} />

          <Route path="/evaluations" element={<EvaluationsPage />} />
          <Route path="/evaluations/:evalRunId" element={<EvalRunDetailPage />} />
          <Route path="/projects/:projectId/evaluations" element={<EvaluationsPage />} />
          <Route path="/projects/:projectId/evaluations/:evalRunId" element={<EvalRunDetailPage />} />
          
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback Catch-all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}