import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient;

export function supabase() {
  client ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
  return client;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const { data: { session } } = await supabase().auth.getSession();
  if (!session) throw new Error("Please log in.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + session.access_token);
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
    ...options, headers, cache: "no-store", redirect: "error",
  });
  if (response.status === 401) {
    const { data } = await supabase().auth.getSession();
    if (data.session?.access_token === session.access_token) {
      await supabase().auth.signOut({ scope: "local" });
    }
  }
  return response;
}
