import { headers as NextHeaders } from "next/headers";
import { redirect } from "next/navigation";
import PanelShell from "@/components/panel";
import { getSession } from "@/lib/auth-client";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = await getSession({ headers: await NextHeaders() });

  if (!session?.user) {
    redirect("/login");
  }

  if (!session?.user.emailVerified) {
    redirect(`/email-verification${session.user.email ? `?email=${session.user.email}` : ""}`);
  }

  return <PanelShell user={session.user}>{children}</PanelShell>;
}
