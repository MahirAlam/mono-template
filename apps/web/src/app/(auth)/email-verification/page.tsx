import type { Metadata } from "next";
import { headers as NextHeaders } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { authClient } from "@/lib/auth-client";
import {
  EmailVerificationForm,
  EmailVerificationFormFallback,
} from "./components/email-verification-form";

export const metadata: Metadata = {
  title: "Email Verification",
  description: "Resend email verification for your account",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ResendVerificationPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolvedParams = await searchParams;

  const email = (resolvedParams.email as string) || "";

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
      <Suspense fallback={<EmailVerificationFormFallback />}>
        <EmailVerificationForm defaultEmail={email} />
      </Suspense>
    );
  }

  return redirect("/login");
}
