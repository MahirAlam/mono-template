import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm, LoginFormFallback } from "./components/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your account",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}
