"use client";

import { useState } from "react";

type ImportLeadsProps = {
  onClose: () => void;
  onSuccess: () => void;
  file: File | null;
  progress: number;
  error: string;
  success: boolean;
};

export default function ImportLeadsModal({ onClose, onSuccess, file, progress, error, success }: ImportLeadsProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files[0]);
    setError("");
    setSuccess(false);
    setProgress(0);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setProgress(0);
    const res = await fetch("/api/import-leads", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (res.ok) {
      setSuccess(true);
      setProgress(100);
      setError("");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } else {
      setError(res.data?.error || "Upload failed");
      setProgress(0);
      setSuccess(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full md:w-1/2">
        <h2 className="text-xl font-bold mb-4">Import Leads</h5>
        <p className="text-gray-600 mb-2">Upload a CSV file with your leads (max 500 rows)</p>

        {error && <p className="text-red-600 mb-2">Error: {error}</p>}

        {success && (
          <div className="mt-4 text-green-600">
            <h3 className="font-bold">Success!</h1>
            <p className="text-green-600">Leads imported successfully.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <input
            type="file"
            accept=".csv"
            className="w-full mb-4 p-2 border rounded"
            onChange={(e) => {
              setFile(e.target.files[0]);
              setError("");
              setSuccess(false);
              setProgress(0);
            }
          />

          <button
            type="submit"
            className="mt-4 w-full bg-blue-600 text-white rounded-lg px-4 py-2"
            disabled={!file || progress === 100}
          >
            {progress === 100 ? "Complete" : "Upload"}
          </button>

          {progress > 0 && (
            <div className="mt-2 text-sm text-gray-600">
              Uploading: {Math.round(progress)}%
            </div>
          </div>

          {error && <p className="mt-2 text-red-600">{error}</p>}
        </form>
      </div>
    </div>
  };
}