import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  const { leadId } = await request.json();

  if (!token || !leadId) {
    return NextResponse.json({ error: "Missing token or leadId" }, { status: 400 });
  }

  // A Supabase client that acts as the logged-in user, so Row Level Security applies
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );

  const { data, error } = await supabase
    .from("leads")
    .select("id")
    .eq("id", leadId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  try {
    const res = await fetch(process.env.N8N_DRAFT_WEBHOOK_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead_id: leadId }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "n8n failed" }, { status: 502 });
    }
  } catch {
    // n8n unreachable (not running, network error)
    return NextResponse.json({ error: "Automation service unreachable" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}