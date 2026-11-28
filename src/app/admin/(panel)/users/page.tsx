import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { Button } from "@/components/ui/button";
import { SetPasswordButton } from "@/components/admin/set-password-button";
import {
  createDashboardUser,
  setUserDashboardRole,
  updateDashboardUserPassword,
} from "./actions";

export const dynamic = "force-dynamic";

type AdminUser = { user_id: string };

type ListedUser = {
  id: string;
  email: string;
  createdAt: string;
  disabled: boolean;
  isAdmin: boolean;
};

const successMessages: Record<string, string> = {
  promoted: "User role updated to admin.",
  demoted: "User role updated to regular user.",
  "created-user": "User created successfully.",
  "created-admin": "User created and granted admin access.",
  "password-updated": "Password updated successfully.",
};

const errorMessages: Record<string, string> = {
  invalid: "Could not read the user role update request.",
  save: "Could not update user role. Please try again.",
  "last-admin": "You cannot remove the last remaining admin.",
  "create-invalid": "Please provide an email and password.",
  "create-password": "Password must be at least 8 characters.",
  "create-exists": "A user with this email already exists.",
  "create-save": "Could not create user. Please try again.",
  "password-invalid": "Could not read the password update request.",
  "password-short": "Password must be at least 8 characters.",
  "password-save": "Could not update password. Please try again.",
};

function labelDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

async function getDashboardUsers(): Promise<ListedUser[]> {
  const service = createServiceClient();
  const [{ data: usersPage, error: usersError }, { data: admins, error: adminsError }] =
    await Promise.all([
      service.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      service.from("admin_users").select("user_id"),
    ]);

  if (usersError) throw new Error(usersError.message);
  if (adminsError) throw new Error(adminsError.message);

  const adminIds = new Set((admins as AdminUser[] | null)?.map((row) => row.user_id) ?? []);
  return (usersPage.users ?? []).map((user) => ({
    id: user.id,
    email: user.email ?? "(no email)",
    createdAt: user.created_at ?? "",
    disabled: Boolean(user.banned_until),
    isAdmin: adminIds.has(user.id),
  }));
}

export default async function UsersAdminPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const actorId = typeof data?.claims?.sub === "string" ? data.claims.sub : "";
  const params = searchParams ? await searchParams : {};
  const successKey = typeof params.success === "string" ? params.success : "";
  const errorKey = typeof params.error === "string" ? params.error : "";
  const success = successMessages[successKey];
  const error = errorMessages[errorKey];

  let users: ListedUser[] = [];
  let loadError = "";

  try {
    users = await getDashboardUsers();
  } catch (failure) {
    loadError =
      failure instanceof Error
        ? failure.message
        : "Could not load users from Supabase.";
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold text-primary-500">Users</h1>
        <p className="mt-2 text-sm text-gray-700">
          Manage dashboard access. Admin users can sign in to this dashboard.
        </p>
      </div>
      <form
        action={createDashboardUser}
        className="grid gap-4 rounded-xl border border-gray-300 bg-white p-4 md:grid-cols-[1.3fr_1fr_auto]"
      >
        <label className="grid gap-1">
          <span className="text-sm font-medium text-gray-900">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="user@example.com"
            className="h-10 rounded-md border border-gray-300 px-3 text-sm outline-none ring-primary-400 placeholder:text-gray-400 focus:ring-2"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-medium text-gray-900">Password</span>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            className="h-10 rounded-md border border-gray-300 px-3 text-sm outline-none ring-primary-400 placeholder:text-gray-400 focus:ring-2"
          />
        </label>
        <div className="flex items-end">
          <Button type="submit" className="w-full md:w-auto">
            Create user
          </Button>
        </div>
        <label className="md:col-span-3 inline-flex items-center gap-2 text-sm text-gray-800">
          <input type="checkbox" name="is_admin" className="h-4 w-4 rounded border-gray-300" />
          Grant dashboard admin access now
        </label>
      </form>
      {success ? (
        <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {loadError ? (
        <p className="rounded-md bg-secondary-50 px-4 py-3 text-sm text-secondary-800">
          {loadError}
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-300 bg-white">
          <div className="hidden gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600 md:grid md:grid-cols-[minmax(220px,1.6fr)_minmax(160px,1fr)_90px_minmax(240px,1.2fr)]">
            <p>Email</p>
            <p>Created</p>
            <p>Role</p>
            <p className="text-right">Actions</p>
          </div>
          {users.length === 0 ? (
            <p className="px-4 py-4 text-sm text-gray-700">No users found in Supabase Auth.</p>
          ) : (
            users.map((user) => {
              const roleClass = user.isAdmin
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-700";
              const isSelf = user.id === actorId;

              return (
                <div
                  key={user.id}
                  className="grid gap-3 border-b border-gray-200 px-4 py-3 text-sm last:border-0 md:grid-cols-[minmax(220px,1.6fr)_minmax(160px,1fr)_90px_minmax(240px,1.2fr)] md:items-center"
                >
                  <div>
                    <p className="font-medium text-gray-900">{user.email}</p>
                    <p className="text-xs text-gray-500">{user.id}</p>
                    {user.disabled ? (
                      <p className="mt-1 inline-flex rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        Disabled
                      </p>
                    ) : null}
                  </div>
                  <p className="text-gray-700">{labelDate(user.createdAt)}</p>
                  <p>
                    <span className={`rounded px-2 py-1 text-xs font-medium ${roleClass}`}>
                      {user.isAdmin ? "Admin" : "User"}
                    </span>
                  </p>
                  <div className="flex flex-wrap justify-start gap-2 md:justify-end">
                    <SetPasswordButton
                      action={updateDashboardUserPassword}
                      userId={user.id}
                      email={user.email}
                    />
                    {user.isAdmin ? (
                      <form action={setUserDashboardRole}>
                        <input type="hidden" name="user_id" value={user.id} />
                        <input type="hidden" name="intent" value="make-user" />
                        <Button type="submit" variant="outline" disabled={isSelf}>
                          Remove admin
                        </Button>
                      </form>
                    ) : (
                      <form action={setUserDashboardRole}>
                        <input type="hidden" name="user_id" value={user.id} />
                        <input type="hidden" name="intent" value="make-admin" />
                        <Button type="submit" variant="outline">
                          Make admin
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
