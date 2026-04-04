import type { ChapterDefinition } from "@/lib/types";

export const chapter14: ChapterDefinition = {
  id: 14,
  title: "Restructuring",
  subtitle: "git rebase",
  narrative:
    "You've been working on an outreach-planning branch while main has moved forward with new commits from the team. Your branch is now based on an outdated version of main. You could merge — but that creates a messy merge commit. Instead, you want to restructure: replay your commits on top of the latest main. That's a rebase.",
  objective:
    'While on the outreach branch, run "git rebase main" to replay your commits on top of main\'s latest.',
  hints: [
    "Make sure you're on the branch you want to restructure (not main).",
    '"git rebase main" replays your current branch\'s commits on top of main.',
    "Steps:\n1. git switch outreach (if not already there)\n2. git rebase main",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Sermon: Go and Make Disciples",
      "hymns.txt": "Amazing Grace\nHere I Am Lord",
      "outreach-plan.md": "# Community Outreach Plan\n\n1. Food bank volunteering\n2. Free car wash\n3. Block party",
    },
    stagingArea: {
      "sermon.md": "# Sermon: Go and Make Disciples",
      "hymns.txt": "Amazing Grace\nHere I Am Lord",
      "outreach-plan.md": "# Community Outreach Plan\n\n1. Food bank volunteering\n2. Free car wash\n3. Block party",
    },
    commits: {
      reb0001: {
        hash: "reb0001",
        parentHashes: [],
        message: "Base church setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 21,
        tree: {
          "sermon.md": "# First Sermon",
          "hymns.txt": "Amazing Grace",
        },
      },
      reb0002: {
        hash: "reb0002",
        parentHashes: ["reb0001"],
        message: "Update main with new hymns",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Updated Sermon Series",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\n10,000 Reasons",
        },
      },
      reb0003: {
        hash: "reb0003",
        parentHashes: ["reb0001"],
        message: "Draft outreach plan",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 5,
        tree: {
          "sermon.md": "# Sermon: Go and Make Disciples",
          "hymns.txt": "Amazing Grace\nHere I Am Lord",
          "outreach-plan.md": "# Community Outreach Plan\n\n1. Food bank volunteering\n2. Free car wash\n3. Block party",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "reb0002" },
      outreach: { name: "outreach", commitHash: "reb0003" },
    },
    head: { type: "branch", ref: "outreach" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    if (state.head.ref !== "outreach") {
      return { passed: false, message: "Make sure you're on the outreach branch." };
    }
    const outreachHash = state.branches.outreach?.commitHash;
    if (!outreachHash) return { passed: false, message: "Outreach branch not found." };

    // After rebase, outreach should be on top of main (reb0002)
    const outreachCommit = state.commits[outreachHash];
    if (!outreachCommit) return { passed: false, message: "Can't find the commit." };

    // The parent should be reb0002 (main's tip) or a descendant
    if (outreachCommit.parentHashes.includes("reb0002")) {
      return { passed: true, message: "Restructured! Clean, linear history." };
    }

    // Check if reb0003 is still the tip (not rebased)
    if (outreachHash === "reb0003") {
      return { passed: false, message: "Run git rebase main to restructure onto the latest." };
    }

    return { passed: false, message: "Something's not right. Try git rebase main." };
  },
  explanation:
    "Rebase takes your commits and replays them on top of another branch. The result is a clean, linear history — as if you had started your work from the latest version of main all along.\n\nMerge vs Rebase:\n• Merge preserves the exact history (including the branch and merge point)\n• Rebase rewrites history for a cleaner timeline\n\nThe Golden Rule: Never rebase commits that have been pushed and shared with others. Rebase is for cleaning up LOCAL history before sharing.\n\nThink of it like restructuring a sermon series: instead of inserting a special service awkwardly into the middle, you reorganize so everything flows naturally from the latest point.",
  commandsIntroduced: ["git rebase"],
  shellSkill: {
    command: "man",
    title: "Manual Pages",
    explanation:
      "man shows the manual for any command. 'man git-commit' shows everything about git commit. It's the ultimate reference — every flag, every option.",
    example: "man git-rebase",
  },
  pineconeTip: {
    title: "Graph Structures",
    content:
      "Git's commit graph is a DAG (directed acyclic graph). Pinecone's HNSW index is also a graph structure — nodes connected by edges, optimized for efficient traversal. Graphs everywhere.",
  },
};
