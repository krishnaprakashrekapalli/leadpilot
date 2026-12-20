import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Papa from "papaparse";

// Define exactly what a CSV row looks like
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
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const text = await file.text();
    
    // Explicitly tell Papa Parse to use our CsvRow type
    const { data, errors } = Papa.parse<CsvRow>(text, {
      header: true,
      skipEmptyLines: true,
    });

    if (errors.length > 0) {
      return NextResponse.json({ error: "Invalid CSV format" }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Map the rows to our database schema without using 'any'
    const leadsToInsert = data.map((row) => ({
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