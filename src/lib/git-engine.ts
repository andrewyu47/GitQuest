import type { GitRepoState, CommandResult, GitCommit } from "./types";

let hashCounter = 0;

export function generateHash(): string {
  hashCounter++;
  const base = Date.now().toString(16) + hashCounter.toString(16);
  return base.slice(-7).padStart(7, "0");
}

export function resetHashCounter() {
  hashCounter = 0;
}

export function createEmptyState(): GitRepoState {
  return {
    initialized: false,
    workingDirectory: {},
    stagingArea: {},
    commits: {},
    branches: {},
    head: { type: "branch", ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  };
}

export function getHeadCommitHash(state: GitRepoState): string | null {
  if (state.head.type === "branch") {
    const branch = state.branches[state.head.ref];
    return branch ? branch.commitHash : null;
  }
  return state.head.ref;
}

export function getHeadCommit(state: GitRepoState): GitCommit | null {
  const hash = getHeadCommitHash(state);
  if (!hash) return null;
  return state.commits[hash] || null;
}

function getCommitChain(
  state: GitRepoState,
  hash: string | null,
  limit = 50
): GitCommit[] {
  const chain: GitCommit[] = [];
  let current = hash;
  let count = 0;
  while (current && count < limit) {
    const commit = state.commits[current];
    if (!commit) break;
    chain.push(commit);
    current = commit.parentHashes[0] || null;
    count++;
  }
  return chain;
}

function getAncestors(
  commits: Record<string, GitCommit>,
  hash: string
): Set<string> {
  const ancestors = new Set<string>();
  const queue = [hash];
  while (queue.length > 0) {
    const h = queue.shift()!;
    if (ancestors.has(h)) continue;
    ancestors.add(h);
    const c = commits[h];
    if (c) {
      for (const p of c.parentHashes) {
        queue.push(p);
      }
    }
  }
  return ancestors;
}

function findCommonAncestor(
  commits: Record<string, GitCommit>,
  hash1: string,
  hash2: string
): string | null {
  const ancestors1 = getAncestors(commits, hash1);
  const queue = [hash2];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const h = queue.shift()!;
    if (visited.has(h)) continue;
    visited.add(h);
    if (ancestors1.has(h)) return h;
    const c = commits[h];
    if (c) {
      for (const p of c.parentHashes) {
        queue.push(p);
      }
    }
  }
  return null;
}

export function computeAheadBehind(
  state: GitRepoState,
  localHash: string,
  remoteHash: string
): { ahead: number; behind: number } {
  const allCommits = { ...state.commits };
  // Also include remote commits
  for (const remote of Object.values(state.remotes)) {
    Object.assign(allCommits, remote.commits);
  }

  const localAncestors = getAncestors(allCommits, localHash);
  const remoteAncestors = getAncestors(allCommits, remoteHash);

  let ahead = 0;
  for (const h of localAncestors) {
    if (!remoteAncestors.has(h)) ahead++;
  }

  let behind = 0;
  for (const h of remoteAncestors) {
    if (!localAncestors.has(h)) behind++;
  }

  return { ahead, behind };
}

// === Command Handlers ===

function handleInit(state: GitRepoState): CommandResult {
  if (state.initialized) {
    return {
      output:
        "Reinitialized existing Git repository in /home/andrew/church/.git/",
      success: true,
      newState: state,
    };
  }
  return {
    output:
      "Initialized empty Git repository in /home/andrew/church/.git/",
    success: true,
    newState: { ...state, initialized: true },
  };
}

function handleStatus(state: GitRepoState): CommandResult {
  if (!state.initialized) {
    return {
      output:
        "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  const lines: string[] = [];
  const branchName =
    state.head.type === "branch" ? state.head.ref : state.head.ref.slice(0, 7);
  lines.push(
    state.head.type === "branch"
      ? `On branch ${branchName}`
      : `HEAD detached at ${branchName}`
  );

  // Check upstream
  if (state.head.type === "branch") {
    const branch = state.branches[state.head.ref];
    if (branch?.upstream) {
      const parts = branch.upstream.split("/");
      const remoteName = parts[0];
      const remoteBranch = parts.slice(1).join("/");
      const remote = state.remotes[remoteName];
      if (remote && remote.branches[remoteBranch]) {
        const { ahead, behind } = computeAheadBehind(
          state,
          branch.commitHash,
          remote.branches[remoteBranch]
        );
        if (ahead > 0 && behind > 0) {
          lines.push(
            `Your branch and '${branch.upstream}' have diverged,`,
            `and have ${ahead} and ${behind} different commits each, respectively.`
          );
        } else if (ahead > 0) {
          lines.push(
            `Your branch is ahead of '${branch.upstream}' by ${ahead} commit${ahead > 1 ? "s" : ""}.`
          );
          lines.push(`  (use "git push" to publish your local commits)`);
        } else if (behind > 0) {
          lines.push(
            `Your branch is behind '${branch.upstream}' by ${behind} commit${behind > 1 ? "s" : ""}.`
          );
          lines.push(
            `  (use "git pull" to update your local branch)`
          );
        } else {
          lines.push(
            `Your branch is up to date with '${branch.upstream}'.`
          );
        }
      }
    }
  }

  const headCommit = getHeadCommit(state);
  const lastTree: Record<string, string> = headCommit ? headCommit.tree : {};

  // Staged changes
  const staged: string[] = [];
  for (const [file, content] of Object.entries(state.stagingArea)) {
    if (!(file in lastTree)) {
      staged.push(`\tnew file:   ${file}`);
    } else if (lastTree[file] !== content) {
      staged.push(`\tmodified:   ${file}`);
    }
  }
  for (const file of Object.keys(lastTree)) {
    if (file in state.stagingArea) continue;
    if (!(file in state.workingDirectory)) {
      staged.push(`\tdeleted:    ${file}`);
    }
  }

  if (staged.length > 0) {
    lines.push("");
    lines.push("Changes to be committed:");
    lines.push(`  (use "git restore --staged <file>..." to unstage)`);
    lines.push(...staged);
  }

  // Unstaged changes
  const unstaged: string[] = [];
  const trackedFiles = new Set([
    ...Object.keys(state.stagingArea),
    ...Object.keys(lastTree),
  ]);
  for (const file of trackedFiles) {
    if (file in state.workingDirectory) {
      const wdContent = state.workingDirectory[file];
      const refContent = state.stagingArea[file] ?? lastTree[file];
      if (refContent !== undefined && wdContent !== refContent) {
        unstaged.push(`\tmodified:   ${file}`);
      }
    } else if (file in state.stagingArea || file in lastTree) {
      unstaged.push(`\tdeleted:    ${file}`);
    }
  }

  if (unstaged.length > 0) {
    lines.push("");
    lines.push("Changes not staged for commit:");
    lines.push(`  (use "git add <file>..." to update what will be committed)`);
    lines.push(...unstaged);
  }

  // Untracked
  const untracked: string[] = [];
  for (const file of Object.keys(state.workingDirectory)) {
    if (!trackedFiles.has(file)) {
      untracked.push(`\t${file}`);
    }
  }

  if (untracked.length > 0) {
    lines.push("");
    lines.push("Untracked files:");
    lines.push(
      `  (use "git add <file>..." to include in what will be committed)`
    );
    lines.push(...untracked);
  }

  if (staged.length === 0 && unstaged.length === 0 && untracked.length === 0) {
    if (!headCommit) {
      lines.push("");
      lines.push("No commits yet");
      lines.push("");
      lines.push("nothing to commit (create/copy files and use \"git add\" to track)");
    } else {
      lines.push("");
      lines.push("nothing to commit, working tree clean");
    }
  }

  return { output: lines.join("\n"), success: true, newState: state };
}

function handleAdd(state: GitRepoState, files: string[]): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  const newStaging = { ...state.stagingArea };

  if (files.includes(".") || files.includes("-A") || files.includes("--all")) {
    // Add all files
    for (const [file, content] of Object.entries(state.workingDirectory)) {
      newStaging[file] = content;
    }
    // Remove deleted files from staging
    const headCommit = getHeadCommit(state);
    if (headCommit) {
      for (const file of Object.keys(headCommit.tree)) {
        if (!(file in state.workingDirectory)) {
          delete newStaging[file];
        }
      }
    }
  } else {
    for (const file of files) {
      if (file in state.workingDirectory) {
        newStaging[file] = state.workingDirectory[file];
      } else {
        // Check if it was a tracked file that's been deleted
        const headCommit = getHeadCommit(state);
        if (headCommit && file in headCommit.tree) {
          delete newStaging[file];
        } else {
          return {
            output: `fatal: pathspec '${file}' did not match any files`,
            success: false,
            newState: state,
          };
        }
      }
    }
  }

  return {
    output: "",
    success: true,
    newState: { ...state, stagingArea: newStaging },
  };
}

function handleCommit(
  state: GitRepoState,
  flags: { m?: string; amend?: boolean }
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  if (flags.amend) {
    const headHash = getHeadCommitHash(state);
    if (!headHash) {
      return {
        output: "fatal: You have nothing to amend.",
        success: false,
        newState: state,
      };
    }

    const oldCommit = state.commits[headHash];
    const message = flags.m || oldCommit.message;

    // Build new tree from old commit tree + any staged changes
    const newTree = { ...oldCommit.tree };
    for (const [file, content] of Object.entries(state.stagingArea)) {
      newTree[file] = content;
    }

    const newHash = generateHash();
    const newCommit: GitCommit = {
      hash: newHash,
      parentHashes: oldCommit.parentHashes,
      message,
      author: state.config.userName,
      timestamp: Date.now(),
      tree: newTree,
    };

    const newCommits = { ...state.commits, [newHash]: newCommit };
    delete newCommits[headHash];

    const newBranches = { ...state.branches };
    if (state.head.type === "branch") {
      newBranches[state.head.ref] = {
        ...newBranches[state.head.ref],
        commitHash: newHash,
      };
    }

    const changedFiles = Object.keys(state.stagingArea).length || (flags.m && flags.m !== oldCommit.message) ? 1 : 0;

    return {
      output: `[${state.head.type === "branch" ? state.head.ref : newHash.slice(0, 7)} ${newHash.slice(0, 7)}] ${message}\n Date: ${new Date(newCommit.timestamp).toLocaleDateString()}`,
      success: true,
      newState: {
        ...state,
        commits: newCommits,
        branches: newBranches,
        stagingArea: { ...newTree },
        head:
          state.head.type === "detached"
            ? { type: "detached", ref: newHash }
            : state.head,
      },
    };
  }

  // Normal commit
  if (Object.keys(state.stagingArea).length === 0) {
    const headCommit = getHeadCommit(state);
    if (!headCommit) {
      return {
        output: "nothing to commit (create/copy files and use \"git add\" to track)",
        success: false,
        newState: state,
      };
    }
    return {
      output: "nothing to commit, working tree clean",
      success: false,
      newState: state,
    };
  }

  if (!flags.m) {
    return {
      output: "Aborting commit due to empty commit message.\nHint: use -m \"your message\" to provide a commit message",
      success: false,
      newState: state,
    };
  }

  const parentHash = getHeadCommitHash(state);
  const newHash = generateHash();
  const newTree = { ...state.stagingArea };

  const newCommit: GitCommit = {
    hash: newHash,
    parentHashes: parentHash ? [parentHash] : [],
    message: flags.m,
    author: state.config.userName,
    timestamp: Date.now(),
    tree: newTree,
  };

  const newCommits = { ...state.commits, [newHash]: newCommit };
  const newBranches = { ...state.branches };

  if (state.head.type === "branch") {
    newBranches[state.head.ref] = {
      ...newBranches[state.head.ref],
      name: state.head.ref,
      commitHash: newHash,
    };
  }

  const fileCount = Object.keys(newTree).length;
  const branchLabel =
    state.head.type === "branch" ? state.head.ref : newHash.slice(0, 7);
  const isRoot = !parentHash;

  return {
    output: `[${branchLabel}${isRoot ? " (root-commit)" : ""} ${newHash.slice(0, 7)}] ${flags.m}\n ${fileCount} file${fileCount !== 1 ? "s" : ""} changed`,
    success: true,
    newState: {
      ...state,
      commits: newCommits,
      branches: newBranches,
      head:
        state.head.type === "detached"
          ? { type: "detached", ref: newHash }
          : state.head,
    },
  };
}

function handleLog(
  state: GitRepoState,
  flags: { oneline?: boolean; n?: number }
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  const headHash = getHeadCommitHash(state);
  if (!headHash) {
    return {
      output: "fatal: your current branch 'main' does not have any commits yet",
      success: false,
      newState: state,
    };
  }

  const limit = flags.n || 50;
  const chain = getCommitChain(state, headHash, limit);

  if (chain.length === 0) {
    return { output: "", success: true, newState: state };
  }

  // Build branch labels map
  const branchLabels: Record<string, string[]> = {};
  for (const [name, branch] of Object.entries(state.branches)) {
    if (!branchLabels[branch.commitHash]) {
      branchLabels[branch.commitHash] = [];
    }
    branchLabels[branch.commitHash].push(name);
  }

  const lines: string[] = [];
  for (const commit of chain) {
    const labels = branchLabels[commit.hash] || [];
    const headLabel =
      state.head.type === "branch" && labels.includes(state.head.ref)
        ? `HEAD -> ${state.head.ref}`
        : state.head.type === "detached" && state.head.ref === commit.hash
          ? "HEAD"
          : null;

    const otherLabels = labels.filter(
      (l) => !(state.head.type === "branch" && l === state.head.ref)
    );
    const allLabels = [headLabel, ...otherLabels].filter(Boolean);
    const labelStr =
      allLabels.length > 0 ? ` (${allLabels.join(", ")})` : "";

    if (flags.oneline) {
      lines.push(`${commit.hash.slice(0, 7)}${labelStr} ${commit.message}`);
    } else {
      lines.push(`commit ${commit.hash}${labelStr}`);
      lines.push(`Author: ${commit.author} <${state.config.userEmail}>`);
      lines.push(
        `Date:   ${new Date(commit.timestamp).toDateString()}`
      );
      lines.push("");
      lines.push(`    ${commit.message}`);
      lines.push("");
    }
  }

  return { output: lines.join("\n").trimEnd(), success: true, newState: state };
}

function handleBranch(
  state: GitRepoState,
  args: string[],
  flags: { d?: boolean; a?: boolean }
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  // List branches
  if (args.length === 0 && !flags.d) {
    const lines: string[] = [];

    const branchNames = Object.keys(state.branches).sort();
    for (const name of branchNames) {
      const isCurrent =
        state.head.type === "branch" && state.head.ref === name;
      lines.push(isCurrent ? `* ${name}` : `  ${name}`);
    }

    if (flags.a) {
      for (const remote of Object.values(state.remotes)) {
        for (const branchName of Object.keys(remote.branches)) {
          lines.push(`  remotes/${remote.name}/${branchName}`);
        }
      }
    }

    return {
      output: lines.join("\n"),
      success: true,
      newState: state,
    };
  }

  // Delete branch
  if (flags.d && args.length > 0) {
    const branchName = args[0];
    if (!(branchName in state.branches)) {
      return {
        output: `error: branch '${branchName}' not found.`,
        success: false,
        newState: state,
      };
    }
    if (state.head.type === "branch" && state.head.ref === branchName) {
      return {
        output: `error: Cannot delete branch '${branchName}' checked out at '/home/andrew/church'`,
        success: false,
        newState: state,
      };
    }
    const hash = state.branches[branchName].commitHash;
    const newBranches = { ...state.branches };
    delete newBranches[branchName];
    return {
      output: `Deleted branch ${branchName} (was ${hash.slice(0, 7)}).`,
      success: true,
      newState: { ...state, branches: newBranches },
    };
  }

  // Create branch
  const branchName = args[0];
  if (branchName in state.branches) {
    return {
      output: `fatal: A branch named '${branchName}' already exists.`,
      success: false,
      newState: state,
    };
  }

  const headHash = getHeadCommitHash(state);
  if (!headHash) {
    return {
      output: "fatal: Not a valid object name: 'main'.",
      success: false,
      newState: state,
    };
  }

  const newBranches = { ...state.branches };
  newBranches[branchName] = { name: branchName, commitHash: headHash };

  return {
    output: "",
    success: true,
    newState: { ...state, branches: newBranches },
  };
}

function handleCheckout(
  state: GitRepoState,
  args: string[],
  flags: { b?: boolean }
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository (or any of the parent directories): .git",
      success: false,
      newState: state,
    };
  }

  const target = args[0];
  if (!target) {
    return {
      output: "error: you must specify a branch or commit to checkout",
      success: false,
      newState: state,
    };
  }

  // Create and switch
  if (flags.b) {
    if (target in state.branches) {
      return {
        output: `fatal: A branch named '${target}' already exists.`,
        success: false,
        newState: state,
      };
    }
    const headHash = getHeadCommitHash(state);
    if (!headHash) {
      return {
        output: "fatal: Not a valid object name: 'HEAD'.",
        success: false,
        newState: state,
      };
    }
    const newBranches = { ...state.branches };
    newBranches[target] = { name: target, commitHash: headHash };
    const commit = state.commits[headHash];
    return {
      output: `Switched to a new branch '${target}'`,
      success: true,
      newState: {
        ...state,
        branches: newBranches,
        head: { type: "branch", ref: target },
        workingDirectory: commit ? { ...commit.tree } : { ...state.workingDirectory },
        stagingArea: commit ? { ...commit.tree } : { ...state.stagingArea },
      },
    };
  }

  // Switch to existing branch
  if (target in state.branches) {
    if (state.head.type === "branch" && state.head.ref === target) {
      return {
        output: `Already on '${target}'`,
        success: true,
        newState: state,
      };
    }
    const commitHash = state.branches[target].commitHash;
    const commit = state.commits[commitHash];
    return {
      output: `Switched to branch '${target}'`,
      success: true,
      newState: {
        ...state,
        head: { type: "branch", ref: target },
        workingDirectory: commit ? { ...commit.tree } : {},
        stagingArea: commit ? { ...commit.tree } : {},
      },
    };
  }

  // Checkout a commit hash
  if (target in state.commits) {
    const commit = state.commits[target];
    return {
      output: `Note: switching to '${target.slice(0, 7)}'.\nHEAD is now at ${target.slice(0, 7)} ${commit.message}`,
      success: true,
      newState: {
        ...state,
        head: { type: "detached", ref: target },
        workingDirectory: { ...commit.tree },
        stagingArea: { ...commit.tree },
      },
    };
  }

  return {
    output: `error: pathspec '${target}' did not match any file(s) known to git`,
    success: false,
    newState: state,
  };
}

function handleSwitch(
  state: GitRepoState,
  args: string[],
  flags: { c?: boolean }
): CommandResult {
  // git switch is basically the same as checkout for branches
  return handleCheckout(state, args, { b: flags.c });
}

function handleMerge(state: GitRepoState, branchName: string): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  if (!(branchName in state.branches)) {
    return {
      output: `merge: ${branchName} - not something we can merge`,
      success: false,
      newState: state,
    };
  }

  const currentHash = getHeadCommitHash(state);
  const targetHash = state.branches[branchName].commitHash;

  if (!currentHash) {
    return {
      output: "fatal: no commits on current branch",
      success: false,
      newState: state,
    };
  }

  if (currentHash === targetHash) {
    return {
      output: "Already up to date.",
      success: true,
      newState: state,
    };
  }

  // Check if fast-forward is possible
  const currentAncestors = getAncestors(state.commits, currentHash);
  if (currentAncestors.has(targetHash)) {
    return {
      output: "Already up to date.",
      success: true,
      newState: state,
    };
  }

  const targetAncestors = getAncestors(state.commits, targetHash);
  if (targetAncestors.has(currentHash)) {
    // Fast-forward
    const targetCommit = state.commits[targetHash];
    const newBranches = { ...state.branches };
    if (state.head.type === "branch") {
      newBranches[state.head.ref] = {
        ...newBranches[state.head.ref],
        commitHash: targetHash,
      };
    }
    return {
      output: `Updating ${currentHash.slice(0, 7)}..${targetHash.slice(0, 7)}\nFast-forward`,
      success: true,
      newState: {
        ...state,
        branches: newBranches,
        workingDirectory: { ...targetCommit.tree },
        stagingArea: { ...targetCommit.tree },
      },
    };
  }

  // Merge commit
  const currentCommit = state.commits[currentHash];
  const targetCommit = state.commits[targetHash];
  const mergedTree = { ...currentCommit.tree, ...targetCommit.tree };

  const mergeHash = generateHash();
  const mergeCommit: GitCommit = {
    hash: mergeHash,
    parentHashes: [currentHash, targetHash],
    message: `Merge branch '${branchName}' into ${state.head.type === "branch" ? state.head.ref : "HEAD"}`,
    author: state.config.userName,
    timestamp: Date.now(),
    tree: mergedTree,
  };

  const newCommits = { ...state.commits, [mergeHash]: mergeCommit };
  const newBranches = { ...state.branches };
  if (state.head.type === "branch") {
    newBranches[state.head.ref] = {
      ...newBranches[state.head.ref],
      commitHash: mergeHash,
    };
  }

  return {
    output: `Merge made by the 'ort' strategy.`,
    success: true,
    newState: {
      ...state,
      commits: newCommits,
      branches: newBranches,
      workingDirectory: { ...mergedTree },
      stagingArea: { ...mergedTree },
      head:
        state.head.type === "detached"
          ? { type: "detached", ref: mergeHash }
          : state.head,
    },
  };
}

function handleRemote(
  state: GitRepoState,
  subcommand: string | undefined,
  args: string[]
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  if (!subcommand || subcommand === "-v") {
    const lines: string[] = [];
    for (const remote of Object.values(state.remotes)) {
      if (subcommand === "-v") {
        lines.push(`${remote.name}\t${remote.url} (fetch)`);
        lines.push(`${remote.name}\t${remote.url} (push)`);
      } else {
        lines.push(remote.name);
      }
    }
    return { output: lines.join("\n"), success: true, newState: state };
  }

  if (subcommand === "add") {
    const name = args[0];
    const url = args[1];
    if (!name || !url) {
      return {
        output: "usage: git remote add <name> <url>",
        success: false,
        newState: state,
      };
    }
    if (name in state.remotes) {
      return {
        output: `error: remote ${name} already exists.`,
        success: false,
        newState: state,
      };
    }
    const newRemotes = {
      ...state.remotes,
      [name]: { name, url, branches: {}, commits: {} },
    };
    return {
      output: "",
      success: true,
      newState: { ...state, remotes: newRemotes },
    };
  }

  return {
    output: `error: Unknown subcommand: ${subcommand}`,
    success: false,
    newState: state,
  };
}

function handleFetch(
  state: GitRepoState,
  remoteName?: string
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  const name = remoteName || "origin";
  const remote = state.remotes[name];
  if (!remote) {
    return {
      output: `fatal: '${name}' does not appear to be a git repository`,
      success: false,
      newState: state,
    };
  }

  // Copy remote commits into local
  const newCommits = { ...state.commits };
  for (const [hash, commit] of Object.entries(remote.commits)) {
    if (!(hash in newCommits)) {
      newCommits[hash] = commit;
    }
  }

  const lines: string[] = [`From ${remote.url}`];
  for (const [branchName, hash] of Object.entries(remote.branches)) {
    lines.push(` * branch            ${branchName}     -> FETCH_HEAD`);
    // Update remote tracking branches in local
    lines.push(
      `   ${hash.slice(0, 7)}..${hash.slice(0, 7)}  ${branchName}     -> ${name}/${branchName}`
    );
  }

  return {
    output: lines.join("\n"),
    success: true,
    newState: { ...state, commits: newCommits },
  };
}

function handlePull(
  state: GitRepoState,
  remoteName?: string,
  branchName?: string
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  const name = remoteName || "origin";
  const remote = state.remotes[name];
  if (!remote) {
    return {
      output: `fatal: '${name}' does not appear to be a git repository`,
      success: false,
      newState: state,
    };
  }

  const branch = branchName || (state.head.type === "branch" ? state.head.ref : "main");
  const remoteHash = remote.branches[branch];
  if (!remoteHash) {
    return {
      output: `fatal: couldn't find remote ref ${branch}`,
      success: false,
      newState: state,
    };
  }

  // First fetch
  const fetchResult = handleFetch(state, name);
  const fetchedState = fetchResult.newState;

  // Then merge the remote branch
  const currentHash = getHeadCommitHash(fetchedState);
  if (!currentHash) {
    // No local commits, just set to remote
    const remoteCommit = fetchedState.commits[remoteHash];
    const newBranches = { ...fetchedState.branches };
    if (fetchedState.head.type === "branch") {
      newBranches[fetchedState.head.ref] = {
        ...newBranches[fetchedState.head.ref],
        name: fetchedState.head.ref,
        commitHash: remoteHash,
        upstream: `${name}/${branch}`,
      };
    }
    return {
      output: fetchResult.output + "\nAlready up to date.",
      success: true,
      newState: {
        ...fetchedState,
        branches: newBranches,
        workingDirectory: remoteCommit ? { ...remoteCommit.tree } : fetchedState.workingDirectory,
        stagingArea: remoteCommit ? { ...remoteCommit.tree } : fetchedState.stagingArea,
      },
    };
  }

  if (currentHash === remoteHash) {
    return {
      output: fetchResult.output + "\nAlready up to date.",
      success: true,
      newState: fetchedState,
    };
  }

  // Check for fast-forward
  const ancestors = getAncestors(fetchedState.commits, remoteHash);
  if (ancestors.has(currentHash)) {
    // Fast-forward
    const remoteCommit = fetchedState.commits[remoteHash];
    const newBranches = { ...fetchedState.branches };
    if (fetchedState.head.type === "branch") {
      newBranches[fetchedState.head.ref] = {
        ...newBranches[fetchedState.head.ref],
        commitHash: remoteHash,
      };
    }
    return {
      output:
        fetchResult.output +
        `\nUpdating ${currentHash.slice(0, 7)}..${remoteHash.slice(0, 7)}\nFast-forward`,
      success: true,
      newState: {
        ...fetchedState,
        branches: newBranches,
        workingDirectory: remoteCommit ? { ...remoteCommit.tree } : fetchedState.workingDirectory,
        stagingArea: remoteCommit ? { ...remoteCommit.tree } : fetchedState.stagingArea,
      },
    };
  }

  // Merge commit needed
  const currentCommit = fetchedState.commits[currentHash];
  const remoteCommit = fetchedState.commits[remoteHash];
  const mergedTree = {
    ...(currentCommit?.tree || {}),
    ...(remoteCommit?.tree || {}),
  };

  const mergeHash = generateHash();
  const mergeCommit: GitCommit = {
    hash: mergeHash,
    parentHashes: [currentHash, remoteHash],
    message: `Merge branch '${branch}' of ${remote.url}`,
    author: fetchedState.config.userName,
    timestamp: Date.now(),
    tree: mergedTree,
  };

  const newCommits = { ...fetchedState.commits, [mergeHash]: mergeCommit };
  const newBranches = { ...fetchedState.branches };
  if (fetchedState.head.type === "branch") {
    newBranches[fetchedState.head.ref] = {
      ...newBranches[fetchedState.head.ref],
      commitHash: mergeHash,
    };
  }

  return {
    output:
      fetchResult.output + `\nMerge made by the 'ort' strategy.`,
    success: true,
    newState: {
      ...fetchedState,
      commits: newCommits,
      branches: newBranches,
      workingDirectory: { ...mergedTree },
      stagingArea: { ...mergedTree },
    },
  };
}

function handlePush(
  state: GitRepoState,
  remoteName?: string,
  branchName?: string,
  flags: { u?: boolean } = {}
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  const name = remoteName || "origin";
  const remote = state.remotes[name];
  if (!remote) {
    return {
      output: `fatal: '${name}' does not appear to be a git repository`,
      success: false,
      newState: state,
    };
  }

  const branch =
    branchName || (state.head.type === "branch" ? state.head.ref : "main");
  const localBranch = state.branches[branch];
  if (!localBranch) {
    return {
      output: `error: src refspec '${branch}' does not match any`,
      success: false,
      newState: state,
    };
  }

  const localHash = localBranch.commitHash;
  const oldRemoteHash = remote.branches[branch];

  // Copy local commits to remote
  const newRemoteCommits = { ...remote.commits };
  const chain = getCommitChain(state, localHash, 100);
  for (const commit of chain) {
    newRemoteCommits[commit.hash] = commit;
  }

  const newRemoteBranches = { ...remote.branches, [branch]: localHash };
  const newRemotes = {
    ...state.remotes,
    [name]: {
      ...remote,
      branches: newRemoteBranches,
      commits: newRemoteCommits,
    },
  };

  const newBranches = { ...state.branches };
  if (flags.u) {
    newBranches[branch] = {
      ...newBranches[branch],
      upstream: `${name}/${branch}`,
    };
  }

  const output = oldRemoteHash
    ? `To ${remote.url}\n   ${oldRemoteHash.slice(0, 7)}..${localHash.slice(0, 7)}  ${branch} -> ${branch}`
    : `To ${remote.url}\n * [new branch]      ${branch} -> ${branch}`;

  return {
    output,
    success: true,
    newState: { ...state, remotes: newRemotes, branches: newBranches },
  };
}

function handleStash(
  state: GitRepoState,
  subcommand?: string
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  if (!subcommand || subcommand === "push") {
    // Check if there's anything to stash
    const headCommit = getHeadCommit(state);
    const lastTree = headCommit ? headCommit.tree : {};

    let hasChanges = false;
    for (const [file, content] of Object.entries(state.workingDirectory)) {
      if (lastTree[file] !== content) {
        hasChanges = true;
        break;
      }
    }
    if (!hasChanges) {
      for (const file of Object.keys(lastTree)) {
        if (!(file in state.workingDirectory)) {
          hasChanges = true;
          break;
        }
      }
    }

    if (!hasChanges) {
      return {
        output: "No local changes to save",
        success: false,
        newState: state,
      };
    }

    const entry = {
      index: state.stash.length,
      message: `WIP on ${state.head.type === "branch" ? state.head.ref : "HEAD"}: ${getHeadCommitHash(state)?.slice(0, 7) || "no commit"}`,
      workingDir: { ...state.workingDirectory },
      stagingArea: { ...state.stagingArea },
      baseBranch: state.head.type === "branch" ? state.head.ref : "HEAD",
      baseCommit: getHeadCommitHash(state) || "",
    };

    // Restore working directory to last commit state
    const cleanTree = headCommit ? { ...headCommit.tree } : {};

    return {
      output: `Saved working directory and index state ${entry.message}`,
      success: true,
      newState: {
        ...state,
        stash: [entry, ...state.stash],
        workingDirectory: cleanTree,
        stagingArea: cleanTree,
      },
    };
  }

  if (subcommand === "list") {
    if (state.stash.length === 0) {
      return { output: "", success: true, newState: state };
    }
    const lines = state.stash.map(
      (s, i) => `stash@{${i}}: ${s.message}`
    );
    return { output: lines.join("\n"), success: true, newState: state };
  }

  if (subcommand === "pop" || subcommand === "apply") {
    if (state.stash.length === 0) {
      return {
        output: "error: No stash entries found.",
        success: false,
        newState: state,
      };
    }

    const entry = state.stash[0];
    const newStash = subcommand === "pop" ? state.stash.slice(1) : [...state.stash];

    return {
      output: `On branch ${state.head.type === "branch" ? state.head.ref : "HEAD"}\nChanges restored from stash.`,
      success: true,
      newState: {
        ...state,
        stash: newStash,
        workingDirectory: { ...entry.workingDir },
        stagingArea: { ...entry.stagingArea },
      },
    };
  }

  if (subcommand === "drop") {
    if (state.stash.length === 0) {
      return {
        output: "error: No stash entries found.",
        success: false,
        newState: state,
      };
    }
    return {
      output: `Dropped refs/stash@{0} (${state.stash[0].baseCommit.slice(0, 7)})`,
      success: true,
      newState: { ...state, stash: state.stash.slice(1) },
    };
  }

  return {
    output: `error: unknown subcommand: ${subcommand}`,
    success: false,
    newState: state,
  };
}

function handleDiff(
  state: GitRepoState,
  flags: { staged?: boolean; cached?: boolean }
): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  const headCommit = getHeadCommit(state);
  const lastTree = headCommit ? headCommit.tree : {};
  const lines: string[] = [];

  if (flags.staged || flags.cached) {
    // Diff between staging and last commit
    for (const [file, content] of Object.entries(state.stagingArea)) {
      if (!(file in lastTree)) {
        lines.push(`diff --git a/${file} b/${file}`);
        lines.push("new file mode 100644");
        lines.push(`--- /dev/null`);
        lines.push(`+++ b/${file}`);
        for (const line of content.split("\n")) {
          lines.push(`+${line}`);
        }
        lines.push("");
      } else if (lastTree[file] !== content) {
        lines.push(`diff --git a/${file} b/${file}`);
        lines.push(`--- a/${file}`);
        lines.push(`+++ b/${file}`);
        for (const line of lastTree[file].split("\n")) {
          lines.push(`-${line}`);
        }
        for (const line of content.split("\n")) {
          lines.push(`+${line}`);
        }
        lines.push("");
      }
    }
  } else {
    // Diff between working directory and staging (or last commit)
    const ref = Object.keys(state.stagingArea).length > 0 ? state.stagingArea : lastTree;
    for (const [file, content] of Object.entries(state.workingDirectory)) {
      const refContent = ref[file];
      if (refContent === undefined) continue;
      if (refContent !== content) {
        lines.push(`diff --git a/${file} b/${file}`);
        lines.push(`--- a/${file}`);
        lines.push(`+++ b/${file}`);
        for (const line of refContent.split("\n")) {
          lines.push(`-${line}`);
        }
        for (const line of content.split("\n")) {
          lines.push(`+${line}`);
        }
        lines.push("");
      }
    }
  }

  return {
    output: lines.length > 0 ? lines.join("\n").trimEnd() : "",
    success: true,
    newState: state,
  };
}

function handleRebase(state: GitRepoState, targetBranch: string): CommandResult {
  if (!state.initialized) {
    return {
      output: "fatal: not a git repository",
      success: false,
      newState: state,
    };
  }

  if (!(targetBranch in state.branches)) {
    return {
      output: `fatal: invalid upstream '${targetBranch}'`,
      success: false,
      newState: state,
    };
  }

  const currentHash = getHeadCommitHash(state);
  const targetHash = state.branches[targetBranch].commitHash;

  if (!currentHash) {
    return {
      output: "fatal: no commits on current branch",
      success: false,
      newState: state,
    };
  }

  if (currentHash === targetHash) {
    return {
      output: `Current branch ${state.head.type === "branch" ? state.head.ref : "HEAD"} is up to date.`,
      success: true,
      newState: state,
    };
  }

  // Find common ancestor
  const commonAncestor = findCommonAncestor(state.commits, currentHash, targetHash);

  // Get commits to replay (from current branch, after common ancestor)
  const commitsToReplay: GitCommit[] = [];
  let h: string | null = currentHash;
  while (h && h !== commonAncestor) {
    const c: GitCommit | undefined = state.commits[h];
    if (!c) break;
    commitsToReplay.unshift(c);
    h = c.parentHashes[0] || null;
  }

  if (commitsToReplay.length === 0) {
    return {
      output: `Current branch is up to date.`,
      success: true,
      newState: state,
    };
  }

  // Replay commits on top of target
  let newCommits = { ...state.commits };
  let parentHash = targetHash;

  for (const oldCommit of commitsToReplay) {
    const newHash = generateHash();
    const newCommit: GitCommit = {
      hash: newHash,
      parentHashes: [parentHash],
      message: oldCommit.message,
      author: oldCommit.author,
      timestamp: Date.now(),
      tree: { ...state.commits[targetHash].tree, ...oldCommit.tree },
    };
    newCommits[newHash] = newCommit;
    parentHash = newHash;
  }

  const newBranches = { ...state.branches };
  if (state.head.type === "branch") {
    newBranches[state.head.ref] = {
      ...newBranches[state.head.ref],
      commitHash: parentHash,
    };
  }

  const finalCommit = newCommits[parentHash];

  return {
    output: `Successfully rebased and updated refs/heads/${state.head.type === "branch" ? state.head.ref : "HEAD"}.`,
    success: true,
    newState: {
      ...state,
      commits: newCommits,
      branches: newBranches,
      workingDirectory: finalCommit ? { ...finalCommit.tree } : state.workingDirectory,
      stagingArea: finalCommit ? { ...finalCommit.tree } : state.stagingArea,
      head:
        state.head.type === "detached"
          ? { type: "detached", ref: parentHash }
          : state.head,
    },
  };
}

// === Command Parser ===

function parseQuotedString(input: string): string[] {
  const parts: string[] = [];
  let current = "";
  let inQuote: string | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuote) {
      if (ch === inQuote) {
        inQuote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === " ") {
      if (current) {
        parts.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);
  return parts;
}

export function executeGitCommand(
  state: GitRepoState,
  input: string
): CommandResult {
  const parts = parseQuotedString(input.trim());

  if (parts[0] !== "git") {
    return {
      output: `bash: ${parts[0]}: command not found`,
      success: false,
      newState: state,
    };
  }

  if (parts.length < 2) {
    return {
      output: "usage: git <command> [<args>]\n\nCommon commands:\n   init       Create an empty Git repository\n   status     Show the working tree status\n   add        Add file contents to the index\n   commit     Record changes to the repository\n   log        Show commit logs\n   branch     List, create, or delete branches\n   checkout   Switch branches or restore files\n   switch     Switch branches\n   merge      Join two development histories\n   remote     Manage set of tracked repositories\n   fetch      Download objects and refs\n   pull       Fetch and merge from remote\n   push       Update remote refs\n   stash      Stash the changes\n   diff       Show changes\n   rebase     Reapply commits on top of another base",
      success: true,
      newState: state,
    };
  }

  const subcommand = parts[1];
  const rest = parts.slice(2);

  switch (subcommand) {
    case "init":
      return handleInit(state);

    case "status":
      return handleStatus(state);

    case "add":
      if (rest.length === 0) {
        return {
          output: "Nothing specified, nothing added.\nHint: Maybe you wanted to say 'git add .'?",
          success: false,
          newState: state,
        };
      }
      return handleAdd(state, rest);

    case "commit": {
      const flags: { m?: string; amend?: boolean } = {};
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === "-m" && i + 1 < rest.length) {
          flags.m = rest[i + 1];
          i++;
        } else if (rest[i] === "--amend") {
          flags.amend = true;
        } else if (rest[i].startsWith("-m")) {
          // Handle -m"message" (no space)
          flags.m = rest[i].slice(2);
        }
      }
      return handleCommit(state, flags);
    }

    case "log": {
      const flags: { oneline?: boolean; n?: number } = {};
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === "--oneline") flags.oneline = true;
        if (rest[i] === "-n" && i + 1 < rest.length) {
          flags.n = parseInt(rest[i + 1]);
          i++;
        }
        if (rest[i].match(/^-\d+$/)) {
          flags.n = parseInt(rest[i].slice(1));
        }
      }
      return handleLog(state, flags);
    }

    case "branch": {
      const flags: { d?: boolean; a?: boolean } = {};
      const args: string[] = [];
      for (const arg of rest) {
        if (arg === "-d" || arg === "-D" || arg === "--delete") flags.d = true;
        else if (arg === "-a" || arg === "--all") flags.a = true;
        else args.push(arg);
      }
      return handleBranch(state, args, flags);
    }

    case "checkout": {
      const flags: { b?: boolean } = {};
      const args: string[] = [];
      for (const arg of rest) {
        if (arg === "-b") flags.b = true;
        else args.push(arg);
      }
      return handleCheckout(state, args, flags);
    }

    case "switch": {
      const flags: { c?: boolean } = {};
      const args: string[] = [];
      for (const arg of rest) {
        if (arg === "-c") flags.c = true;
        else args.push(arg);
      }
      return handleSwitch(state, args, flags);
    }

    case "merge":
      if (rest.length === 0) {
        return {
          output: "usage: git merge <branch>",
          success: false,
          newState: state,
        };
      }
      return handleMerge(state, rest[0]);

    case "remote":
      return handleRemote(state, rest[0], rest.slice(1));

    case "fetch":
      return handleFetch(state, rest[0]);

    case "pull":
      return handlePull(state, rest[0], rest[1]);

    case "push": {
      const pushFlags: { u?: boolean } = {};
      const pushArgs: string[] = [];
      for (const arg of rest) {
        if (arg === "-u" || arg === "--set-upstream") pushFlags.u = true;
        else pushArgs.push(arg);
      }
      return handlePush(state, pushArgs[0], pushArgs[1], pushFlags);
    }

    case "stash":
      return handleStash(state, rest[0]);

    case "diff": {
      const diffFlags: { staged?: boolean; cached?: boolean } = {};
      for (const arg of rest) {
        if (arg === "--staged") diffFlags.staged = true;
        if (arg === "--cached") diffFlags.cached = true;
      }
      return handleDiff(state, diffFlags);
    }

    case "rebase":
      if (rest.length === 0) {
        return {
          output: "usage: git rebase <branch>",
          success: false,
          newState: state,
        };
      }
      return handleRebase(state, rest[0]);

    default:
      return {
        output: `git: '${subcommand}' is not a git command. See 'git --help'.`,
        success: false,
        newState: state,
      };
  }
}
