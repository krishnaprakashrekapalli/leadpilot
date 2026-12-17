"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import DraftReview from "./DraftReview";

type Lead = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  website: string | null;
  email: string;
  status: string;
  subject_line: string | null;
  email_body: string | null;
  reply_category: string | null;
  reply_summary: string | null;
  reply_body: string | null;
  suggested_reply: string | null;
  unsubscribed?: boolean;
};

type Stats = {
  total: number;
  drafted: number;
  sent: number;
  unsubscribed: number;
  unsubRate: number;
};

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, drafted: 0, sent: 0, unsubscribed: 0, unsubRate: 0 });
  const [error, setError] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  const loadLeads = useCallback(async () => {
    const { data, error: dbError } = await supabase
      .from("leads")
      .select("id, first_name, last_name, company, website, email, status, subject_line, email_body, reply_category, reply_summary, reply_body, suggested_reply, unsubscribed")
      .order("created_at", { ascending: false });

    if (dbError) {
      setError(dbError.message);
    } else {
      setLeads(data ?? []);

      // Calculate stats
      const total = data?.length ?? 0;
      const drafted = data?.filter((l) => l.status === "drafted").length ?? 0;
      const sent = data?.filter((l) => l.status === "sent").length ?? 0;
      const unsubscribed = data?.filter((l) => l.status === "unsubscribed").length ?? 0;
      const unsubRate = total > 0 ? Math.round((unsubscribed / total) * 100) : 0;

      setStats({ total, drafted, sent, unsubscribed, unsubRate });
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
    <main className="mx-auto max-w-6xl p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Leads</h1>
        <div className="text-sm">
          {userEmail}{" "}
          <button onClick={logOut} className="ml-2 rounded border px-2 py-1">
            Log out
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">Total Leads</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">Drafted</p>
          <p className="text-2xl font-bold text-blue-600">{stats.drafted}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">Sent</p>
          <p className="text-2xl font-bold text-green-600">{stats.sent}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
          <p className="text-sm font-medium text-gray-600 uppercase tracking-wider">Unsubscribe Rate</p>
          <p className="text-2xl font-bold text-red-600">{stats.unsubRate}%</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Leads Table</h2>
          <p className="text-xs text-gray-500">{stats.total} leads in your account</p>
        </div>
        <div className="text-xs text-gray-500">Updated automatically</div>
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