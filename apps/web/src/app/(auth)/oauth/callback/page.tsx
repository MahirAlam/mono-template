import type { Metadata } from "next";
import { Suspense } from "react";
import { OAuthCallbackContent, OAuthCallbackFallback } from "./components/oauth-callback-content";

export const metadata: Metadata = {
  title: "OAuth Callback",
  description: "Complete your authentication",
};

export default function OAuthCallbackPage() {
  return (
    <div className="flex items-center justify-center p-4">
      <Suspense fallback={<OAuthCallbackFallback />}>
        <OAuthCallbackContent />
      </Suspense>
    </div>
  );
}
