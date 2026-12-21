import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Papa from "papaparse";

interface CsvRow {
  "First Name"?: string; "first_name"?: string;
  "Last Name"?: string; "last_name"?: string;
  "Company"?: string; "company"?: string;
  "Website"?: string; "website"?: string;
  "Email"?: string; "email"?: string;
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const text = await file.text();
    const parseResult = Papa.parse<CsvRow>(text, { header: true, skipEmptyLines: true });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const leadsToInsert = parseResult.data.map((row: CsvRow) => ({
      user_id: user.id,
      first_name: row["First Name"] || row["first_name"] || "",
      last_name: row["Last Name"] || row["last_name"] || "",
      company: row["Company"] || row["company"] || "",
      website: row["Website"] || row["website"] || "",
      email: (row["Email"] || row["email"] || "").trim(),
      status: "new",
    })).filter(lead => lead.email !== "");

    // BULK CHUNKING: Send in batches of 500 to avoid request timeouts/limits
    const CHUNK_SIZE = 500;
    for (let i = 0; i < leadsToInsert.length; i += CHUNK_SIZE) {
      const chunk = leadsToInsert.slice(i, i + CHUNK_SIZE);
      const { error: dbError } = await supabase.from("leads").insert(chunk);
      
      if (dbError) {
        return NextResponse.json({ error: `Batch error: ${dbError.message}` }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, count: leadsToInsert.length });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Server Error" }, { status: 500 });
  }
}