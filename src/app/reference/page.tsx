"use client";

import Link from "next/link";

const commands = [
  {
    category: "Getting Started",
    items: [
      { cmd: "git init", desc: "Initialize a new repository (plant the church)", chapter: 0 },
      { cmd: "git status", desc: "Show the state of your working directory and staging area", chapter: 1 },
    ],
  },
  {
    category: "Staging & Committing",
    items: [
      { cmd: "git add <file>", desc: "Stage a file for the next commit", chapter: 2 },
      { cmd: "git add .", desc: "Stage all changes", chapter: 2 },
      { cmd: "git commit -m \"msg\"", desc: "Create a commit with a message", chapter: 3 },
      { cmd: "git commit --amend", desc: "Replace the most recent commit", chapter: 11 },
      { cmd: "git diff", desc: "Show unstaged changes", chapter: 7 },
      { cmd: "git diff --staged", desc: "Show staged changes", chapter: 7 },
    ],
  },
  {
    category: "History",
    items: [
      { cmd: "git log", desc: "Show commit history", chapter: 4 },
      { cmd: "git log --oneline", desc: "Compact one-line commit history", chapter: 4 },
    ],
  },
  {
    category: "Branching",
    items: [
      { cmd: "git branch", desc: "List branches", chapter: 5 },
      { cmd: "git branch <name>", desc: "Create a new branch", chapter: 5 },
      { cmd: "git branch -d <name>", desc: "Delete a branch", chapter: 5 },
      { cmd: "git switch <branch>", desc: "Switch to a branch", chapter: 6 },
      { cmd: "git switch -c <name>", desc: "Create and switch to a new branch", chapter: 6 },
      { cmd: "git checkout <branch>", desc: "Switch to a branch (older syntax)", chapter: 6 },
      { cmd: "git checkout -b <name>", desc: "Create and switch (older syntax)", chapter: 6 },
      { cmd: "git merge <branch>", desc: "Merge a branch into the current branch", chapter: 7 },
      { cmd: "git rebase <branch>", desc: "Replay commits on top of another branch", chapter: 14 },
    ],
  },
  {
    category: "Remote",
    items: [
      { cmd: "git remote add <name> <url>", desc: "Register a remote repository", chapter: 8 },
      { cmd: "git remote -v", desc: "List remotes with URLs", chapter: 8 },
      { cmd: "git fetch", desc: "Download remote changes (don't merge)", chapter: 9 },
      { cmd: "git pull", desc: "Fetch and merge remote changes", chapter: 9 },
      { cmd: "git push", desc: "Upload local commits to remote", chapter: 10 },
      { cmd: "git push -u origin <branch>", desc: "Push and set upstream tracking", chapter: 10 },
    ],
  },
  {
    category: "Utility",
    items: [
      { cmd: "git stash", desc: "Save uncommitted changes temporarily", chapter: 13 },
      { cmd: "git stash pop", desc: "Restore the most recent stash", chapter: 13 },
      { cmd: "git stash list", desc: "Show all stashed changes", chapter: 13 },
    ],
  },
];

export default function ReferencePage() {
  return (
    <main className="min-h-screen">
      <nav className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
        <Link
          href="/"
          className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        >
          &larr; Home
        </Link>
        <span className="text-sm font-mono text-[var(--accent)]">
          Command Reference
        </span>
        <div />
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-[var(--accent)] mb-2">
          Git Command Reference
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-8">
          Every command taught in The Church Plant, organized by category.
        </p>

        <div className="space-y-8">
          {commands.map((group) => (
            <div key={group.category}>
              <h2 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 border-b border-[var(--border)] pb-2">
                {group.category}
              </h2>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <div
                    key={item.cmd}
                    className="flex items-start gap-4 py-2 px-3 rounded-lg hover:bg-[var(--surface)] transition-colors"
                  >
                    <code className="text-sm text-[var(--term-green)] font-mono whitespace-nowrap min-w-[220px]">
                      {item.cmd}
                    </code>
                    <span className="text-sm text-[var(--text-secondary)] flex-1">
                      {item.desc}
                    </span>
                    <Link
                      href={`/chapter/${item.chapter}`}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] whitespace-nowrap"
                    >
                      Ch {item.chapter}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <h3 className="text-sm font-bold text-[var(--term-yellow)] mb-2">
            The Daily Workflow
          </h3>
          <div className="space-y-1 font-mono text-sm">
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">1.</span> git pull{" "}
              <span className="text-[var(--text-muted)]">
                (get latest from team)
              </span>
            </p>
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">2.</span> git
              switch -c my-feature{" "}
              <span className="text-[var(--text-muted)]">
                (start a branch)
              </span>
            </p>
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">3.</span>{" "}
              <span className="text-[var(--text-muted)] italic">
                ...do your work...
              </span>
            </p>
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">4.</span> git add .{" "}
              <span className="text-[var(--text-muted)]">(stage changes)</span>
            </p>
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">5.</span> git commit
              -m &quot;description&quot;{" "}
              <span className="text-[var(--text-muted)]">(save snapshot)</span>
            </p>
            <p className="text-[var(--term-text)]">
              <span className="text-[var(--text-muted)]">6.</span> git push -u
              origin my-feature{" "}
              <span className="text-[var(--text-muted)]">(share it)</span>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
