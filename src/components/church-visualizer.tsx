"use client";

import type { GitRepoState, GitCommit } from "@/lib/types";
import { getHeadCommit, getHeadCommitHash, computeAheadBehind } from "@/lib/git-engine";

interface Props {
  state: GitRepoState;
}

function FileList({
  files,
  statuses,
}: {
  files: string[];
  statuses: Record<string, { status: string; color: string }>;
}) {
  if (files.length === 0) {
    return <p className="text-xs text-[var(--text-muted)] italic">empty</p>;
  }
  return (
    <div className="space-y-0.5">
      {files.map((file) => {
        const s = statuses[file];
        return (
          <div key={file} className="flex items-center gap-2 text-xs">
            {s && (
              <span
                className={`w-4 text-center font-bold ${s.color}`}
              >
                {s.status}
              </span>
            )}
            <span className="text-[var(--term-text)] truncate">{file}</span>
          </div>
        );
      })}
    </div>
  );
}

function BranchList({ state }: { state: GitRepoState }) {
  const branches = Object.values(state.branches);
  if (branches.length === 0) {
    return <p className="text-xs text-[var(--text-muted)] italic">no branches yet</p>;
  }
  return (
    <div className="space-y-0.5">
      {branches.map((branch) => {
        const isCurrent =
          state.head.type === "branch" && state.head.ref === branch.name;
        return (
          <div key={branch.name} className="flex items-center gap-2 text-xs">
            <span className={isCurrent ? "text-[var(--term-green)] font-bold" : "text-[var(--text-muted)]"}>
              {isCurrent ? "*" : " "}
            </span>
            <span className={isCurrent ? "text-[var(--term-green)]" : "text-[var(--term-blue)]"}>
              {branch.name}
            </span>
            <span className="text-[var(--text-muted)]">
              {branch.commitHash.slice(0, 7)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function CommitLog({ state }: { state: GitRepoState }) {
  const headHash = getHeadCommitHash(state);
  if (!headHash) {
    return <p className="text-xs text-[var(--text-muted)] italic">no commits yet</p>;
  }

  const commitList: GitCommit[] = [];
  let current: string | null = headHash;
  let count = 0;
  while (current && count < 5) {
    const c: GitCommit | undefined = state.commits[current];
    if (!c) break;
    commitList.push(c);
    current = c.parentHashes[0] || null;
    count++;
  }
  const commits = commitList;

  return (
    <div className="space-y-1">
      {commits.map((commit, i) => (
        <div key={commit.hash} className="flex items-start gap-2 text-xs">
          <div className="flex flex-col items-center">
            <div
              className={`w-2.5 h-2.5 rounded-full ${
                i === 0 ? "bg-[var(--accent)]" : "bg-[var(--text-muted)]"
              }`}
            />
            {i < commits.length - 1 && (
              <div className="w-px h-3 bg-[var(--border)]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[var(--term-magenta)]">
              {commit.hash.slice(0, 7)}
            </span>
            <span className="text-[var(--term-text)] ml-1 truncate block">
              {commit.message}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function RemoteInfo({ state }: { state: GitRepoState }) {
  const remotes = Object.values(state.remotes);
  if (remotes.length === 0) {
    return <p className="text-xs text-[var(--text-muted)] italic">not connected</p>;
  }

  return (
    <div className="space-y-2">
      {remotes.map((remote) => (
        <div key={remote.name}>
          <p className="text-xs text-[var(--term-magenta)] font-semibold">
            {remote.name}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate">
            {remote.url}
          </p>
          {Object.entries(remote.branches).map(([branchName, hash]) => {
            // Check ahead/behind for matching local branch
            const localBranch = state.branches[branchName];
            let aheadBehind = "";
            if (localBranch) {
              const { ahead, behind } = computeAheadBehind(
                state,
                localBranch.commitHash,
                hash
              );
              if (ahead > 0 || behind > 0) {
                const parts = [];
                if (ahead > 0) parts.push(`${ahead} ahead`);
                if (behind > 0) parts.push(`${behind} behind`);
                aheadBehind = ` (${parts.join(", ")})`;
              }
            }
            return (
              <div key={branchName} className="flex items-center gap-1 text-xs mt-0.5">
                <span className="text-[var(--term-blue)]">
                  {remote.name}/{branchName}
                </span>
                <span className="text-[var(--text-muted)]">
                  {hash.slice(0, 7)}
                </span>
                {aheadBehind && (
                  <span className="text-[var(--term-yellow)]">
                    {aheadBehind}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function ChurchVisualizer({ state }: Props) {
  if (!state.initialized) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-muted)] text-sm italic p-4">
        <div className="text-center">
          <p className="text-2xl mb-2">&#9962;</p>
          <p>No church planted yet.</p>
          <p className="text-xs mt-1">Run <code className="text-[var(--term-green)]">git init</code> to begin.</p>
        </div>
      </div>
    );
  }

  const headCommit = getHeadCommit(state);
  const lastTree = headCommit ? headCommit.tree : {};

  // Compute working dir file statuses
  const wdStatuses: Record<string, { status: string; color: string }> = {};
  const trackedFiles = new Set([
    ...Object.keys(state.stagingArea),
    ...Object.keys(lastTree),
  ]);

  for (const file of Object.keys(state.workingDirectory)) {
    if (!trackedFiles.has(file)) {
      wdStatuses[file] = { status: "?", color: "text-[var(--text-muted)]" };
    } else {
      const refContent = state.stagingArea[file] ?? lastTree[file];
      if (refContent !== state.workingDirectory[file]) {
        wdStatuses[file] = { status: "M", color: "text-[var(--term-yellow)]" };
      }
    }
  }

  // Compute staging statuses
  const stagingStatuses: Record<string, { status: string; color: string }> = {};
  for (const file of Object.keys(state.stagingArea)) {
    if (!(file in lastTree)) {
      stagingStatuses[file] = { status: "+", color: "text-[var(--term-green)]" };
    } else if (lastTree[file] !== state.stagingArea[file]) {
      stagingStatuses[file] = { status: "~", color: "text-[var(--term-yellow)]" };
    }
  }

  const stagingFiles = Object.keys(state.stagingArea).filter(
    (f) => f in stagingStatuses
  );

  return (
    <div className="h-full overflow-y-auto p-3 space-y-3">
      {/* Your Desk (Working Directory) */}
      <Zone
        title="Your Desk"
        subtitle="Working Directory"
        color="var(--zone-working)"
        icon="&#128220;"
      >
        <FileList
          files={Object.keys(state.workingDirectory).sort()}
          statuses={wdStatuses}
        />
      </Zone>

      {/* Arrow */}
      <Arrow label="git add" />

      {/* Sermon Prep (Staging Area) */}
      <Zone
        title="Sermon Prep"
        subtitle="Staging Area"
        color="var(--zone-staging)"
        icon="&#128221;"
      >
        {stagingFiles.length > 0 ? (
          <FileList files={stagingFiles} statuses={stagingStatuses} />
        ) : (
          <p className="text-xs text-[var(--text-muted)] italic">
            nothing staged
          </p>
        )}
      </Zone>

      {/* Arrow */}
      <Arrow label="git commit" />

      {/* The Archive (Local Repository) */}
      <Zone
        title="The Archive"
        subtitle="Local Repository"
        color="var(--zone-local)"
        icon="&#128218;"
      >
        <div className="space-y-2">
          <div>
            <p className="text-xs text-[var(--text-muted)] mb-1 font-semibold">
              Branches
            </p>
            <BranchList state={state} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] mb-1 font-semibold">
              Recent Commits
            </p>
            <CommitLog state={state} />
          </div>
        </div>
      </Zone>

      {/* Arrow */}
      <Arrow label="git push / pull" />

      {/* Denomination HQ (Remote) */}
      <Zone
        title="Denomination HQ"
        subtitle="Remote"
        color="var(--zone-remote)"
        icon="&#127970;"
      >
        <RemoteInfo state={state} />
      </Zone>
    </div>
  );
}

function Zone({
  title,
  subtitle,
  color,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  color: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg border p-3"
      style={{ borderColor: color, backgroundColor: `color-mix(in srgb, ${color} 5%, var(--surface))` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{icon}</span>
        <div>
          <h3 className="text-xs font-bold" style={{ color }}>
            {title}
          </h3>
          <p className="text-[10px] text-[var(--text-muted)]">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-0.5">
      <div className="w-px h-2 bg-[var(--border)]" />
      <span className="text-[10px] text-[var(--text-muted)] my-0.5">
        {label}
      </span>
      <div className="text-[var(--text-muted)]">&#9660;</div>
    </div>
  );
}
