import { Navigate } from "react-router-dom";
import AuthCard from "@/features/auth/components/AuthCard";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <AuthCard />
    </div>
  );
}