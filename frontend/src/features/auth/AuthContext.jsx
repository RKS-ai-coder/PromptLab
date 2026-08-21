import { useEffect, useMemo, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./context";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      queryClient.removeQueries({ queryKey: ["me"] });
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [queryClient]);

  const saveToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem("token", newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem("token");
      setToken(null);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    queryClient.removeQueries({ queryKey: ["me"] });
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      saveToken,
      logout,
    }),
    [token, saveToken, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;