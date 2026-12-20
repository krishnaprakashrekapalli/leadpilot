"use client";

import Link from "next/link";
import { Sparkles, Send, ArrowRight, ShieldCheck, Zap, Bot, BarChart3, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* NAVBAR */}
      <nav className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                <Sparkles size={18} />
              </div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">LeadPilot</span>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="/login"
                className="text-xs font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all"
              >
                Sign In
              </Link>
              <Link 
                href="/dashboard"
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20"
              >
                Dashboard <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-8">
            <Sparkles size={13} /> AI-Powered B2B Outbound Engine
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white mb-6 leading-[1.1]">
            Turn Cold Traffic Into <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">Booked Sales Meetings</span>
          </h1>
          
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop sending robotic templates. LeadPilot scrapes prospect websites using Jina AI, crafts hyper-personalized cold copy with Claude, handles human approvals, and automatically sorts incoming replies by buyer intent.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-xl shadow-indigo-600/25 active:scale-95"
            >
              Get Started Free <ArrowRight size={16} />
            </Link>
            <a 
              href="#features"
              className="w-full sm:w-auto text-slate-400 hover:text-white px-6 py-4 rounded-2xl font-semibold text-sm transition-colors border border-slate-800 hover:border-slate-700 bg-slate-900/40"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" className="py-20 border-t border-slate-800/80 bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-3">Built for Scale</h2>
            <p className="text-3xl font-black text-white">Everything You Need to Run an Outbound Agency</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Bot className="text-indigo-400" size={24} />,
                title: "Deep AI Research",
                desc: "Automatically extracts prospect positioning, missing website elements, and recent triggers to write context-aware emails."
              },
              {
                icon: <ShieldCheck className="text-violet-400" size={24} />,
                title: "Human-in-the-Loop",
                desc: "Never send raw AI copy blindly. Review, edit, approve, or reject drafts in a spacious executive editor before sending."
              },
              {
                icon: <Zap className="text-emerald-400" size={24} />,
                title: "Intent Reply Catcher",
                desc: "IMAP integration automatically reads incoming replies, classifies them into Interested or Objection, and populates your CRM."
              }
            ].map((f, i) => (
              <div key={i} className="bg-slate-900/80 border border-slate-800/80 p-8 rounded-3xl shadow-xl hover:border-slate-700 transition-all">
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/50 w-fit mb-6">{f.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF / TRUST */}
      <section className="py-20 border-t border-slate-800/80">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-b from-indigo-500/10 to-transparent border border-indigo-500/20 p-8 sm:p-12 rounded-3xl text-center relative overflow-hidden">
            <div className="max-w-2xl mx-auto space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-white">Ready to automate your pipeline?</h2>
              <p className="text-slate-400 text-sm">Join top-performing B2B sales teams scaling their outreach with LeadPilot.</p>
              <div className="pt-2">
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center gap-2 bg-white text-slate-950 hover:bg-slate-200 px-8 py-3.5 rounded-2xl font-black text-sm transition-all shadow-xl"
                >
                  Launch Dashboard <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} LeadPilot. All rights reserved.</p>
      </footer>
    </div>
  );
}