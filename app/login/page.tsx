"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(mode: "signup" | "login") {
    setMessage("");
    const { error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage(error.message);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit("login");
        }}
        className="flex w-80 flex-col gap-3"
      >
        <h1 className="text-2xl font-bold">LeadPilot</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded border p-2"
          required
        />
        <input
          type="password"
          placeholder="Password (6+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded border p-2"
          required
        />
        <button type="submit" className="rounded bg-black p-2 text-white">
          Log in
        </button>
        <button
          type="button"
          onClick={() => submit("signup")}
          className="rounded border p-2"
        >
          Create account
        </button>
        {message && <p className="text-sm text-red-600">{message}</p>}
      </form>
    </main>
  );
}