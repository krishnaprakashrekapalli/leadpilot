"use client";

import { useCallback, useEffect, useState, useRef } from "react";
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
  Box,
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  // 3D Background Canvas Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const particles: { x: number; y: number; z: number; vx: number; vy: number }[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * 400,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
      });
    }

    const render = () => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.z -= 0.4;

        if (p.z <= 0) p.z = 400;

        const k = 250 / p.z;
        const px = p.x * k + width / 2;
        const py = p.y * k + height / 2;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const size = Math.max(1, (1 - p.z / 400) * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p.z / 400) * 0.5})`;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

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

  if (!userEmail) return <div className="flex h-screen items-center justify-center bg-black text-white font-mono text-sm">Loading LeadPilot...</div>;

  return (
    <main className="min-h-screen bg-black text-white font-sans selection:bg-white selection:text-black relative overflow-x-hidden">
      {/* 3D BACKGROUND CANVAS */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-30 z-0" />

      {/* HEADER */}
      <nav className="border-b border-neutral-900 bg-black/80 backdrop-blur-2xl sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white text-black p-2.5 rounded-2xl shadow-2xl flex items-center justify-center font-black">
                <Box size={18} />
              </div>
              <span className="text-xl font-black tracking-tighter text-white">LeadPilot</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden md:block text-right">
                <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-500">Pipeline Value</p>
                <p className="text-base font-black text-white leading-tight">
                  ${leads.reduce((acc, curr) => acc + (Number(curr.deal_value) || 0), 0).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => supabase.auth.signOut().then(() => router.replace("/login"))}
                className="flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 px-4 py-2 rounded-xl border border-neutral-800 transition-all"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl p-6 lg:p-8 space-y-8 relative z-10">
        {/* STATS SECTION */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Leads", val: stats.total, icon: <Users className="text-neutral-300" size={18} /> },
            { label: "AI Drafted", val: stats.drafted, icon: <Mail className="text-neutral-300" size={18} /> },
            { label: "Outbound Sent", val: stats.sent, icon: <Send className="text-neutral-300" size={18} /> },
            { label: "Opt-out Rate", val: `${stats.unsubRate}%`, icon: <UserMinus className="text-neutral-300" size={18} /> },
          ].map((stat, i) => (
            <div key={i} className="bg-neutral-950 p-6 border border-neutral-900 rounded-3xl shadow-xl transition-all hover:border-neutral-700">
              <div className="flex justify-between items-start mb-3">
                <p className="text-[10px] uppercase font-mono tracking-widest text-neutral-500">{stat.label}</p>
                <div className="p-2 rounded-xl bg-neutral-900 border border-neutral-800">{stat.icon}</div>
              </div>
              <p className="text-3xl font-black text-white tracking-tight">{stat.val}</p>
            </div>
          ))}
        </div>

        {/* CONTROLS */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex p-1 bg-neutral-950 border border-neutral-900 rounded-2xl w-full sm:w-auto shadow-inner">
            <button 
              onClick={() => setView("leads")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${view === 'leads' ? 'bg-white text-black shadow-xl' : 'text-neutral-400 hover:text-white'}`}
            >
              <LayoutDashboard size={15} />
              Leads List
            </button>
            <button 
              onClick={() => setView("pipeline")}
              className={`flex items-center justify-center gap-2 flex-1 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${view === 'pipeline' ? 'bg-white text-black shadow-xl' : 'text-neutral-400 hover:text-white'}`}
            >
              <Kanban size={15} />
              Sales Pipeline
            </button>
          </div>
          
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 w-full sm:w-auto bg-neutral-900 hover:bg-neutral-800 text-white px-6 py-2.5 rounded-xl text-xs font-bold border border-neutral-800 transition-all shadow-xl active:scale-95"
          >
            <Upload size={16} className="text-neutral-400" />
            Bulk Import CSV
          </button>
        </div>

        {error && <div className="p-4 bg-neutral-900 border border-neutral-700 text-white rounded-2xl text-xs font-medium">{error}</div>}

        {view === "leads" ? (
          <div className="space-y-6">
            {/* ADD LEAD FORM */}
            <div className="bg-neutral-950 border border-neutral-900 p-6 rounded-3xl shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4 flex items-center gap-2">
                <Plus size={15} className="text-white" />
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
                    className="bg-black border border-neutral-800 p-3 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-white transition-all placeholder:text-neutral-700 font-medium"
                  />
                ))}
                <button type="submit" className="lg:col-span-5 bg-white text-black font-bold py-3 rounded-xl text-xs transition-all shadow-2xl hover:bg-neutral-200 active:scale-[0.99]">
                  Register Prospect
                </button>
              </form>
            </div>

            {/* TABLE */}
            <div className="bg-neutral-950 border border-neutral-900 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-black border-b border-neutral-900">
                    <tr>
                      <th className="px-6 py-4 font-bold text-neutral-500 uppercase tracking-wider">Prospect</th>
                      <th className="px-6 py-4 font-bold text-neutral-500 uppercase tracking-wider">Company</th>
                      <th className="px-6 py-4 font-bold text-neutral-500 uppercase tracking-wider text-center">Status</th>
                      <th className="px-6 py-4 font-bold text-neutral-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-900">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-neutral-900/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-white text-sm">{lead.first_name} {lead.last_name}</p>
                          <p className="text-[11px] text-neutral-500 font-mono mt-0.5">{lead.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-neutral-300 font-semibold">{lead.company || "—"}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            lead.status === 'unsubscribed' ? 'bg-white text-black border border-white' : 
                            lead.status === 'sent' ? 'bg-neutral-800 text-white border border-neutral-700' :
                            lead.status === 'drafted' ? 'bg-neutral-900 text-neutral-300 border border-neutral-700' :
                            'bg-black text-neutral-500 border border-neutral-800'}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {(lead.status === "new" || lead.status === "rejected") && (
                              <button 
                                onClick={() => draftEmail(lead.id)} 
                                className="bg-white hover:bg-neutral-200 text-black px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-1.5"
                              >
                                Draft AI Copy
                              </button>
                            )}
                            {lead.email_body && (
                              <button
                                onClick={() => setActiveReviewLeadId(lead.id)}
                                className="flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 px-4 py-2 rounded-xl text-xs font-bold transition-all border border-neutral-800 shadow-sm"
                              >
                                <FileText size={13} className="text-neutral-400" />
                                {lead.status === 'drafted' ? 'Review & Approve' : 'View History'}
                              </button>
                            )}
                            <button
                              onClick={() => deleteLead(lead.id)}
                              title="Delete Lead"
                              className="p-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-500 hover:text-white rounded-xl transition-colors border border-neutral-800"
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
              {leads.length === 0 && <div className="p-20 text-center text-neutral-600 italic">No prospects found. Add one above to get started.</div>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').map(lead => (
              <div key={lead.id} className="bg-neutral-950 border border-neutral-900 p-6 rounded-3xl shadow-xl hover:border-neutral-700 transition-colors relative group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => deleteLead(lead.id)}
                    className="p-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-white text-base">{lead.first_name} {lead.last_name}</h3>
                    <p className="text-xs text-neutral-500">{lead.company}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white">
                    <TrendingUp size={16} />
                  </div>
                </div>
                
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Funnel Stage</label>
                    <select 
                      value={lead.deal_stage}
                      onChange={(e) => updateLeadStage(lead.id, e.target.value, lead.deal_value)}
                      className="bg-black border border-neutral-800 rounded-xl p-2.5 text-xs font-semibold text-white focus:ring-1 focus:ring-white outline-none"
                    >
                      <option value="prospect">Prospect</option>
                      <option value="interested">Interested</option>
                      <option value="meeting_booked">Meeting Booked</option>
                      <option value="proposal_sent">Proposal Sent</option>
                      <option value="closed_won">Closed Won</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Potential ROI Value</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-neutral-600 text-xs font-bold">$</span>
                      <input 
                        type="number"
                        defaultValue={lead.deal_value}
                        onBlur={(e) => updateLeadStage(lead.id, lead.deal_stage, Number(e.target.value))}
                        className="w-full bg-black border border-neutral-800 rounded-xl p-2.5 pl-7 text-xs text-white font-mono font-bold focus:ring-1 focus:ring-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {leads.filter(l => l.reply_category === 'INTERESTED' || l.deal_stage !== 'prospect').length === 0 && (
              <div className="col-span-full py-24 text-center bg-neutral-950 border border-dashed border-neutral-900 rounded-3xl">
                <Kanban className="mx-auto mb-3 text-neutral-700" size={40} />
                <p className="text-neutral-400 font-semibold text-sm">Pipeline is empty</p>
                <p className="text-xs text-neutral-600 mt-1">High-intent replies classified by Claude will appear here.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* REVIEW DRAFT MODAL OVERLAY */}
      {activeLead && activeLead.email_body && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-neutral-800 p-8 rounded-3xl shadow-2xl w-full max-w-4xl text-left relative animate-in fade-in zoom-in-95 duration-150">
            <div className="absolute top-6 right-6">
              <button 
                onClick={() => setActiveReviewLeadId(null)}
                className="text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 p-2 rounded-full transition-colors border border-neutral-800"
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