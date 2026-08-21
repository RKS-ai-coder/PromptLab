import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login } from "../api";
import { useAuth } from "./useAuth";

export function useLogin() {
  const queryClient = useQueryClient();
  const { saveToken } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (data?.access_token) {
        // 1. Store access token & 2. Update authentication state
        saveToken(data.access_token);

        // 3. Invalidate/refetch ["me"]
        queryClient.invalidateQueries({
          queryKey: ["me"],
        });

        // 4. Navigate to the dashboard
        navigate("/dashboard");
      }
    },
  });
}

export default useLogin;