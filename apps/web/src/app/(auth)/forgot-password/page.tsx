import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordFormFallback } from "./components/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your account password",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<ForgotPasswordFormFallback />}>
      Under construction. Please check back later.
      {/* <ForgotPasswordForm /> */}
    </Suspense>
  );
}
