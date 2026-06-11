"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type emailVerificationInput, emailVerificationSchema } from "@repo/validations/auth";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { IoMdArrowDropleft, IoMdMail } from "react-icons/io";
import { IoCheckmark } from "react-icons/io5";
import { toast } from "sonner";
import { AuthCard, Button, Input } from "@/components/auth";
import { Loading } from "@/components/ui/Loading";
import { authClient } from "@/lib/auth-client";

interface EmailVerificationFormProps {
  defaultEmail: string;
}

export function EmailVerificationForm({ defaultEmail }: EmailVerificationFormProps) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,

    formState: { errors, isSubmitting },
  } = useForm<emailVerificationInput>({
    resolver: zodResolver(emailVerificationSchema),
    defaultValues: {
      email: defaultEmail === "" ? undefined : defaultEmail,
    },
  });

  const onSubmit = (data: emailVerificationInput) => {
    setStatus("idle");
    setMessage("");
    startTransition(async () => {
      try {
        const { data: result, error } = await authClient.sendVerificationEmail({
          email: data.email,
          callbackURL: `${window.location.origin}/panel`,
        });

        if (result?.status !== false) {
          const successMsg = "Verification email sent successfully!";

          setStatus("success");
          setMessage(successMsg);
          toast.success(successMsg);
        }

        if (error) {
          const errorMsg = error.message || "Failed to send verification email.";

          setStatus("error");
          setMessage(errorMsg);
          toast.error(errorMsg);
        }
      } catch (error) {
        console.error("Resend verification error:", error);
        const errorMsg = "An error occurred. Please try again.";
        setStatus("error");
        setMessage(errorMsg);
        toast.error(errorMsg);
      }
    });
  };

  if (status === "success") {
    return (
      <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
          <IoCheckmark className="w-8 h-8 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Check your email</h1>
        <p className="text-muted-foreground mb-6">{message}</p>
        <p className="text-sm text-muted-foreground mb-6">
          Didn't receive the email? Check your spam folder or try again.
        </p>
        <Link href="/login">
          <Button variant="outline" className="w-full">
            <IoMdArrowDropleft className="w-4 h-4 mr-2" />
            Back to Login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <AuthCard
      title="Email Verification Required"
      description="Please verify your email address to access your dashboard"
      footer={
        <p className="text-sm text-muted-foreground">
          Remember your password?{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      }
    >
      {status === "error" && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Button disabled={isPending} type="submit" loading={isSubmitting}>
          {isPending ? <Loading className="w-4 h-4 mr-2" /> : <IoMdMail className="w-4 h-4 mr-2" />}
          Send Verification Email
        </Button>
      </form>
    </AuthCard>
  );
}

export function EmailVerificationFormFallback() {
  return (
    <AuthCard
      title="Email Verification Required"
      description="Please verify your email address to access your dashboard"
    >
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-muted rounded" />
        <div className="h-10 bg-muted rounded" />
      </div>
    </AuthCard>
  );
}
