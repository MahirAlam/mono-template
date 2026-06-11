"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { IoMdMail } from "react-icons/io";
import { IoCheckmarkCircle, IoClose } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/Loading";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toasts";

export function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      const errorMsg = "Invalid verification link. No token provided.";
      setStatus("error");
      setMessage(errorMsg);
      toast.error(errorMsg);
      return;
    }

    const verifyEmail = async () => {
      try {
        // Better-auth uses GET with token query param for email verification
        const { data, error } = await authClient.verifyEmail({
          query: {
            token,
          },
        });
        console.log(data);
        console.log(error);

        // Better-auth returns { status: boolean, user: object | null }
        // Also check response.ok for HTTP-level success
        if (data && data.status === true) {
          const successMsg = "Your email has been verified successfully!";

          setStatus("success");
          setMessage(successMsg);
          toast.success(successMsg);

          router.replace("/panel");
        }

        if (error) {
          const errorMsg =
            error?.message || "Failed to verify email. The token may be invalid or expired.";

          setStatus("error");
          setMessage(errorMsg);
          toast.error(errorMsg);
        }
      } catch {
        const errorMsg = "An error occurred while verifying your email.";
        setStatus("error");
        setMessage(errorMsg);
        toast.error(errorMsg);
      }
    };

    verifyEmail();
  }, [token, router.replace]);

  return (
    <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
      {status === "loading" && (
        <>
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Loading />
          </div>
          <h1 className="text-2xl font-bold mb-2">Verifying your email...</h1>
          <p className="text-muted-foreground">Please wait while we verify your email address.</p>
        </>
      )}

      {status === "success" && (
        <>
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <IoCheckmarkCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2 text-green-600 dark:text-green-400">
            Email Verified!
          </h1>
          <p className="text-muted-foreground mb-6">{message}</p>
          <Button onClick={() => router.push("/panel")} className="w-full">
            Go to Dashboard
          </Button>
        </>
      )}

      {status === "error" && (
        <>
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
            <IoClose className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold mb-2 text-destructive">Verification Failed</h1>
          <p className="text-muted-foreground mb-6">{message}</p>
          <div className="space-y-3">
            <Button
              variant="outline"
              onClick={() => router.push("/resend-verification")}
              className="w-full"
            >
              <IoMdMail className="w-4 h-4 mr-2" />
              Resend Verification Email
            </Button>
            <Link href="/login">
              <Button variant="ghost" className="w-full">
                Back to Login
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export function VerifyEmailFallback() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loading />
    </div>
  );
}
