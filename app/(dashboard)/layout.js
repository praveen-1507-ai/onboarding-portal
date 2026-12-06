import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import FxButton from "@/components/premium/button";
import AppShell from "@/components/app-shell";

export default async function DashboardLayout({ children }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const signOutButton = (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
    >
      <FxButton
        type="submit"
        tone="rose"
        size="sm"
        icon={<LogOut className="h-4 w-4" />}
        className="w-full"
      >
        Sign out
      </FxButton>
    </form>
  );

  return (
    <AppShell
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
      signOutButton={signOutButton}
    >
      {children}
    </AppShell>
  );
}