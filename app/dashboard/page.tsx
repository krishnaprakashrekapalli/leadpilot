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
  // Pipeline fields
  deal_stage: string;
  deal_value: number;
  notes: string | null;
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
  const [view, setView] = useState<"leads" | "pipeline">("leads");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, drafted: 0, sent: 0, unsubscribed: 0, unsubRate: 0 });
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  
  // Lead Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  const loadLeads = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      const leadsData = (data as Lead[]) ?? [];
      setLeads(leadsData);
      
      const total = leadsData.length;
      const drafted = leadsData.filter(l => l.status === "drafted").length;
      const sent = leadsData.filter(l => l.status === "sent").length;
      const unsubscribed = leadsData.filter(l => l.unsubscribed).length;
      const unsubRate = total > 0 ? Math.round((unsubscribed / total) * 100) : 0;
      
      setStats({ total, drafted, sent, unsubscribed, unsubRate });
      setError("");
    }
  }, []);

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
    const { error: insertError } = await supabase.from("leads").insert({
      first_name: firstName, 
      last_name: lastName, 
      company, 
      website, 
      email: leadEmail,
    });
    if (insertError) setError(insertError.message);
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

  const updateLeadStage = async (leadId: string, stage: string, value: number) => {
    const { error: updateError } = await supabase
      .from("leads")
      .update({ deal_stage: stage, deal_value: value })
      .eq("id", leadId);

    if (updateError) setError(updateError.message);
    else loadLeads();
  };

  if (!userEmail) return <main className="p-8">Loading…</main>;

  return (
    <main className="mx-auto max-w-6xl p-8">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">LeadPilot</h1>
          <p className="text-sm text-gray-500 mt-1">Signed in as {userEmail}</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="text-right mr-4">
             <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Potential Revenue</p>
             <p className="text-2xl font-black text-green-600">
               ${leads.reduce((acc, curr) => acc + (Number(curr.deal_value) || 0), 0).toLocaleString()}
             </p>
          </div>
          <button 
            onClick={() => supabase.auth.signOut().then(() => router.replace("/login"))} 
            className="border px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Log out
          </button>
        </div>
      </div>

      {/* VIEW TOGGLE & ACTIONS */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
          <button 
            onClick={() => setView("leads")}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'leads' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Leads List
          </button>
          <button 
            onClick={() => setView("pipeline")}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'pipeline' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Sales Pipeline
          </button>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold transition-all shadow-md active:scale-95"
        >
          Bulk Import
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 border rounded-2xl shadow-sm">
          <p className="text-xs uppercase font-bold text-gray-400">Total Leads</p>
          <p className="text-3xl font-black">{stats.total}</p>
        </div>
        <div className="bg-white p-6 border rounded-2xl shadow-sm">
          <p className="text-xs uppercase font-bold text-gray-400">AI Drafted</p>
          <p className="text-3xl font-black text-blue-600">{stats.drafted}</p>
        </div>
        <div className="bg-white p-6 border rounded-2xl shadow-sm">
          <p className="text-xs uppercase font-bold text-gray-400">Outbound Sent</p>
          <p className="text-3xl font-black text-green-600">{stats.sent}</p>
        </div>
        <div className="bg-white p-6 border rounded-2xl shadow-sm">
          <p className="text-xs uppercase font-bold text-gray-400">Opt-out Rate</p>
          <p className="text-3xl font-black text-red-500">{stats.unsubRate}%</p>
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-red-600 p-3 bg-red-50 rounded-lg">{error}</p>}

      {/* CONDITIONAL VIEW RENDERING */}
      {view === "leads" ? (
        <>
          <form onSubmit={addLead} className="mb-8 grid grid-cols-2 md:grid-cols-5 gap-3 p-6 bg-gray-50 rounded-2xl border">
            <input placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} className="border p-2 rounded-lg text-sm" />
            <input placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} className="border p-2 rounded-lg text-sm" />
            <input placeholder="Company" value={company} onChange={e => setCompany(e.target.value)} className="border p-2 rounded-lg text-sm" />
            <input placeholder="Website" value={website} onChange={e => setWebsite(e.target.value)} className="border p-2 rounded-lg text-sm" />
            <input type="email" placeholder="Email" value={leadEmail} onChange={e => setLeadEmail(e.target.value)} className="border p-2 rounded-lg text-sm" required />
            <button type="submit" className="md:col-span-5 bg-black text-white p-2 rounded-lg font-bold hover:bg-gray-800 transition-colors">Add New Lead</button>
          </form>

          <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-700">Prospect</th>
                  <th className="px-6 py-4 font-bold text-gray-700">Company</th>
                  <th className="px-6 py-4 font-bold text-gray-700">Status</th>
                  <th className="px-6 py-4 font-bold text-gray-700">AI Outbound</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold">{lead.first_name} {lead.last_name}</p>
                      <p className="text-xs text-gray-400">{lead.email}</p>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">{lead.company}</td>
                    <td className="px-6 py-4">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                         lead.status === 'unsubscribed' ? 'bg-red-100 text-red-700' : 
                         lead.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                         lead.status === 'drafted' ? 'bg-purple-100 text-purple-700' :
                         'bg-gray-100 text-gray-600'}`}>
                         {lead.status}
                       </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        {(lead.status === "new" || lead.status === "rejected") && (
                          <button onClick={() => draftEmail(lead.id)} className="bg-black text-white px-3 py-1 rounded-md text-xs font-bold hover:bg-gray-800">Draft AI Email</button>
                        )}
                        {lead.email_body && (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-blue-600 font-bold hover:underline">Review Draft</summary>
                            <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                              <DraftReview leadId={lead.id} subject={lead.subject_line} body={lead.email_body} status={lead.status} onDone={loadLeads} />
                            </div>
                          </details>
                        )}
                        {lead.reply_category && (
                          <div className="mt-1 p-2 bg-purple-50 rounded border border-purple-100">
                             <p className="font-bold text-purple-700">Reply: {lead.reply_category}</p>
                             <p className="text-[10px] text-purple-600">{lead.reply_summary}</p>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* PIPELINE VIEW */
        <div className="space-y-4">
          {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').map(lead => (
            <div key={lead.id} className="p-6 bg-white border rounded-2xl shadow-sm flex items-center justify-between hover:border-green-300 transition-colors">
              <div>
                <h3 className="font-black text-lg">{lead.first_name} {lead.last_name}</h3>
                <p className="text-sm text-gray-500">{lead.company} • {lead.email}</p>
                <div className="flex gap-2 mt-2">
                   <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{lead.reply_category}</span>
                   <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{lead.deal_stage}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400">Deal Stage</label>
                  <select 
                    value={lead.deal_stage}
                    onChange={(e) => updateLeadStage(lead.id, e.target.value, lead.deal_value)}
                    className="rounded-lg border p-2 text-sm bg-gray-50 font-bold"
                  >
                    <option value="prospect">Prospect</option>
                    <option value="interested">Interested</option>
                    <option value="meeting_booked">Meeting Booked</option>
                    <option value="proposal_sent">Proposal Sent</option>
                    <option value="closed_won">Closed Won</option>
                    <option value="closed_lost">Closed Lost</option>
                  </select>
                </div>
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400">Deal Value</label>
                  <div className="flex items-center border rounded-lg p-2 bg-gray-50">
                    <span className="text-gray-400 text-sm mr-1">$</span>
                    <input 
                      type="number"
                      defaultValue={lead.deal_value}
                      onBlur={(e) => updateLeadStage(lead.id, lead.deal_stage, Number(e.target.value))}
                      className="w-24 text-sm outline-none bg-transparent font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').length === 0 && (
            <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed">
             <p className="text-gray-400 font-medium text-lg">No &quot;Hot&quot; leads in the pipeline yet.</p>
              <p className="text-sm text-gray-400 mt-1">Start sending outbound to see interested replies here!</p>
            </div>
          )}
        </div>
      )}

      {showModal && <ImportLeadsModal onClose={() => setShowModal(false)} onSuccess={loadLeads} />}
    </main>
  );
}