import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Papa from "papaparse";

interface CsvRow {
  "First Name"?: string;
  "first_name"?: string;
  "Last Name"?: string;
  "last_name"?: string;
  "Company"?: string;
  "company"?: string;
  "Website"?: string;
  "website"?: string;
  "Email"?: string;
  "email"?: string;
}

export async function POST(request: Request) {
  try {
    // 1. Get the Auth Token from the header
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const text = await file.text();
    const parseResult = Papa.parse<CsvRow>(text, {
      header: true,
      skipEmptyLines: true,
    });

    // 2. Use Service Role to allow bulk insert, but we need to find the user ID first
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Get user info from the token to assign ownership
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const leadsToInsert = parseResult.data.map((row: CsvRow) => ({
      user_id: user.id, // CRITICAL: This makes the leads show up for YOU
      first_name: row["First Name"] || row["first_name"] || "",
      last_name: row["Last Name"] || row["last_name"] || "",
      company: row["Company"] || row["company"] || "",
      website: row["Website"] || row["website"] || "",
      email: row["Email"] || row["email"] || "",
      status: "new",
    }));

    const { error: dbError } = await supabase.from("leads").insert(leadsToInsert);

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: leadsToInsert.length });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}