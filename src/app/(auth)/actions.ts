// path: src/app/(auth)/actions.ts
"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/demo-events";
import { safeInternalPath } from "@/lib/safe-redirect";
import { createServerClient } from "@/lib/supabase";
import { authCredentialsSchema } from "@/lib/validation";

export type AuthActionState = {
  error: string | null;
};

function mapAuthError(error: { message: string; status?: number }): string {
  const msg = error.message.toLowerCase();
  if (
    msg.includes("already registered") ||
    msg.includes("already been registered") ||
    msg.includes("user already exists")
  ) {
    return "Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.";
  }
  if (msg.includes("rate limit") || msg.includes("email rate")) {
    return "Çok fazla deneme. Birkaç dakika sonra tekrar deneyin.";
  }
  if (
    msg.includes("fetch failed") ||
    msg.includes("network") ||
    msg.includes("enotfound")
  ) {
    return "Supabase’e bağlanılamıyor. .env.local içindeki URL ve anahtarları kontrol edin.";
  }
  if (msg.includes("invalid login")) {
    return "E-posta veya şifre hatalı.";
  }
  return "İşlem başarısız. Lütfen tekrar deneyin.";
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase henüz yapılandırılmadı. .env.local dosyasına gerçek proje URL ve anon key ekleyin.",
    };
  }

  const parsed = authCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Geçersiz e-posta veya şifre formatı." };
  }

  try {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return { error: mapAuthError(error) };
    }
  } catch {
    return {
      error:
        "Supabase’e bağlanılamıyor. .env.local içindeki URL ve anahtarları kontrol edin.",
    };
  }

  redirect(safeInternalPath(formData.get("next"), "/explore"));
}

export async function registerAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Kayıt için gerçek Supabase projesi gerekir. .env.local dosyasındaki example.supabase.co değerlerini kendi projenizle değiştirin, sonra schema.sql çalıştırın.",
    };
  }

  const parsed = authCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName") || undefined,
  });

  if (!parsed.success) {
    return { error: "Form alanlarını kontrol edin (şifre min. 8 karakter)." };
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName ?? "",
        },
      },
    });

    if (error) {
      return { error: mapAuthError(error) };
    }

    // Supabase sometimes returns user with empty identities when email exists
    // and "Confirm email" is on — treat as already registered.
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        error: "Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.",
      };
    }
  } catch {
    return {
      error:
        "Supabase’e bağlanılamıyor. .env.local içindeki URL ve anahtarları kontrol edin.",
    };
  }

  redirect("/explore");
}

export async function signOutAction() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
