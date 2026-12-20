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
  FileText,
  Sparkles,
  Trash2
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

  const deleteLead = async (leadId: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    
    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("id", leadId);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      loadLeads();
    }
  };

  const activeLead = leads.find(l => l.id === activeReviewLeadId);

  if (!userEmail) return <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-200">Loading LeadPilot...</div>;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* HEADER */}
      <nav className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                <Sparkles size={18} />
              </div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">LeadPilot</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden md:block text-right">
                <p className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Pipeline Value</p>
                <p className="text-base font-black text-emerald-400 leading-tight">
                  ${leads.reduce((acc, curr) => acc + (Number(curr.deal_value) || 0), 0).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => supabase.auth.signOut().then(() => router.replace("/login"))}
                className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700/50 transition-all"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl p-6 lg:p-8 space-y-8">
        {/* STATS SECTION */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Leads", val: stats.total, icon: <Users className="text-indigo-400" size={18} />, color: "from-indigo-500/10 to-transparent border-indigo-500/20" },
            { label: "AI Drafted", val: stats.drafted, icon: <Mail className="text-violet-400" size={18} />, color: "from-violet-500/10 to-transparent border-violet-500/20" },
            { label: "Outbound Sent", val: stats.sent, icon: <Send className="text-emerald-400" size={18} />, color: "from-emerald-500/10 to-transparent border-emerald-500/20" },
            { label: "Opt-out Rate", val: `${stats.unsubRate}%`, icon: <UserMinus className="text-rose-400" size={18} />, color: "from-rose-500/10 to-transparent border-rose-500/20" },
          ].map((stat, i) => (
            <div key={i} className={`bg-gradient-to-b ${stat.color} bg-slate-900/80 p-5 border rounded-2xl shadow-xl backdrop-blur-sm transition-all hover:border-slate-700`}>
              <div className="flex justify-between items-start mb-3">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{stat.label}</p>
                <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50">{stat.icon}</div>
              </div>
              <p className="text-3xl font-black text-white tracking-tight">{stat.val}</p>
            </div>
          ))}
        </div>

        {/* CONTROLS */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-2xl w-full sm:w-auto shadow-inner">
            <button 
              onClick={() => setView("leads")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${view === 'leads' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:text-white'}`}
            >
              <LayoutDashboard size={15} />
              Leads List
            </button>
            <button 
              onClick={() => setView("pipeline")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${view === 'pipeline' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:text-white'}`}
            >
              <Kanban size={15} />
              Sales Pipeline
            </button>
          </div>
          
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold border border-slate-700 transition-all shadow-lg active:scale-95"
          >
            <Upload size={16} className="text-indigo-400" />
            Bulk Import CSV
          </button>
        </div>

        {error && <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-xs font-medium animate-pulse">{error}</div>}

        {view === "leads" ? (
          <div className="space-y-6">
            {/* ADD LEAD FORM */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-6 rounded-3xl shadow-xl backdrop-blur-md">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-2">
                <Plus size={15} className="text-indigo-400" />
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
                    className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-600 font-medium"
                  />
                ))}
                <button type="submit" className="lg:col-span-5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3 rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.99]">
                  Register Prospect
                </button>
              </form>
            </div>

            {/* TABLE */}
            <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-950/60 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-bold text-slate-400 uppercase tracking-wider">Prospect</th>
                      <th className="px-6 py-4 font-bold text-slate-400 uppercase tracking-wider">Company</th>
                      <th className="px-6 py-4 font-bold text-slate-400 uppercase tracking-wider text-center">Status</th>
                      <th className="px-6 py-4 font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-800/40 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-white text-sm">{lead.first_name} {lead.last_name}</p>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">{lead.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-slate-300 font-semibold">{lead.company || "—"}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            lead.status === 'unsubscribed' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                            lead.status === 'sent' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            lead.status === 'drafted' ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' :
                            'bg-slate-800 text-slate-400 border border-slate-700/50'}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {(lead.status === "new" || lead.status === "rejected") && (
                              <button 
                                onClick={() => draftEmail(lead.id)} 
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
                              >
                                <Sparkles size={13} /> Draft AI Copy
                              </button>
                            )}
                            {lead.email_body && (
                              <button
                                onClick={() => setActiveReviewLeadId(lead.id)}
                                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition-all border border-slate-700/80 shadow-sm"
                              >
                                <FileText size={13} className="text-indigo-400" />
                                {lead.status === 'drafted' ? 'Review & Approve' : 'View History'}
                              </button>
                            )}
                            <button
                              onClick={() => deleteLead(lead.id)}
                              title="Delete Lead"
                              className="p-2 bg-slate-800/50 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-xl transition-colors border border-slate-700/50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {leads.length === 0 && <div className="p-20 text-center text-slate-500 italic">No prospects found. Add one above to get started.</div>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').map(lead => (
              <div key={lead.id} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl hover:border-indigo-500/40 transition-colors relative group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => deleteLead(lead.id)}
                    className="p-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-white text-base">{lead.first_name} {lead.last_name}</h3>
                    <p className="text-xs text-slate-400">{lead.company}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <TrendingUp size={16} />
                  </div>
                </div>
                
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Funnel Stage</label>
                    <select 
                      value={lead.deal_stage}
                      onChange={(e) => updateLeadStage(lead.id, e.target.value, lead.deal_value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-semibold text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="prospect">Prospect</option>
                      <option value="interested">Interested</option>
                      <option value="meeting_booked">Meeting Booked</option>
                      <option value="proposal_sent">Proposal Sent</option>
                      <option value="closed_won">Closed Won</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Potential ROI Value</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-xs font-bold">$</span>
                      <input 
                        type="number"
                        defaultValue={lead.deal_value}
                        onBlur={(e) => updateLeadStage(lead.id, lead.deal_stage, Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-7 text-xs text-white font-mono font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').length === 0 && (
              <div className="col-span-full py-24 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl">
                <Kanban className="mx-auto mb-3 text-slate-600" size={40} />
                <p className="text-slate-400 font-semibold text-sm">Pipeline is empty</p>
                <p className="text-xs text-slate-500 mt-1">High-intent replies classified by Claude will appear here.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* REVIEW DRAFT MODAL OVERLAY */}
      {activeLead && activeLead.email_body && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-4xl text-left relative animate-in fade-in zoom-in-95 duration-150">
            <div className="absolute top-6 right-6">
              <button 
                onClick={() => setActiveReviewLeadId(null)}
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-full transition-colors"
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