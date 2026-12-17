"use client";

import DraftReview from "./DraftReview";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Lead = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  website: string | null;
  email: string;
  status: string;
  unsubscribed?: boolean;
  subject_line: string | null;
  email_body: string | null;
  reply_category: string | null;
  reply_summary: string | null;
  reply_body: string | null;
  suggested_reply: string | null;
};

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  const loadLeads = useCallback(async () => {
    const { data, error } = await supabase
      .from("leads")
      .select("id, first_name, last_name, company, website, email, status, subject_line, email_body, reply_category, reply_summary, reply_body, suggested_reply")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setLeads(data ?? []);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
      } else {
        setUserEmail(data.session.user.email ?? null);
        loadLeads();
      }
    });
  }, [router, loadLeads]);

  async function addLead(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (website.trim()) {
      try {
        const url = new URL(website.trim());
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
        if (!url.hostname.includes(".")) throw new Error();
      } catch {
        setError("Website must be a full URL like https://example.com");
        return;
      }
    }

    const { error } = await supabase.from("leads").insert({
      first_name: firstName,
      last_name: lastName,
      company,
      website,
      email: leadEmail,
    });

    if (error) {
      setError(error.message);
      return;
    }

    setFirstName("");
    setLastName("");
    setCompany("");
    setWebsite("");
    setLeadEmail("");
    loadLeads();
  }

  async function draftEmail(leadId: string) {
    setError("");
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/draft", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session?.access_token}`,
      },
      body: JSON.stringify({ leadId }),
    });
  
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? `Drafting failed (HTTP ${res.status})`);
      return;
    }
    loadLeads();
  }
  
  async function logOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (!userEmail) {
    return <main className="p-8">Loading…</main>;
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Leads</h1>
        <div className="text-sm">
          {userEmail}{" "}
          <button onClick={logOut} className="ml-2 rounded border px-2 py-1">
          
            Log out
          </button>
        </div>
      </div>

      <form onSubmit={addLead} className="mt-6 grid grid-cols-2 gap-3">
        <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded border p-2" />
        <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded border p-2" />
        <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="rounded border p-2" />
        <input placeholder="Website (https://...)" value={website} onChange={(e) => setWebsite(e.target.value)} className="rounded border p-2" />
        <input type="email" placeholder="Email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} className="col-span-2 rounded border p-2" required />
        <button type="submit" className="col-span-2 rounded bg-black p-2 text-white">
          Add lead
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <table className="mt-8 w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2">Name</th>
            <th>Company</th>
            <th>Email</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
  {leads.map((lead) => (
    <tr key={lead.id} className="border-b align-top">
      <td className="py-2">{lead.first_name} {lead.last_name}</td>
      <td>{lead.company}</td>
      <td>{lead.email}</td>
      <td className="py-2">
  <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${
    lead.status === 'unsubscribed' ? 'bg-red-100 text-red-700' :
    lead.status === 'sent' ? 'bg-blue-100 text-blue-700' :
    lead.status === 'approved' ? 'bg-green-100 text-green-700' :
    'bg-gray-100 text-gray-700'
  }`}>
    {lead.status}
  </span>

  {(lead.status === "new" || lead.status === "rejected") && (
    <button
      onClick={() => draftEmail(lead.id)}
      className="ml-2 rounded border px-2 py-0.5 text-xs"
    >
      Draft email
    </button>
  )}

  {lead.email_body && (
    <details className="mt-1">
      <summary className="cursor-pointer text-blue-600 text-xs">Review draft</summary>
      <DraftReview
        key={lead.id + lead.status + lead.email_body}
        leadId={lead.id}
        subject={lead.subject_line}
        body={lead.email_body}
        status={lead.status}
        onDone={loadLeads}
      />
    </details>
  )}

  {lead.reply_category && (
    <details className="mt-1">
      <summary className="cursor-pointer text-purple-600 text-xs">
        Reply: {lead.reply_category}
      </summary>
      <div className="mt-1 max-w-xl space-y-2">
        <p className="text-gray-600">{lead.reply_summary}</p>
        <p className="whitespace-pre-wrap rounded border p-2">{lead.reply_body}</p>
        {lead.suggested_reply && (
          <>
            <p className="font-semibold">Suggested reply (not sent)</p>
            <p className="whitespace-pre-wrap rounded border p-2">{lead.suggested_reply}</p>
          </>
        )}
      </div>
    </details>
  )}
</td>
    </tr>
  ))}
</tbody>
      </table>
      {leads.length === 0 && (
        <p className="mt-4 text-sm text-gray-500">No leads yet. Add your first one above.</p>
      )}
    </main>
  );
}