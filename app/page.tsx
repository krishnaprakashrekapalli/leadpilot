import { supabase } from "@/lib/supabase";

export default async function Home() {
  const { error } = await supabase.auth.getSession();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-4xl font-bold">LeadPilot is alive 🚀</h1>
      <p>{error ? `Supabase error: ${error.message}` : "Connected to Supabase ✅"}</p>
    </main>
  );
}