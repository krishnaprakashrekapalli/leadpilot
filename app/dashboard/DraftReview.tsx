"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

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
    <div className="mt-2 flex max-w-xl flex-col gap-2">
      <input
        value={subjectText}
        onChange={(e) => setSubjectText(e.target.value)}
        disabled={locked}
        className="rounded border p-2 font-semibold"
      />
      <textarea
        value={bodyText}
        onChange={(e) => setBodyText(e.target.value)}
        disabled={locked}
        rows={7}
        className="rounded border p-2"
      />
      <p className="text-xs text-gray-500">{wordCount} words</p>

      {!locked && (
        <div className="flex gap-2">
          <button onClick={() => save("drafted")} disabled={saving} className="rounded border px-3 py-1">
            Save edits
          </button>
          <button onClick={() => save("approved")} disabled={saving} className="rounded bg-green-600 px-3 py-1 text-white">
            Approve
          </button>
          <button onClick={() => save("rejected")} disabled={saving} className="rounded bg-red-600 px-3 py-1 text-white">
            Reject
          </button>
        </div>
      )}
      {message && <p className="text-sm text-red-600">{message}</p>}
    </div>
  );
}