import { headers as NextHeaders } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DottedGlowBackground } from "@/components/dotted-glow-background";
import { authClient } from "@/lib/auth-client";
import { env } from "@/lib/env";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = await authClient.getSession({
    fetchOptions: {
      headers: await NextHeaders(),
    },
  });

  if (session?.user.emailVerified) {
    redirect("/panel");
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <DottedGlowBackground
        className="absolute inset-0 pointer-events-none"
        gap={14}
        radius={2}
        opacity={0.5}
        color="rgba(100, 116, 139, 0.4)"
        glowColor="rgba(59, 130, 246, 0.6)"
        darkColor="rgba(100, 116, 139, 0.3)"
        darkGlowColor="rgba(96, 165, 250, 0.5)"
        speedMin={0.4}
        speedMax={1.0}
      />
      {/* Header */}
      <header className="md:pb-3 px-6 mx-auto md:mx-0 pt-6 relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center">
            <Image
              src="/logo.svg"
              alt={`${env.NEXT_PUBLIC_APP_NAME} Logo`}
              width={32}
              height={32}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-bold gradient-text">{env.NEXT_PUBLIC_APP_NAME}</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center px-2 justify-center relative z-10">
        <div className="w-full max-w-md">{children}</div>
      </main>

      {/* Footer */}
      <footer className="md:pt-3 px-6 pb-6 text-center relative z-10">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {env.NEXT_PUBLIC_APP_NAME}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
