import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Papa from "papaparse";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Read the file content
    const text = await file.text();
    
    // Parse CSV
    const { data, errors } = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });

    if (errors.length > 0) {
      return NextResponse.json({ error: "Invalid CSV format" }, { status: 400 });
    }

    // Initialize Supabase with Service Role Key to allow bulk insert
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Get the current user session to assign leads to the right owner
    // Note: In a production app, you'd verify the user's JWT here.
    // For the pilot, we'll assume the client is authenticated via the dashboard.

    const leadsToInsert = data.map((row: any) => ({
      first_name: row["First Name"] || row["first_name"] || "",
      last_name: row["Last Name"] || row["last_name"] || "",
      company: row["Company"] || row["company"] || "",
      website: row["Website"] || row["website"] || "",
      email: row["Email"] || row["email"] || "",
      status: "new",
    }));

    const { error: dbError } = await supabase.from("leads").insert(leadsToInsert);

    if (dbError) {
      console.error("DB Error:", dbError);
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: leadsToInsert.length });
  } catch (err: any) {
    console.error("Import Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}