"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, Bot, Terminal, Layers, Box, Activity } from "lucide-react";
import { useEffect, useRef } from "react";

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Subtle interactive 3D particle grid animation effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const particles: { x: number; y: number; z: number; vx: number; vy: number }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * 400,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    const render = () => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.z -= 0.5;

        if (p.z <= 0) p.z = 400;

        const k = 250 / p.z;
        const px = p.x * k + width / 2;
        const py = p.y * k + height / 2;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const size = Math.max(1, (1 - p.z / 400) * 3);
          ctx.fillStyle = `rgba(255, 255, 255, ${1 - p.z / 400})`;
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

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black font-sans antialiased overflow-hidden">
      {/* 3D BACKGROUND CANVAS */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-40 z-0" />

      {/* NAVBAR */}
      <nav className="border-b border-neutral-900 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white text-black p-2.5 rounded-2xl shadow-2xl flex items-center justify-center font-black">
                <Box size={18} />
              </div>
              <span className="text-xl font-black tracking-tighter text-white">LeadPilot</span>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="/login"
                className="text-xs font-semibold text-neutral-400 hover:text-white px-5 py-2.5 rounded-xl border border-neutral-800 hover:border-neutral-700 bg-neutral-900/50 transition-all"
              >
                Sign In
              </Link>
              <Link 
                href="/dashboard"
                className="flex items-center gap-2 bg-white text-black hover:bg-neutral-200 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xl active:scale-95"
              >
                Launch App <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-28 pb-20 md:pt-44 md:pb-32 z-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-bold mb-8 shadow-inner">
            <Activity size={13} className="text-neutral-400 animate-pulse" /> Autonomous B2B Infrastructure
          </div>
          
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white mb-8 leading-[1.02]">
            Precision Outbound <br />
            <span className="text-neutral-500">At Scale.</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-neutral-400 max-w-2xl mx-auto mb-12 leading-relaxed font-normal">
            The minimal, high-conversion growth engine. Scrapes prospect positioning, generates context-aware AI copy with Claude, secures human approval, and classifies replies.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-3 bg-white text-black hover:bg-neutral-200 px-9.5 py-4.5 rounded-2xl font-bold text-sm transition-all shadow-2xl active:scale-95"
            >
              Get Started <ArrowRight size={16} />
            </Link>
            <a 
              href="#architecture"
              className="w-full sm:w-auto text-neutral-300 hover:text-white px-8 py-4.5 rounded-2xl font-semibold text-sm transition-all border border-neutral-800 bg-neutral-900/60 shadow-lg"
            >
              View System Specs
            </a>
          </div>

          {/* 3D FLOATING CARD PREVIEW */}
          <div className="mt-24 mx-auto max-w-4xl bg-neutral-950 border border-neutral-800 rounded-3xl p-8 shadow-[0_0_50px_rgba(255,255,255,0.05)] text-left relative group hover:border-neutral-700 transition-all">
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-neutral-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-neutral-700" />
                <div className="w-3 h-3 rounded-full bg-neutral-600" />
                <div className="w-3 h-3 rounded-full bg-neutral-500" />
                <span className="ml-2 text-xs font-mono text-neutral-500">leadpilot-core-daemon</span>
              </div>
              <div className="text-xs font-mono text-neutral-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" /> Ready
              </div>
            </div>
            <div className="font-mono text-xs sm:text-sm space-y-3 text-neutral-300">
              <p className="text-neutral-500">$ leadpilot --pipeline initialize</p>
              <p className="text-neutral-300">➜ Loading Supabase RLS instance...</p>
              <p className="text-neutral-300">➜ Connecting Jina AI web-reader daemon...</p>
              <p className="text-white font-bold">✔ System initialized. 0 errors, 0 warnings. Awaiting outbound triggers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURE / FEATURES */}
      <section id="architecture" className="py-28 border-t border-neutral-900 bg-neutral-950 relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-xs font-black uppercase tracking-widest text-neutral-500 mb-3">Architecture</h2>
            <p className="text-3xl sm:text-4xl font-black text-white">Engineered for Absolute Reliability</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Bot className="text-white" size={24} />,
                title: "Jina + Claude Engine",
                desc: "Cleans raw DOM markup into Markdown tokens, allowing Claude to synthesize tailored insights rather than outputting generic templates."
              },
              {
                icon: <ShieldCheck className="text-white" size={24} />,
                title: "Strict Human Gate",
                desc: "No automated messages fire without verification. Review queues give operators final sign-off with edit and reject capabilities."
              },
              {
                icon: <Zap className="text-white" size={24} />,
                title: "Intent Parsing",
                desc: "IMAP stream monitors responses 24/7, categorizing buyer replies into positive intent or instant opt-outs."
              }
            ].map((f, i) => (
              <div key={i} className="bg-neutral-900/50 border border-neutral-800/80 p-8 rounded-3xl shadow-xl hover:border-neutral-700 transition-all group">
                <div className="p-3.5 rounded-2xl bg-black border border-neutral-800 w-fit mb-6">{f.icon}</div>
                <h3 className="text-lg font-bold text-white mb-3">{f.title}</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-28 border-t border-neutral-900 relative z-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="bg-neutral-900 border border-neutral-800 p-12 sm:p-16 rounded-[2.5rem] text-center relative overflow-hidden shadow-2xl">
            <div className="max-w-2xl mx-auto space-y-6 relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black text-white">Deploy Your Growth Pipeline</h2>
              <p className="text-neutral-400 text-sm">Compliant with CAN-SPAM and GDPR. Built with Next.js, TypeScript, and Supabase.</p>
              <div className="pt-4">
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center gap-3 bg-white text-black hover:bg-neutral-200 px-9 py-4 rounded-2xl font-black text-sm transition-all shadow-2xl active:scale-95"
                >
                  Enter Dashboard <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-neutral-900 py-12 text-center text-xs text-neutral-600 z-10 relative">
        <p>© 2026 LeadPilot Technologies. Monolith Architecture.</p>
      </footer>
    </div>
  );
}