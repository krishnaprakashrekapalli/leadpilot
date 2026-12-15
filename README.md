# LeadPilot

AI-assisted B2B outreach with a human in the loop. Add a prospect, let Claude research their website and draft a personalised email, review and approve it, and the system sends it and tracks the result.

## How it works

Dashboard (Next.js) ──▶ API route (auth + ownership check) ──▶ n8n: read site (Jina) → Claude drafts

        ▲                                                              │

        └────────── Supabase (Postgres + Row Level Security) ◀─────────┘

        │

  Review / edit / approve ──▶ n8n timer: claim → send via SMTP → mark sent / failed

## Features

- Email/password auth with per-user data isolation (Postgres Row Level Security)

- One-click AI drafting: n8n scrapes the prospect's site and Claude writes a short, specific email

- Human review: edit, approve or reject every draft before anything is sent

- Safe sending: leads are claimed `sending`) before the email goes out, so timer runs can't double-send; failures are recorded as `failed`

- Prompt-injection aware: scraped website text is treated as untrusted data

## Tech stack

Next.js 16, React, TypeScript, Tailwind · Supabase (Postgres, Auth) · n8n (self-hosted in Docker) · Claude API · Jina Reader

## Run it locally

1. `npm install`

2. Copy `.env.example` to `.env.local` and fill in your values

3. Run n8n: `docker run -it --rm --name n8n -p 5678:5678 -e N8N_SECURE_COOKIE=false -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n`

4. Import the two files in `/n8n` (Workflows → Import), add your credentials, publish the draft workflow

5. `npm run dev` and open [http://localhost:3000](http://localhost:3000)

## What I learned / design decisions

- Why the browser calls my API route instead of n8n directly (ownership check before any automation runs)

- Why the send workflow claims a lead before sending (idempotency)

- [Add your own: the hardest bug you hit and how you solved it]

## Status

Working prototype. Next: reply classification, tests, deployment.