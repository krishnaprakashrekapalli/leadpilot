import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-bold">LeadPilot</h1>
      <p className="max-w-xl text-lg text-gray-600">
        AI-assisted B2B outreach with a human in the loop. Add a prospect, let
        Claude research their website and draft a personalised email, then
        review and approve it before anything is sent.
      </p>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded bg-black px-5 py-2 font-medium text-white"
        >
          Log in
        </Link>
        <Link
          href="/dashboard"
          className="rounded border border-gray-400 px-5 py-2 font-medium"
        >
          Dashboard
        </Link>
      </div>
      <p className="text-sm text-gray-500">
        Demo project. Please use fake data.
      </p>
    </main>
  );
}
