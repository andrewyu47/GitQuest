@AGENTS.md

# GitQuest — The Church Plant

## What This Is
Interactive, Bandit-style wargame for learning Git commands. Themed around planting and growing a church — git concepts map to ministry concepts for sticky learning. Purely client-side Next.js app.

## Tech Stack
- Next.js 16 (App Router), TypeScript, Tailwind CSS 4
- No database, no API, no server-side logic
- All state in React + localStorage for progress

## Architecture
- `src/lib/git-engine.ts` — Pure function state machine. Takes (GitRepoState, command) -> (GitRepoState, output). All git commands simulated here.
- `src/lib/chapters/` — Each chapter exports a ChapterDefinition with initial state, verification function, narrative, and Pinecone easter eggs.
- `src/components/terminal.tsx` — Terminal emulator UI with tab completion and command history.
- `src/components/church-visualizer.tsx` — 4-zone display (Working Dir, Staging, Local Repo, Remote) themed as church concepts.
- `src/hooks/use-git-engine.ts` — React hook wrapping the engine with state management and verification.

## Key Rules
- Engine must be pure (no side effects, no global state). All state flows through React.
- Git output should closely match real git output formatting.
- Chapters must be completable — every verify function must be achievable from the initial state.
- Tone: encouraging, educational, ministry-themed. Not condescending.
- Church theme: Working Dir = "Your Desk", Staging = "Sermon Prep", Local Repo = "The Archive", Remote = "Denomination HQ"
