# FORGitQuest.md — The Church Plant

## What Is This?

The Church Plant is a browser-based interactive wargame for learning git. Think OverTheWire Bandit, except instead of hacking into servers, I'm planting and growing a church. Every git concept maps to a ministry concept I already know. The staging area is sermon prep, commits are delivered sermons, branches are small group ministries, and remotes are denomination headquarters.

Everything runs in the browser without a real git repo, a server, or a database. A simulated git environment processes my commands and updates the state while a visual panel shows what changed in real time. When I type `git add sermon.md`, I watch it move from "Your Desk" to "Sermon Prep" in the visualizer. Typing `git push` sends it over to "Denomination HQ."

16 chapters cover the ground from `git init` to a multi-step "Final Boss" scenario where you branch, commit, and push a satellite campus launch plan.

---

## The Technical Architecture

### The Engine Pattern: Pure Function State Machine

At the center of the app is `src/lib/git-engine.ts`, a pure function that takes the current repository state and a command string, then returns a new state and output text:

```
(GitRepoState, "git commit -m 'Sunday sermon'") → (newState, "[main a1b2c3d] Sunday sermon")
```

Making the engine a pure function was the most important architectural choice in the project:

- **State lives in React.** The engine has zero side effects. `useState` holds the repo state, and every command produces a new state object for React to re-render.
- **Reset is easy.** Restarting a chapter just sets state back to `chapter.initialState`, with no cleanup or teardown required.
- **Verification is a function call.** Each chapter's `verify()` function takes the current state and command history and returns pass or fail, avoiding timing issues and race conditions.
- **Testing would be simple.** You just import the engine, pass it a state and command, and check the output. (We didn't write tests for this MVP, though the setup makes them easy to add later.)

When you simulate a system, make the simulation a pure transformer and let the UI framework handle state. The engine just answers what the world looks like next if it starts as X and the user does Y.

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

We used `Record<string, string>` instead of `Map` because Records serialize cleanly to JSON for localStorage progress, and they work well with the spread operator for immutable updates. Every command handler creates a new object like `{ ...state, stagingArea: newStaging }` instead of mutating the old one.

Each commit stores a full tree snapshot with every file's content at that point. Real git uses content-addressable blobs and tree objects, which adds zero educational value here. Full snapshots mean `git diff` just compares two Records, and `git checkout` copies a commit's tree to the working directory.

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

Each chapter is self-contained, defining its own starting world and win condition alongside the teaching text. Adding a chapter just takes one new file with these properties, leaving the engine, UI, and other chapters untouched.

The `verify` function does the heavy lifting. Some chapters check state (like whether a branch named `youth-ministry` exists), others check command history to see if `git log` ran, and the final boss checks multiple conditions. Because verification runs after every command, the app catches completion right away.

### The UI: Three Panels

The chapter page (`src/app/chapter/[id]/page.tsx`) uses a three-column grid layout:

1. **Left: Mission Panel.** Holds the chapter narrative, objective, progressive hints, shell skill tip, Pinecone connection, and command history. It acts as the briefing on what to do and how to get started.

2. **Center: Terminal.** The main workspace. It simulates a terminal with command input, scrollable output, up/down arrow history, and tab completion. `src/components/terminal.tsx` handles keyboard events while the parent page routes commands to the engine.

3. **Right: Church Visualizer.** A live view of the repository state, themed as a church. Four vertical zones show Your Desk (working directory), Sermon Prep (staging area), The Archive (local repository with branches and commit graph), and Denomination HQ (remote). Every command updates this view right away.

On mobile, the side panels collapse into toggle tabs below the terminal.

### How Commands Flow

Here is what happens when you run a command:

1. User types `git add sermon.md` and presses Enter
2. `Terminal` captures the input, adds it to display history, and calls `onCommand(input)`
3. `ChapterPage` passes it to `handleCommand`, calling `execute(input)` from `useGitEngine`
4. `useGitEngine` checks shell commands first (`executeShellCommand`), then git commands (`executeGitCommand`)
5. `executeGitCommand` parses the string into subcommand, args, and flags, routing to `handleAdd`
6. `handleAdd` takes the current state, builds a new staging area with `sermon.md` included, and returns `{ output: "", success: true, newState }`
7. `useGitEngine` updates React state via `setRepoState(newState)` and runs `chapter.verify(newState, history)`
8. React re-renders so the Terminal shows the empty output and the Church Visualizer moves `sermon.md` into Sermon Prep
9. If `verify` returns `{ passed: true }`, the completion modal pops up after a brief pause

### The Command Parser

`parseQuotedString` in the git engine handles command-line quirks like spaces inside quotes (`git commit -m "my long message"`), single versus double quotes, and multiple arguments. A small character-by-character state machine proved much more reliable than splitting on spaces.

### Ahead/Behind Calculation

Computing how many commits a local branch is ahead of or behind its remote took a little work. The engine walks the commit DAG (directed acyclic graph) from both branch tips to build ancestor sets, then counts the commits sitting in one set and missing from the other. Real git uses the same algorithm, just on larger graphs.

---

## The Theming: Why Church?

I used ministry metaphors as a memory aid rather than decoration. Terms like "staging area" and "remote tracking branch" are tough to hold onto by themselves, whereas "sermon prep" and "denomination HQ" already mean something concrete if you spend your week in a church.

The Pinecone easter eggs do something similar. Tying git's index to Pinecone's index, or branches to namespaces, reminds Andrew that he works with these patterns every day under different names.

### Files in the Simulated Repo

Instead of `file1.txt`, the simulated files are:
- `sermon.md`, this week's sermon draft
- `hymns.txt`, worship song list
- `bulletin.md`, church bulletin
- `prayer-requests.txt`, prayer list
- `budget.csv`, ministry budget
- `event-plan.md`, upcoming event details
- `volunteer-roster.txt`, who's serving
- `youth-curriculum.md`, study materials
- `outreach-plan.md`, community outreach
- `launch-plan.md`, satellite campus plan (final boss)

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

- **git-engine.ts** runs ~1500 lines because git has plenty of commands with fussy behavior. Every handler copies real git output formatting so you get used to reading actual git messages.
- **shell-commands.ts** lives in its own file since commands like `ls`, `cat`, and `echo` edit the working directory without touching git internals.
- **chapters/** are split out because each chapter takes ~80 lines of config, story, and verification logic, which would be a mess in one file.
- **progress.ts** wraps localStorage to guard against SSR (`typeof window === "undefined"` checks) and keep room for the progress format to change later.

---

## Technologies Used

| Tech | Version | Why |
|------|---------|-----|
| Next.js | 16.2 | App Router with React 19. Server components for static pages, client components for interactive ones. |
| TypeScript | 6.0 | The type system catches plenty of bugs in state transformations, and every command handler's return type is enforced. |
| Tailwind CSS 4 | 4.2 | Utility-first CSS with CSS custom properties for theming. `color-mix()` handles transparent zone backgrounds. |
| React 19 | 19.2 | `use()` hook for params in server components, plus `useCallback` to avoid extra re-renders in the terminal. |

There is no UI component library; everything is built directly with Tailwind. That keeps the bundle small and avoids extra layers of abstraction when debugging.

---

## Lessons Learned

### 1. Pure Functions Make Simulations Easy

Making the git engine stateless paid off more than anything else. Early drafts kept state inside the engine, complicating reset, undo, and verification. Switching to pure functions cleared that up by leaving state management to React and keeping the engine down to plain input and output.

### 2. TypeScript's Circular Reference Detection

We ran into `TS7022: 'variable' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.` TypeScript throws this when it cannot infer the type of a variable used inside its own loop. Adding explicit type annotations on variables inside `while` loops that reference the accumulator fixes it, like writing `const c: GitCommit | undefined = state.commits[h]` instead of `const c = state.commits[h]`.

### 3. Immutable State Updates in Nested Objects

Git state nests deeply, down to `state.remotes.origin.branches.main`. Updating it immutably means spreading every level: `{ ...state, remotes: { ...state.remotes, [name]: { ...remote, branches: { ...remote.branches, [branch]: newHash } } } }`. It reads long, though it prevents subtle mutation bugs where the simulation state looks fine at the wrong moment.

### 4. Command Parsing Is Harder Than It Looks

Git syntax is inconsistent, mixing `-m "msg"`, `--amend`, `-u`, and positional arguments. `split(" ")` falls apart as soon as someone types `git commit -m "my long message"`. Skip regexes for CLI parsing and write a small character-level parser that tracks quote state.

### 5. The Analogy IS the Learning

The church metaphors carry most of the teaching weight. Saying "the staging area is like sermon prep" gets the idea across faster than a paragraph of technical definitions. For a teaching tool, picking the right analogy matters more than simulating every internal detail of git.

### 6. Verification Design

Writing each chapter's `verify` function took some care. Certain chapters check repo state (whether branch X exists), others check command history (whether `git log` ran), and some check both, up to five conditions on the final boss. Using a function instead of a static config object gave us the room to handle all of those cases.

---

## How Good Engineers Think About This

**Separation of concerns:** The engine knows nothing about React, the UI knows nothing about git internals, and chapters stay independent of one another, so any piece can change on its own.

**Data-driven design:** You add a chapter by writing a data file rather than touching UI code. The chapter page, terminal, and visualizer just render whatever chapter data they receive.

**Progressive disclosure:** Hints open one at a time, the visualizer sticks to what matters, and shell skills sit off to the side so the screen does not dump everything on you at once.

**Realistic output:** Command responses match real git output closely, so opening an actual terminal later feels familiar instead of forcing Andrew to unlearn a toy dialect.

---

## Running It

```bash
cd GitQuest
npm install
npm run dev
```

Open http://localhost:3000 (or 3001 if 3000 is taken). Start at Chapter 0 and work through all 16.
