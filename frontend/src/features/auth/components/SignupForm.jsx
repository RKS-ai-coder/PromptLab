import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormInput from "@/components/common/FormInput";
import { signupSchema } from "../schemas/signupSchema";
import { useSignup } from "../hooks/useSignup";

export default function SignupForm({ onSuccess }) {
  const signupMutation = useSignup();

  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values) {
    try {
      await signupMutation.mutateAsync({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      toast.success("Account created successfully! Please sign in.");
      form.reset();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail || "Failed to create account. Please try again.";

      if (err.response?.status === 409) {
        if (errorMessage.toLowerCase().includes("email")) {
          form.setError("email", { message: errorMessage });
        } else {
          form.setError("username", { message: errorMessage });
        }
      } else {
        form.setError("root", {
          message: errorMessage,
        });
      }
      toast.error(errorMessage);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
        <FormInput
          control={form.control}
          name="username"
          label="Username"
          placeholder="e.g., alex_dev"
          type="text"
          autoComplete="username"
          disabled={signupMutation.isPending}
        />

        <FormInput
          control={form.control}
          name="email"
          label="Email Address"
          placeholder="name@example.com"
          type="email"
          autoComplete="email"
          disabled={signupMutation.isPending}
        />

        <FormInput
          control={form.control}
          name="password"
          label="Password"
          placeholder="Min. 8 characters"
          type="password"
          autoComplete="new-password"
          disabled={signupMutation.isPending}
        />

        <FormInput
          control={form.control}
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Repeat your password"
          type="password"
          autoComplete="new-password"
          disabled={signupMutation.isPending}
        />

        {form.formState.errors.root && (
          <p className="text-sm text-destructive font-medium">
            {form.formState.errors.root.message}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full text-sm font-semibold shadow-sm mt-2"
          disabled={signupMutation.isPending}
        >
          {signupMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>
    </Form>
  );
}