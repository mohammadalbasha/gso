"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

async function requireAdminUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;

  if (!userId) {
    redirect("/admin/login");
  }

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !admin) {
    redirect("/admin/login?error=access");
  }

  return { userId };
}

export async function createDashboardUser(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const grantAdmin = formData.get("is_admin") === "on";

  if (!email || !password) {
    redirect("/admin/users?error=create-invalid");
  }
  if (password.length < 8) {
    redirect("/admin/users?error=create-password");
  }

  await requireAdminUser();
  const service = createServiceClient();

  const { data, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) {
    if (error.message.toLowerCase().includes("already")) {
      redirect("/admin/users?error=create-exists");
    }
    redirect("/admin/users?error=create-save");
  }

  const userId = data.user?.id;
  if (!userId) {
    redirect("/admin/users?error=create-save");
  }

  if (grantAdmin) {
    const { error: adminError } = await service
      .from("admin_users")
      .upsert({ user_id: userId }, { onConflict: "user_id" });
    if (adminError) {
      redirect("/admin/users?error=create-save");
    }
    revalidatePath("/admin/users");
    redirect("/admin/users?success=created-admin");
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?success=created-user");
}

export async function updateDashboardUserPassword(formData: FormData) {
  const targetUserId = String(formData.get("user_id") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!targetUserId) {
    redirect("/admin/users?error=password-invalid");
  }
  if (password.length < 8) {
    redirect("/admin/users?error=password-short");
  }

  await requireAdminUser();
  const service = createServiceClient();

  const { error } = await service.auth.admin.updateUserById(targetUserId, {
    password,
  });

  if (error) {
    redirect("/admin/users?error=password-save");
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?success=password-updated");
}

export async function setUserDashboardRole(formData: FormData) {
  const targetUserId = String(formData.get("user_id") ?? "").trim();
  const intent = String(formData.get("intent") ?? "");

  if (!targetUserId || (intent !== "make-admin" && intent !== "make-user")) {
    redirect("/admin/users?error=invalid");
  }

  const { userId: actorId } = await requireAdminUser();
  const service = createServiceClient();

  if (intent === "make-admin") {
    const { error } = await service
      .from("admin_users")
      .upsert({ user_id: targetUserId }, { onConflict: "user_id" });
    if (error) {
      redirect("/admin/users?error=save");
    }
    revalidatePath("/admin/users");
    redirect("/admin/users?success=promoted");
  }

  const { count, error: countError } = await service
    .from("admin_users")
    .select("user_id", { count: "exact", head: true });
  if (countError) {
    redirect("/admin/users?error=save");
  }

  if (actorId === targetUserId && (count ?? 0) <= 1) {
    redirect("/admin/users?error=last-admin");
  }

  const { error } = await service.from("admin_users").delete().eq("user_id", targetUserId);
  if (error) {
    redirect("/admin/users?error=save");
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?success=demoted");
}
