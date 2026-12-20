"use client";

import Link from "next/link";
import { Sparkles, ArrowRight, ShieldCheck, Zap, Bot, CheckCircle, Terminal, Cpu } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white overflow-hidden">
      {/* AMBIENT GLOW BACKGROUNDS */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-tr from-indigo-600/20 via-violet-600/15 to-transparent blur-[140px] rounded-full pointer-events-none" />

      {/* NAVBAR */}
      <nav className="border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-2xl sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-500/30 border border-indigo-400/30">
                <Sparkles size={20} />
              </div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">LeadPilot</span>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="/login"
                className="text-xs font-semibold text-slate-300 hover:text-white px-5 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 transition-all"
              >
                Sign In
              </Link>
              <Link 
                href="/dashboard"
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xl shadow-indigo-600/30 border border-indigo-400/20 active:scale-95"
              >
                Launch App <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-24 pb-20 md:pt-40 md:pb-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold mb-8 shadow-inner shadow-indigo-500/10">
            <Cpu size={14} className="text-indigo-400 animate-pulse" /> Autonomous B2B Outbound Engine
          </div>
          
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white mb-8 leading-[1.05]">
            Turn Cold Traffic Into <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-emerald-400 bg-clip-text text-transparent">Booked Pipeline</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed font-normal">
            Your AI-native growth team. LeadPilot scrapes prospect websites using Jina AI, crafts hyper-personalized copy with Claude, handles human approvals, and sorts inbound responses by buyer intent.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-9.5 py-4.5 rounded-2xl font-bold text-sm transition-all shadow-2xl shadow-indigo-600/40 border border-indigo-400/30 active:scale-95"
            >
              Start Generating Leads <ArrowRight size={16} />
            </Link>
            <a 
              href="#features"
              className="w-full sm:w-auto text-slate-300 hover:text-white px-8 py-4.5 rounded-2xl font-semibold text-sm transition-all border border-slate-800/80 hover:border-slate-700 bg-slate-900/60 shadow-lg"
            >
              System Architecture
            </a>
          </div>

          {/* MOCK TERMINAL PREVIEW */}
          <div className="mt-20 mx-auto max-w-4xl bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 shadow-2xl backdrop-blur-xl text-left relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-3xl blur opacity-30 group-hover:opacity-50 transition duration-1000 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-mono text-slate-500">leadpilot-core-engine v2.4</span>
                </div>
                <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> Live & Connected
                </div>
              </div>
              <div className="font-mono text-xs sm:text-sm space-y-2 text-slate-300">
                <p className="text-slate-500">$ leadpilot run --target &quot;Digital Marketing Agencies&quot;</p>
                <p className="text-indigo-400">ℹ Sourced 50 verified decision-makers via Apollo.io integration.</p>
                <p className="text-violet-400">ℹ Jina AI parsed website DOM for <span className="text-white underline">acme-growth.io</span>.</p>
                <p className="text-emerald-400 font-bold">✔ Claude Sonnet generated hyper-personalized 3-sentence hook with 98% relevance score.</p>
                <p className="text-slate-400">➔ Queued for executive review in secure dashboard.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" className="py-28 border-t border-slate-800/80 bg-slate-900/20 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-3">Enterprise Capabilities</h2>
            <p className="text-3xl sm:text-4xl font-black text-white">Engineered for Maximum Conversion</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Bot className="text-indigo-400" size={26} />,
                title: "Contextual Web Scraping",
                desc: "Jina Reader transforms messy prospect sites into clean Markdown, allowing Claude to reference actual product offerings, tech stacks, or recent updates."
              },
              {
                icon: <ShieldCheck className="text-violet-400" size={26} />,
                title: "Human Approval Gate",
                desc: "Protect your sending reputation. Every AI draft sits securely in your review queue until your sales team approves or edits it with one click."
              },
              {
                icon: <Zap className="text-emerald-400" size={26} />,
                title: "Automated Intent Sorting",
                desc: "IMAP background workers parse incoming email replies, instantly classifying them into Interested, Objection, or Unsubscribe with zero manual tagging."
              }
            ].map((f, i) => (
              <div key={i} className="bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800/80 p-8 rounded-3xl shadow-xl hover:border-slate-700 transition-all group">
                <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/50 w-fit mb-6 group-hover:scale-110 transition-transform">{f.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-28 border-t border-slate-800/80 relative">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-tr from-indigo-900/40 via-slate-900 to-violet-950/40 border border-indigo-500/30 p-10 sm:p-16 rounded-[2.55rem] text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] pointer-events-none" />
            <div className="max-w-2xl mx-auto space-y-6 relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black text-white">Scale your outbound pipeline today</h2>
              <p className="text-slate-300 text-sm sm:text-base">Deploy your own private instance in minutes. Fully compliant with CAN-SPAM and GDPR.</p>
              <div className="pt-4">
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center gap-3 bg-white text-slate-950 hover:bg-slate-200 px-9 py-4 rounded-2xl font-black text-sm transition-all shadow-2xl active:scale-95"
                >
                  Access Client Dashboard <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 py-12 text-center text-xs text-slate-500">
        <p>© 2026 LeadPilot Technologies. All rights reserved.</p>
      </footer>
    </div>
  );
}