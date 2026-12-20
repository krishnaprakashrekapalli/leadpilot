"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Check, X, Save, FileText } from "lucide-react";

type Props = {
  leadId: string;
  subject: string | null;
  body: string | null;
  status: string;
  onDone: () => void;
};

export default function DraftReview({ leadId, subject, body, status, onDone }: Props) {
  const [subjectText, setSubjectText] = useState(subject ?? "");
  const [bodyText, setBodyText] = useState(body ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const locked = status === "approved" || status === "sent" || status === "rejected";
  const wordCount = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;

  async function save(newStatus: "drafted" | "approved" | "rejected") {
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("leads")
      .update({ subject_line: subjectText, email_body: bodyText, status: newStatus })
      .eq("id", leadId);

    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    onDone();
  }

  return (
    <div className="flex flex-col gap-6 text-zinc-200">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600/10 p-2 rounded-xl text-blue-400 border border-blue-500/20">
            <FileText size={22} />
          </div>
          <div>
            <h3 className="font-bold text-white text-xl">Review & Edit AI Copy</h3>
            <p className="text-xs text-zinc-400">Refine the personalized outbound draft before approval.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Subject Line</label>
        <input
          value={subjectText}
          onChange={(e) => setSubjectText(e.target.value)}
          disabled={locked}
          className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 font-medium text-white text-sm focus:ring-2 focus:ring-blue-600 outline-none disabled:opacity-50 transition-all"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Email Body</label>
        <textarea
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          disabled={locked}
          rows={14}
          className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm text-white focus:ring-2 focus:ring-blue-600 outline-none resize-y leading-relaxed disabled:opacity-50 font-sans shadow-inner"
        />
        <div className="flex justify-between items-center text-xs text-zinc-500 px-1">
          <span>Target: &lt; 75 words</span>
          <span className={wordCount > 75 ? "text-amber-500 font-bold" : "text-zinc-400"}>{wordCount} words</span>
        </div>
      </div>

      {!locked && (
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-zinc-800">
          <button 
            onClick={() => save("drafted")} 
            disabled={saving} 
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
          >
            <Save size={15} /> Save Edits
          </button>
          <button 
            onClick={() => save("rejected")} 
            disabled={saving} 
            className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-5 py-2.5 rounded-xl text-xs font-bold transition-all"
          >
            <X size={15} /> Reject
          </button>
          <button 
            onClick={() => save("approved")} 
            disabled={saving} 
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-8 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-green-600/20 transition-all"
          >
            <Check size={15} /> Approve & Queue
          </button>
        </div>
      )}

      {locked && (
        <p className="text-xs font-bold text-center text-zinc-500 py-3 bg-zinc-950/50 rounded-xl border border-zinc-800">
          Draft is locked (Status: {status.toUpperCase()})
        </p>
      )}

      {message && <p className="text-xs text-red-500">{message}</p>}
    </div>
  );
}