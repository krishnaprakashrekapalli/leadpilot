"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import DraftReview from "./DraftReview";
import ImportLeadsModal from "./ImportLeadsModal";
import { 
  Users, 
  Mail, 
  Send, 
  UserMinus, 
  TrendingUp, 
  Plus, 
  Upload, 
  LogOut,
  LayoutDashboard,
  Kanban,
  FileText
} from "lucide-react";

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
  deal_stage: string;
  deal_value: number;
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
  
  // Track which lead ID is currently open in the review modal
  const [activeReviewLeadId, setActiveReviewLeadId] = useState<string | null>(null);
  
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
      first_name: firstName, last_name: lastName, company, website, email: leadEmail,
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

  // Find the currently active lead being reviewed
  const activeLead = leads.find(l => l.id === activeReviewLeadId);

  if (!userEmail) return <div className="flex h-screen items-center justify-center bg-zinc-950 text-white">Loading LeadPilot...</div>;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* HEADER */}
      <nav className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                <Send size={20} />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">LeadPilot</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="text-[10px] uppercase font-bold text-zinc-500">Pipe Value</p>
                <p className="text-lg font-bold text-green-500 leading-none">
                  ${leads.reduce((acc, curr) => acc + (Number(curr.deal_value) || 0), 0).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => supabase.auth.signOut().then(() => router.replace("/login"))}
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl p-6 lg:p-8">
        {/* STATS SECTION */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Leads", val: stats.total, icon: <Users className="text-blue-500" />, color: "border-blue-500/20" },
            { label: "AI Drafted", val: stats.drafted, icon: <Mail className="text-purple-500" />, color: "border-purple-500/20" },
            { label: "Outbound Sent", val: stats.sent, icon: <Send className="text-green-500" />, color: "border-green-500/20" },
            { label: "Opt-out Rate", val: `${stats.unsubRate}%`, icon: <UserMinus className="text-red-500" />, color: "border-red-500/20" },
          ].map((stat, i) => (
            <div key={i} className={`bg-zinc-900 p-5 border ${stat.color} rounded-2xl shadow-xl transition-transform hover:scale-[1.02]`}>
              <div className="flex justify-between items-start mb-2">
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">{stat.label}</p>
                {stat.icon}
              </div>
              <p className="text-3xl font-black text-white">{stat.val}</p>
            </div>
          ))}
        </div>

        {/* CONTROLS */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <div className="flex p-1 bg-zinc-900 border border-zinc-800 rounded-xl w-full sm:w-auto">
            <button 
              onClick={() => setView("leads")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'leads' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <LayoutDashboard size={16} />
              Leads
            </button>
            <button 
              onClick={() => setView("pipeline")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'pipeline' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <Kanban size={16} />
              Pipeline
            </button>
          </div>
          
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white px-8 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-blue-600/20"
          >
            <Upload size={18} />
            Bulk Import
          </button>
        </div>

        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm animate-pulse">{error}</div>}

        {view === "leads" ? (
          <div className="space-y-6">
            {/* ADD LEAD FORM */}
            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Plus size={16} className="text-blue-500" />
                Add New Prospect
              </h3>
              <form onSubmit={addLead} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { p: "First Name", v: firstName, s: setFirstName },
                  { p: "Last Name", v: lastName, s: setLastName },
                  { p: "Company", v: company, s: setCompany },
                  { p: "Website (https://...)", v: website, s: setWebsite },
                  { p: "Email Address", v: leadEmail, s: setLeadEmail, type: "email" },
                ].map((f, i) => (
                  <input 
                    key={i}
                    type={f.type || "text"}
                    placeholder={f.p} 
                    value={f.v} 
                    onChange={e => f.s(e.target.value)} 
                    className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-zinc-600"
                  />
                ))}
                <button type="submit" className="lg:col-span-5 bg-white text-black font-bold p-2.5 rounded-xl hover:bg-zinc-200 transition-colors shadow-lg">
                  Register Lead
                </button>
              </form>
            </div>

            {/* TABLE */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-zinc-950/50 border-b border-zinc-800">
                    <tr>
                      <th className="px-6 py-4 font-bold text-zinc-400">PROSPECT</th>
                      <th className="px-6 py-4 font-bold text-zinc-400">COMPANY</th>
                      <th className="px-6 py-4 font-bold text-zinc-400 text-center">STATUS</th>
                      <th className="px-6 py-4 font-bold text-zinc-400 text-right">AUTOMATION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-5">
                          <p className="font-bold text-white leading-tight">{lead.first_name} {lead.last_name}</p>
                          <p className="text-[11px] text-zinc-500 font-mono mt-1">{lead.email}</p>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-zinc-300 font-medium">{lead.company || "—"}</span>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            lead.status === 'unsubscribed' ? 'bg-red-500/20 text-red-400 border border-red-500/20' : 
                            lead.status === 'sent' ? 'bg-green-500/20 text-green-400 border border-green-500/20' :
                            lead.status === 'drafted' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                            'bg-zinc-800 text-zinc-400 border border-zinc-700'}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {(lead.status === "new" || lead.status === "rejected") && (
                              <button 
                                onClick={() => draftEmail(lead.id)} 
                                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg text-[11px] font-bold shadow-lg shadow-blue-600/10 transition-all"
                              >
                                Draft AI Copy
                              </button>
                            )}
                            {lead.email_body && (
                              <button
                                onClick={() => setActiveReviewLeadId(lead.id)}
                                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all border border-zinc-700"
                              >
                                <FileText size={14} className="text-blue-400" />
                                {lead.status === 'drafted' ? 'Review & Approve' : 'View History'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {leads.length === 0 && <div className="p-20 text-center text-zinc-600 italic">No leads found. Use the form above to start.</div>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').map(lead => (
              <div key={lead.id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl hover:border-blue-500/50 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-white text-lg">{lead.first_name} {lead.last_name}</h3>
                    <p className="text-xs text-zinc-500">{lead.company}</p>
                  </div>
                  <TrendingUp size={20} className="text-green-500" />
                </div>
                
                <div className="space-y-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Funnel Stage</label>
                    <select 
                      value={lead.deal_stage}
                      onChange={(e) => updateLeadStage(lead.id, e.target.value, lead.deal_value)}
                      className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-xs text-white focus:ring-2 focus:ring-blue-600 outline-none"
                    >
                      <option value="prospect">Prospect</option>
                      <option value="interested">Interested</option>
                      <option value="meeting_booked">Meeting Booked</option>
                      <option value="proposal_sent">Proposal Sent</option>
                      <option value="closed_won">Closed Won</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Potential ROI</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-zinc-600 text-xs">$</span>
                      <input 
                        type="number"
                        defaultValue={lead.deal_value}
                        onBlur={(e) => updateLeadStage(lead.id, lead.deal_stage, Number(e.target.value))}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 pl-6 text-xs text-white font-mono focus:ring-2 focus:ring-blue-600 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').length === 0 && (
              <div className="col-span-full py-20 text-center bg-zinc-900/30 border border-dashed border-zinc-800 rounded-3xl">
                <Kanban className="mx-auto mb-4 text-zinc-700" size={48} />
                <p className="text-zinc-500 font-medium">Pipeline empty. High-intent replies will appear here.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* REVIEW DRAFT MODAL OVERLAY */}
      {activeLead && activeLead.email_body && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-2xl text-left relative animate-in fade-in zoom-in-95 duration-150">
            <div className="absolute top-6 right-6">
              <button 
                onClick={() => setActiveReviewLeadId(null)}
                className="text-zinc-400 hover:text-white bg-zinc-800/50 hover:bg-zinc-800 p-2 rounded-full transition-colors"
              >
                ✕
              </button>
            </div>

            <DraftReview 
              leadId={activeLead.id} 
              subject={activeLead.subject_line} 
              body={activeLead.email_body} 
              status={activeLead.status} 
              onDone={() => {
                loadLeads();
                setActiveReviewLeadId(null);
              }} 
            />
          </div>
        </div>
      )}

      {showModal && <ImportLeadsModal onClose={() => setShowModal(false)} onSuccess={loadLeads} />}
    </main>
  );
}