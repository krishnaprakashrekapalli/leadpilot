import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return new Response(
      "<h1>Error</h1><p>Missing email parameter.</p>",
      { status: 400, headers: { "Content-Type": "text/html" } }
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_KEY!
  );

  const { error } = await supabase
    .from("leads")
    .update({ 
      unsubscribed: true, 
      status: "unsubscribed" 
    })
    .eq("email", email.toLowerCase().trim());

  if (error) {
    return new Response(
      "<h1>Error</h1><p>Failed to process unsubscribe. Please try again.</p>",
      { status: 500, headers: { "Content-Type": "text/html" } }
    );
  }

  return new Response(
    `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Unsubscribed</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f9fafb; }
        .card { background: white; padding: 2.5rem; border-radius: 0.5rem; border: 1px solid #e5e7eb; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        h1 { font-size: 1.25rem; font-weight: 600; color: #111827; margin-bottom: 0.5rem; }
        p { color: #6b7280; font-size: 0.875rem; line-height: 1.5; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>You have been unsubscribed</h1>
        <p><strong>${email}</strong> has been removed from all future outreach campaigns.</p>
      </div>
    </body>
    </html>`,
    { status: 200, headers: { "Content-Type": "text/html" } }
  );
}