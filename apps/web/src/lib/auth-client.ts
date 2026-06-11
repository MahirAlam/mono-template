import type { Role } from "@repo/types";
import { type BetterFetchError, createAuthClient } from "better-auth/react";
import type { ReadonlyHeaders } from "next/dist/server/web/spec-extension/adapters/headers";
import { env } from "./env";

// 1. Create a type alias for the client using ReturnType
export type AuthClient = ReturnType<typeof createAuthClient>;

/**
 * Better Auth React Client
 * Handles authentication state and actions
 *
 * Note: baseURL is omitted to use same-origin requests via Next.js rewrites
 * This ensures cookies are set on the frontend domain (domain.com) instead of backend (api.domain.com)
 */
export const authClient: AuthClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_API_URL,

  fetchOptions: {
    credentials: "include",
    onError: (ctx) => {
      console.error("Auth client error:", ctx.error);
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        input: false,
      },
    },
  },
});

export type ActualUser = (typeof authClient.$Infer.Session)["user"] & {
  role: Role;
};

export type User = Omit<ActualUser, "createdAt" | "updatedAt">;

export type Session = Omit<typeof authClient.$Infer.Session, "user"> & {
  user: User;
};

// Export typed hooks and actions
export const signIn: AuthClient["signIn"] = authClient.signIn;
export const signUp: AuthClient["signUp"] = authClient.signUp;
export const signOut: AuthClient["signOut"] = authClient.signOut;
const _getSession: AuthClient["getSession"] = authClient.getSession;
const _useSession: AuthClient["useSession"] = authClient.useSession;

// Define a clean return type
export type UseSessionReturn = {
  data: Session | null;
  isPending: boolean;
  error: BetterFetchError | null;
  refetch: () => Promise<void>;
};

// Re-export useSession with an explicit return type
export function useSession(): UseSessionReturn {
  const result = _useSession();

  const { createdAt, updatedAt, ...userWithoutTimestamps } = result.data?.user || {};

  return {
    data: result.data
      ? ({
        ...result.data,
        user: {
          ...userWithoutTimestamps,
        },
      } as Session)
      : null,
    isPending: result.isPending,
    error: result.error,
    refetch: () => result.refetch(),
  };
}

interface getSessionErrorReturn {
  code?: string | undefined;
  message?: string | undefined;
  status: number;
  statusText: string;
}

// Define a clean return type
export type getSessionReturn = {
  data: Session | null;
  error: getSessionErrorReturn | null;
};

export async function getSession({
  headers,
}: {
  headers: ReadonlyHeaders;
}): Promise<getSessionReturn> {
  const result = await _getSession({
    fetchOptions: {
      headers,
    },
  });

  const { createdAt, updatedAt, ...userWithoutTimestamps } = result.data?.user || {};

  return {
    data: result.data
      ? ({
        ...result.data,
        user: {
          ...userWithoutTimestamps,
        },
      } as Session)
      : null,
    error: result.error,
  };
}
