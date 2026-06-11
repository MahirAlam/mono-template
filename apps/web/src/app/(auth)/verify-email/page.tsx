import type { Metadata } from "next";
import { headers as NextHeaders } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { authClient } from "@/lib/auth-client";
import { VerifyEmailContent, VerifyEmailFallback } from "./components/verify-email-content";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your account email address",
};

export default async function VerifyEmailPage() {
  const { data: session, error } = await authClient.getSession({
    fetchOptions: {
      headers: await NextHeaders(),
    },
  });

  if (session?.user.emailVerified) {
    redirect("/panel");
  }

  if (error?.code === "EMAIL_NOT_VERIFIED" || error === null) {
    return (
      <Suspense fallback={<VerifyEmailFallback />}>
        <VerifyEmailContent />
      </Suspense>
    );
  }

  return redirect("/login");
}
