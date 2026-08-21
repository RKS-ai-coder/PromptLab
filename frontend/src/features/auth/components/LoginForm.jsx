import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/FormInput";
import { loginSchema } from "../schemas/loginSchema";
import { useLogin } from "../hooks/useLogin";

export default function LoginForm() {
  const loginMutation = useLogin();

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values) {
    try {
      await loginMutation.mutateAsync(values);
      toast.success("Welcome back! Logged in successfully.");
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Invalid email or password. Please try again.";
      form.setError("root", {
        message: errorMessage,
      });
      toast.error(errorMessage);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1 flex flex-col justify-between">
        <div className="space-y-4">
          <FormInput
            control={form.control}
            name="email"
            label="Email Address"
            placeholder="name@example.com"
            type="email"
            autoComplete="email"
            disabled={loginMutation.isPending}
          />

          <FormInput
            control={form.control}
            name="password"
            label="Password"
            placeholder="••••••••"
            type="password"
            autoComplete="current-password"
            disabled={loginMutation.isPending}
          />

          {form.formState.errors.root && (
            <p className="text-sm text-destructive font-medium">
              {form.formState.errors.root.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full text-sm font-semibold shadow-sm mt-2"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>
    </Form>
  );
}