Finalized stack (optimized for $0–low cost now, scalable later)

Phase 1 — MVP / Free–Cheap (0 → ~5k users)
Frontend

Next.js

Tailwind CSS

Native WebRTC APIs

Deployed on Vercel (free)

Backend (Core)

NestJS (Node.js 18+)

Raw WebSockets (not Socket.IO) → easier Go migration

Matchmaking + signaling only

Run on VPS (Ubuntu 22.04)

Process:

Nginx → NestJS

PM2 or Docker

State & Matching

Redis (on VPS)

Waiting queue

Active sessions

Presence

No in-memory state

Media

WebRTC (P2P)

STUN: Google STUN (free)

TURN: coturn (self-hosted on VPS)

Database (Optional, light use)

PostgreSQL

Reports

Bans

Admin logs

(Not used in hot paths)