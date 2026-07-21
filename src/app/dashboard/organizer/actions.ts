// path: src/app/dashboard/organizer/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase";
import { eventFormSchema } from "@/lib/validation";

export type CreateEventState = {
  error: string | null;
  ok: boolean;
};

export async function createEventAction(
  _prev: CreateEventState,
  formData: FormData,
): Promise<CreateEventState> {
  const raw = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    type: formData.get("type"),
    price: Number(formData.get("price")),
    totalCapacity: Number(formData.get("totalCapacity")),
    city: formData.get("city"),
    venue: (formData.get("venue") as string) || undefined,
    ageLimit: formData.get("ageLimit")
      ? Number(formData.get("ageLimit"))
      : undefined,
  };

  const parsed = eventFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Form doğrulaması başarısız." };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Giriş gerekli." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "organizer" && profile?.role !== "admin") {
    return { ok: false, error: "Organizatör yetkisi gerekli." };
  }

  const values = parsed.data;
  const meta_data =
    values.type === "concert"
      ? {
          city: values.city,
          venue: values.venue ?? "",
          age_limit: values.ageLimit ?? 18,
          category: "concert",
        }
      : {
          city: values.city,
          meeting_point: values.venue ?? "",
          includes_accommodation: false,
          category: "tour",
        };

  const { error } = await supabase.from("events").insert({
    title: values.title,
    slug: values.slug,
    description: values.description,
    type: values.type,
    price: values.price,
    total_capacity: values.totalCapacity,
    remaining_capacity: values.totalCapacity,
    meta_data,
    itinerary: [],
    organizer_id: user.id,
    status: "published",
  });

  if (error) {
    console.error("[createEvent]", error.message);
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Bu slug zaten kullanılıyor."
          : "Etkinlik oluşturulamadı.",
    };
  }

  revalidatePath("/dashboard/organizer");
  revalidatePath("/explore");
  return { ok: true, error: null };
}
