"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";

type ImportLeadsProps = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function ImportLeadsModal({
  onClose,
  onSuccess,
}: ImportLeadsProps) {
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState("");
  const [localSuccess, setLocalSuccess] = useState(false);
  const [localProgress, setLocalProgress] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localFile) {
      setLocalError("Please select a CSV file");
      return;
    }

    // --- ADDED THIS SECTION ---
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setLocalError("You must be logged in to upload leads");
      return;
    }
    // ---------------------------

    const formData = new FormData();
    formData.append("file", localFile);

    setLocalProgress(0);
    const res = await fetch("/api/import-leads", {
      method: "POST",
      headers: {
        // --- ADDED THIS HEADER ---
        Authorization: `Bearer ${sessionData.session.access_token}`,
      },
      body: formData,
    });

    if (res.ok) {
      setLocalSuccess(true);
      setLocalProgress(100);
      setLocalError("");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } else {
      const errorData = await res.json().catch(() => ({}));
      setLocalError(errorData.error || "Upload failed");
      setLocalProgress(0);
      setLocalSuccess(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full md:w-1/2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Import Leads</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <p className="text-gray-600 mb-2">Upload a CSV file with your leads (max 500 rows)</p>

        {localError && <p className="text-red-600 mb-2">Error: {localError}</p>}

        {localSuccess && (
          <div className="mt-4 text-green-600">
            <h3 className="font-bold">Success!</h3>
            <p className="text-green-600">Leads imported successfully.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4">
          <input
            type="file"
            accept=".csv"
            className="w-full mb-4 p-2 border rounded"
            onChange={(e) => {
              if (e.target.files) {
                setLocalFile(e.target.files[0]);
              }
              setLocalError("");
              setLocalSuccess(false);
              setLocalProgress(0);
            }}
          />

          <button
            type="submit"
            className="mt-4 w-full bg-blue-600 text-white rounded-lg px-4 py-2"
            disabled={!localFile || localProgress === 100}
          >
            {localProgress === 100 ? "Complete" : "Upload"}
          </button>

          {localProgress > 0 && (
            <div className="mt-2 text-sm text-gray-600">
              Uploading: {Math.round(localProgress)}%
            </div>
          )}
        </form>
      </div>
    </div>
  );
}