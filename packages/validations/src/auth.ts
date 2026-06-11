import { z } from "zod";

// ============================================
// Login Schema
// ============================================
export const loginSchema = z.object({
  email: z.email("Invalid email address").min(1, "Email is required"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ============================================
// Register Schema
// ============================================
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, "Name is required")
      .min(2, "Name must be at least 2 characters"),
    email: z
      .email("Invalid email address")
      .min(1, "Email is required")
    ,
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean({ message: "You must accept the terms and conditions" }
    ),
    image: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

// ============================================
// Forgot Password Schema
// ============================================
export const forgotPasswordSchema = z.object({
  email: z.email("Invalid email address").min(1, "Email is required"),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ============================================
// Reset Password Schema
// ============================================
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token is required"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ============================================
// Email Verification Schema
// ============================================
export const emailVerificationSchema = z.object({
  email: z.email("Please enter a valid email"),
});

export type emailVerificationInput = z.infer<typeof emailVerificationSchema>;


// ============================================
// Social Auth Schemas
// ============================================
export const socialSignInParamsSchema = z.object({
  provider: z.enum(["google", "github"]),
});

export type SocialSignInParamsInput = z.infer<typeof socialSignInParamsSchema>;

export const socialSignInQuerySchema = z.object({
  redirectTo: z.string().optional(),
});

export type SocialSignInQueryInput = z.infer<typeof socialSignInQuerySchema>;
