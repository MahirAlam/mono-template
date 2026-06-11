import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordFormFallback } from "./components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your account",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFormFallback />}>
      {/* <ResetPasswordForm /> */}
      Under construction. Please check back later.
    </Suspense>
  );
}
