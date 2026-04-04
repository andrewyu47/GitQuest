# FORGitQuest.md — The Church Plant

## What Is This?

The Church Plant is a browser-based, interactive wargame for learning git. Think OverTheWire Bandit, but instead of hacking into servers, you're planting and growing a church. Every git concept maps to a ministry concept you already understand — staging area becomes sermon prep, commits become delivered sermons, branches become small group ministries, remotes become denomination headquarters.

The whole thing runs in your browser. No real git repo, no server, no database. A simulated git environment processes your commands, updates the state, and a visual panel shows you what just changed in real-time. You type `git add sermon.md` and watch it move from "Your Desk" to "Sermon Prep" in the visualizer. You type `git push` and see it land at "Denomination HQ."

16 chapters take you from `git init` to a complex multi-step "Final Boss" scenario where you branch, commit, and push a satellite campus launch plan.

---

## The Technical Architecture

### The Engine Pattern: Pure Function State Machine

The heart of the app is `src/lib/git-engine.ts` — a pure function that takes the current repository state and a command string, and returns a new state plus output text:

```
(GitRepoState, "git commit -m 'Sunday sermon'") → (newState, "[main a1b2c3d] Sunday sermon")
```

This is the most important architectural decision in the project. By making the engine a pure function:

- **State lives in React.** The engine has zero side effects. `useState` holds the repo state, and every command produces a new state object that React re-renders.
- **Reset is trivial.** To restart a chapter, just set state back to `chapter.initialState`. No cleanup, no teardown.
- **Verification is a function call.** Each chapter's `verify()` function receives the current state and command history. It returns pass/fail. No timing issues, no race conditions.
- **Testing would be dead simple.** Import the engine, pass it a state and command, assert on the output. (We didn't write tests for this MVP, but the architecture makes it trivial to add.)

This is a pattern worth internalizing: when you're simulating a system, make the simulation a pure transformer. Let the UI framework handle state. The engine just answers the question "if the world looks like X and the user does Y, what does the world look like now?"

### The State Model

The `GitRepoState` type in `src/lib/types.ts` models everything git tracks:

```typescript
interface GitRepoState {
  initialized: boolean;
  workingDirectory: Record<string, string>;  // filename → content
  stagingArea: Record<string, string>;       // the index
  commits: Record<string, GitCommit>;        // hash → commit
  branches: Record<string, GitBranch>;       // name → pointer
  head: { type: "branch" | "detached"; ref: string };
  remotes: Record<string, GitRemote>;        // each remote has its own branches + commits
  stash: GitStashEntry[];
}
```

Why `Record<string, string>` instead of `Map`? Because Records serialize to JSON naturally (for localStorage progress), and they work seamlessly with the spread operator for immutable updates. Every command handler creates new objects rather than mutating — `{ ...state, stagingArea: newStaging }`.

Each commit stores a full tree snapshot (every file's content at that point). Real git uses content-addressable blobs and tree objects, but that complexity adds zero educational value here. With full snapshots, `git diff` is just comparing two Records, and `git checkout` is just copying a commit's tree to the working directory.

### The Chapter System

Each chapter in `src/lib/chapters/` exports a `ChapterDefinition`:

```typescript
interface ChapterDefinition {
  id: number;
  title: string;          // "The Call"
  subtitle: string;       // "git init"
  narrative: string;      // The story — church planting flavor
  objective: string;      // Clear goal
  hints: string[];        // Progressive hints (reveal one at a time)
  initialState: GitRepoState;  // Pre-configured starting repo
  verify: (state, commandHistory) => VerifyResult;  // Did they do it?
  explanation: string;    // Post-completion: what actually happened
  commandsIntroduced: string[];
  shellSkill: ShellSkill; // Bonus bash teaching per chapter
  pineconeTip?: PineconeTip;  // Pinecone.io easter egg
}
```

The key insight: each chapter is self-contained. It defines its own starting world, its own win condition, and its own teaching content. Adding a new chapter means writing a new file with these properties — no changes to the engine, the UI, or other chapters.

The `verify` function is the cleverest part. Some chapters verify by checking state ("does a branch named 'youth-ministry' exist?"), others by checking command history ("did they run 'git log'?"), and the final boss checks multiple conditions. The verification runs after every command, so completion is detected instantly.

### The UI: Three Panels

The chapter page (`src/app/chapter/[id]/page.tsx`) uses a three-column grid layout:

1. **Left: Mission Panel** — The chapter narrative, objective, progressive hints, shell skill tip, Pinecone connection, and command history. This is the "briefing" — what you need to do and clues for how.

2. **Center: Terminal** — The main interaction surface. A simulated terminal with command input, scrollable output, up/down arrow history navigation, and tab completion. The terminal component (`src/components/terminal.tsx`) handles all the keyboard interaction; the parent page handles routing commands to the engine.

3. **Right: Church Visualizer** — A real-time display of the repository state, themed as a church. Four zones stacked vertically: Your Desk (working directory), Sermon Prep (staging area), The Archive (local repository with branches and commit graph), and Denomination HQ (remote). Every command you type updates this instantly.

On mobile, the side panels collapse into toggle tabs below the terminal.

### How Commands Flow

Here's the journey of a command from keystroke to screen:

1. User types `git add sermon.md` and presses Enter
2. `Terminal` component captures the input, adds it to display history, calls `onCommand(input)`
3. `ChapterPage` passes this to `handleCommand`, which calls `execute(input)` from `useGitEngine`
4. `useGitEngine` tries shell commands first (`executeShellCommand`), then git commands (`executeGitCommand`)
5. `executeGitCommand` parses the input string into (subcommand, args, flags) and routes to `handleAdd`
6. `handleAdd` receives the current state, creates a new staging area with `sermon.md` added, returns `{ output: "", success: true, newState }`
7. `useGitEngine` updates React state with `setRepoState(newState)`, runs `chapter.verify(newState, history)`
8. React re-renders: Terminal shows the (empty) output, Church Visualizer shows `sermon.md` appearing in the Sermon Prep zone
9. If `verify` returns `{ passed: true }`, the completion modal appears after a short delay

### The Command Parser

`parseQuotedString` in the git engine handles the tricky parts of command-line parsing: quoted strings with spaces (`git commit -m "my long message"`), both single and double quotes, and multiple arguments. It's a simple character-by-character state machine — way more reliable than splitting on spaces.

### Ahead/Behind Calculation

One of the trickier pieces: computing how many commits a local branch is ahead of or behind its remote. The engine walks the commit DAG (directed acyclic graph) from both branch tips, building ancestor sets, then counts commits in one set but not the other. This is the same algorithm real git uses, just on a much smaller graph.

---

## The Theming: Why Church?

The ministry metaphors aren't just decoration — they're a mnemonic device. Abstract concepts like "staging area" and "remote tracking branch" are hard to remember in isolation. But "sermon prep" and "denomination HQ" are concrete, familiar, and emotionally resonant for someone who lives that world.

The Pinecone easter eggs work the same way. Connecting git's index to Pinecone's index, or branches to namespaces, reinforces that Andrew already works with these patterns daily. The concepts aren't foreign — they're wearing different clothes.

### Files in the Simulated Repo

Instead of `file1.txt`, the simulated files are:
- `sermon.md` — this week's sermon draft
- `hymns.txt` — worship song list
- `bulletin.md` — church bulletin
- `prayer-requests.txt` — prayer list
- `budget.csv` — ministry budget
- `event-plan.md` — upcoming event details
- `volunteer-roster.txt` — who's serving
- `youth-curriculum.md` — study materials
- `outreach-plan.md` — community outreach
- `launch-plan.md` — satellite campus plan (final boss)

---

## The Codebase Structure

```
GitQuest/
├── src/
│   ├── app/
│   │   ├── globals.css              ← Tailwind + CSS custom properties (warm navy + amber theme)
│   │   ├── layout.tsx               ← Root layout with fonts
│   │   ├── page.tsx                 ← Landing page: chapter grid with progress
│   │   ├── chapter/[id]/page.tsx    ← Chapter page: 3-panel layout
│   │   └── reference/page.tsx       ← Command reference card
│   ├── components/
│   │   ├── terminal.tsx             ← Terminal emulator (keyboard handling, tab complete, history)
│   │   ├── church-visualizer.tsx    ← 4-zone repo state display
│   │   ├── mission-panel.tsx        ← Chapter objective, hints, shell skill, Pinecone tip
│   │   └── chapter-complete-modal.tsx ← Completion celebration + explanation
│   ├── lib/
│   │   ├── types.ts                 ← All TypeScript types (GitRepoState, ChapterDefinition, etc.)
│   │   ├── git-engine.ts            ← THE ENGINE: all git command simulation (~1500 lines)
│   │   ├── shell-commands.ts        ← ls, cat, pwd, echo, touch, clear
│   │   ├── chapters.ts              ← Chapter index (imports all 16)
│   │   ├── chapters/ch-00.ts - ch-15.ts  ← Individual chapter definitions
│   │   └── progress.ts             ← localStorage read/write for player progress
│   └── hooks/
│       ├── use-git-engine.ts        ← React hook: engine + state + verification
│       └── use-progress.ts          ← React hook: progress tracking
```

### Why Each Part Exists

- **git-engine.ts** is ~1500 lines because git has a LOT of commands, each with nuanced behavior. Every handler mimics real git output formatting so the user learns to read actual git messages.
- **shell-commands.ts** is separate because shell commands (ls, cat, echo) modify the working directory but don't touch git internals. Clean separation of concerns.
- **chapters/** are separate files because each chapter is ~80 lines of config, narrative, and verification logic. Keeping them together in one file would be unreadable.
- **progress.ts** wraps localStorage because SSR needs guarding (`typeof window === "undefined"` checks), and the progress shape might evolve.

---

## Technologies Used

| Tech | Version | Why |
|------|---------|-----|
| Next.js | 16.2 | App Router with React 19. Server components for static pages, client components for interactive ones. |
| TypeScript | 6.0 | The type system catches a LOT of bugs in state transformations. Every command handler's return type is enforced. |
| Tailwind CSS 4 | 4.2 | Utility-first CSS with CSS custom properties for theming. The `color-mix()` function is used for transparent zone backgrounds. |
| React 19 | 19.2 | `use()` hook for params in server components. `useCallback` prevents unnecessary re-renders in the terminal. |

No UI component library. Every component is hand-built with Tailwind. This keeps the bundle tiny and the code transparent — no abstraction layers to debug through.

---

## Lessons Learned

### 1. Pure Functions Make Simulations Easy

The biggest win was making the git engine stateless. Early drafts had the engine maintaining internal state, which made reset, undo, and verification all complicated. Moving to pure functions simplified everything dramatically. The insight: state management is React's job. The engine should just be math.

### 2. TypeScript's Circular Reference Detection

We hit `TS7022: 'variable' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.` This happens when TypeScript can't infer the type of a variable that's used in a loop with itself. The fix: explicit type annotations on variables inside while loops that reference the accumulator. Example: `const c: GitCommit | undefined = state.commits[h]` instead of `const c = state.commits[h]`.

### 3. Immutable State Updates in Nested Objects

Git's state is deeply nested: `state.remotes.origin.branches.main`. Updating this immutably requires spreading at every level: `{ ...state, remotes: { ...state.remotes, [name]: { ...remote, branches: { ...remote.branches, [branch]: newHash } } } }`. It's verbose but correct. Mutation bugs in simulations are nightmarish to debug because the state looks right at the wrong time.

### 4. Command Parsing Is Harder Than It Looks

Git commands have wildly inconsistent syntax: `-m "msg"`, `--amend`, `-u`, positional args mixed with flags. A simple `split(" ")` breaks on `git commit -m "my long message"`. The solution is a character-level parser that tracks quote state. Don't regex your way through CLI parsing.

### 5. The Analogy IS the Learning

The ministry metaphors aren't cute packaging — they're the pedagogical core. "The staging area is like sermon prep" communicates in one sentence what a paragraph of technical explanation struggles to convey. When building educational tools, the analogy framework matters more than the technical accuracy of the simulation.

### 6. Verification Design

The `verify` function per chapter is surprisingly nuanced. Some chapters need state checks ("does branch X exist?"), others need history checks ("did they run git log?"), and some need both. The final boss checks five conditions. Making verification a function (not a static config) gives maximum flexibility.

---

## How Good Engineers Think About This

**Separation of concerns:** The engine knows nothing about React. The UI knows nothing about git internals. The chapters know nothing about each other. Each piece can change independently.

**Data-driven design:** Adding a chapter means writing a data file, not modifying code. The chapter page, terminal, and visualizer are all generic — they render whatever chapter you give them.

**Progressive disclosure:** The hints system reveals information gradually. The visualizer shows only what's relevant. The shell skills are optional sidebars. Good tools don't dump everything at once.

**Realistic output:** The git command output mimics real git as closely as possible. When Andrew opens a real terminal, the output will look familiar. Don't teach people a simplified version they'll have to unlearn.

---

## Running It

```bash
cd GitQuest
npm install
npm run dev
```

Open http://localhost:3000 (or 3001 if 3000 is taken). Start at Chapter 0 and work through all 16.
