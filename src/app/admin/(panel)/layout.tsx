import { createClient } from "@/lib/supabase/server";
import { signOut } from "../actions";
import { Button } from "@/components/ui/button";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileSidebar } from "@/components/admin/admin-mobile-sidebar";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email =
    typeof data?.claims.email === "string" ? data.claims.email : "Admin";

  const { error } = await supabase.from("admin_users").select("user_id").limit(1);
  const missingAdminTable =
    error?.code === "PGRST205" || error?.message?.includes("admin_users") === true;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-primary-900 px-4 py-4 text-white md:px-6">
        <div>
          <p className="text-3xl font-bold tracking-tight text-secondary-400">GSO</p>
          <p className="mt-1 text-sm text-white/70">Content dashboard</p>
        </div>
        <AdminMobileSidebar email={email} signOutAction={signOut} />
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col bg-primary-900 text-white md:flex">
          <div className="border-b border-white/10 px-6 py-6">
            <p className="text-sm text-white/70">Signed in</p>
            <p className="mt-1 font-medium">{email}</p>
          </div>
          <AdminNav />
          <form action={signOut} className="mt-auto border-t border-white/10 p-3">
            <Button
              type="submit"
              variant="outline"
              className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              Sign out
            </Button>
          </form>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
        {missingAdminTable ? (
          <p className="border-b border-secondary-300 bg-secondary-50 px-4 py-3 text-sm text-secondary-800 md:px-6">
            The admin list is not in the database yet. Sign-in works for any
            Supabase user until you create `admin_users` and add this account.
          </p>
        ) : null}
        <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
