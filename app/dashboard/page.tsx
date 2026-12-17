"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import DraftReview from "./DraftReview";
import ImportLeadsModal from "./ImportLeadsModal";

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
  created_at?: string;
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
  const [showModal, setShowModal] = useState(false);
  
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  const loadLeads = useCallback(async () => {
    const { data } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      const leadsData = data ?? [];
      setLeads(leadsData);
      
      const total = leadsData.length;
      const drafted = leadsData.filter(l => l.status === "drafted").length;
      const sent = leadsData.filter(l => l.status === "sent").length;
      const unsubscribed = leadsData.filter(l => l.unsubscribed).length;
      const unsubRate = total > 0 ? Math.round((unsubscribed / total) * 100) : 0;
      
      setStats({ total, drafted, sent, unsubscribed, unsubRate });
      setError("");
    }
  }, [setLeads, setStats, setError, error]); // Added 'error' here// Adding these 3 dependencies fixes the warning

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/login");
      else {
        setUserEmail(data.session.user.email ?? null);
        loadLeads();
      }
    });
  }, [router, loadLeads]);

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("leads").insert({
      first_name: firstName, last_name: lastName, company, website, email: leadEmail,
    });
    if (error) setError(error.message);
    else {
      setFirstName(""); setLastName(""); setCompany(""); setWebsite(""); setLeadEmail("");
      loadLeads();
    }
  };

  const draftEmail = async (leadId: string) => {
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
      body: JSON.stringify({ leadId }),
    });
    if (!res.ok) setError("Drafting failed");
    else loadLeads();
  };

  if (!userEmail) return <main className="p-8">Loading…</main>;

  return (
    <main className="mx-auto max-w-6xl p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Leads</h1>
        <button onClick={() => supabase.auth.signOut().then(() => router.replace("/login"))} className="border px-2 py-1">Log out</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {Object.entries(stats).map(([key, val]) => (
          <div key={key} className="bg-white p-4 border rounded">
            <p className="text-xs uppercase text-gray-500">{key}</p>
            <p className="text-2xl font-bold">{key === 'unsubRate' ? `${val}%` : val}</p>
          </div>
        ))}
      </div>

      <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Import Leads</button>

      <form onSubmit={addLead} className="mt-6 grid grid-cols-2 gap-3">
        <input placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} className="border p-2" />
        <input placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} className="border p-2" />
        <input placeholder="Company" value={company} onChange={e => setCompany(e.target.value)} className="border p-2" />
        <input placeholder="Website" value={website} onChange={e => setWebsite(e.target.value)} className="border p-2" />
        <input type="email" placeholder="Email" value={leadEmail} onChange={e => setLeadEmail(e.target.value)} className="col-span-2 border p-2" required />
        <button type="submit" className="col-span-2 bg-black text-white p-2">Add lead</button>
      </form>

      <table className="mt-8 w-full text-sm">
        <thead><tr className="border-b text-left"><th>Name</th><th>Company</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-b">
              <td>{lead.first_name} {lead.last_name}</td>
              <td>{lead.company}</td>
              <td>
                 <span className={`px-2 py-0.5 rounded capitalize ${lead.status === 'unsubscribed' ? 'bg-red-100 text-red-700' : 'bg-gray-100'}`}>
                   {lead.status}
                 </span>
              </td>
              <td>
                {lead.status === "new" && <button onClick={() => draftEmail(lead.id)} className="border px-2 py-1">Draft</button>}
                {lead.email_body && <details><summary>Review</summary><DraftReview leadId={lead.id} subject={lead.subject_line} body={lead.email_body} status={lead.status} onDone={loadLeads} /></details>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && <ImportLeadsModal onClose={() => setShowModal(false)} onSuccess={loadLeads} />}
    </main>
  );
}