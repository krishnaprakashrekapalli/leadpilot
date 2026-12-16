# LeadPilot

[![CI](https://github.com/krishnaprakashrekapalli/leadpilot/actions/workflows/ci.yml/badge.svg)](https://github.com/krishnaprakashrekapalli/leadpilot/actions)

AI-assisted B2B outreach with a human in the loop. Add a prospect, let Claude research their website and draft a personalised email, review and approve it, and the system sends it and tracks the result.

**Live demo:** https://leadpilot-smoky.vercel.app

> The demo is for showcasing only. Please use fake data. The AI drafting step depends on my self-hosted n8n instance, which is only online during demos, so "Draft email" may show an error when it is offline.

## How it works

1. **Add a lead.** A user signs up, logs in and adds a prospect (name, company, website, email). The lead is saved in Supabase and is visible only to its owner, enforced by Row Level Security.

2. **Draft with AI.** Clicking "Draft email" calls a secured Next.js API route. The route checks the user's login and that they own the lead, then triggers an n8n workflow.

3. **Research and write.** n8n loads the lead, reads the prospect's website through Jina Reader, and asks Claude to write a short, specific cold email. The website text is treated as untrusted data to reduce prompt-injection risk. The draft is saved back to the lead.

4. **Human review.** The user edits the subject and body, then approves or rejects the draft. Nothing is sent without approval.

5. **Safe sending.** A second n8n workflow runs on a timer. It finds approved leads, marks each one `sending` before the email goes out (so it can never be sent twice), sends it over SMTP, then marks it `sent` with a timestamp. If sending fails, the lead is marked `failed`.

6. **Catch replies.** A third n8n workflow reads the inbox over IMAP, matches each reply to a lead, and has Claude classify it as interested, objection, not now, unsubscribe or other. Unsubscribe requests mark the lead `unsubscribed`, and suggested replies are saved as drafts for a human. Nothing is sent automatically.

**### Lead statuses**

`new` → `drafted` → `approved` → `sending` → sent → replied or unsubscribed

(a draft can also become `rejected`, and a failed send becomes `failed`)

## Screenshots

![Dashboard](docs/dashboard.png)
![Review a draft](docs/review-draft.png)
![n8n reply-catcher workflow](docs/n8n-workflow.png)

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