import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm, RegisterFormFallback } from "./components/register-form";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create a new account",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFormFallback />}>
      <RegisterForm />
    </Suspense>
  );
}
