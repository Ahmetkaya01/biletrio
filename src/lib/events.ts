// path: src/lib/events.ts
import {
  DEMO_EVENTS,
  filterDemoEvents,
  isSupabaseConfigured,
} from "@/lib/demo-events";
import { logSupabaseFallback } from "@/lib/supabase-errors";
import { createServerClient } from "@/lib/supabase";
import type { Event } from "@/lib/types";

/**
 * DB rows win on slug collision. Demo fills gaps so a partial seed
 * (e.g. only Tokat tours) does not hide the rest of the catalog.
 */
function mergeCatalog(dbEvents: Event[]): Event[] {
  const bySlug = new Map<string, Event>();
  for (const event of DEMO_EVENTS) {
    bySlug.set(event.slug, event);
  }
  for (const event of dbEvents) {
    bySlug.set(event.slug, event);
  }
  return Array.from(bySlug.values()).sort((a, b) =>
    a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0,
  );
}

function applyFilters(
  events: Event[],
  opts: { q: string; city: string; category: string },
): Event[] {
  const { q, city, category } = opts;
  return events.filter((event) => {
    if (category === "concert" || category === "tour") {
      if (event.type !== category) return false;
    }
    if (city) {
      const eventCity =
        typeof event.meta_data?.city === "string" ? event.meta_data.city : "";
      if (eventCity !== city) return false;
    }
    if (q) {
      const hay = `${event.title} ${event.description}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });
}

export async function loadPublishedEvents(opts?: {
  q?: string;
  city?: string;
  category?: string;
}): Promise<{ events: Event[]; demo: boolean }> {
  const q = opts?.q?.trim() ?? "";
  const city = opts?.city?.trim() ?? "";
  const category = opts?.category?.trim() ?? "";
  const filters = { q, city, category };

  if (!isSupabaseConfigured()) {
    return {
      events: filterDemoEvents(filters),
      demo: true,
    };
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error || !data) {
      logSupabaseFallback("events", error?.message);
      return {
        events: filterDemoEvents(filters),
        demo: true,
      };
    }

    if (data.length === 0) {
      return {
        events: filterDemoEvents(filters),
        demo: true,
      };
    }

    const catalog = mergeCatalog(data as Event[]);
    return {
      events: applyFilters(catalog, filters),
      demo: false,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logSupabaseFallback("events", message);
    return {
      events: filterDemoEvents(filters),
      demo: true,
    };
  }
}
