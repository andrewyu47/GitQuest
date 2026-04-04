import type { ChapterDefinition } from "@/lib/types";

export const chapter11: ChapterDefinition = {
  id: 11,
  title: "Correcting the Bulletin",
  subtitle: "git commit --amend",
  narrative:
    "You just committed, but... there's a typo in your commit message. The bulletin says \"Anual Potluck\" instead of \"Annual Potluck.\" The congregation hasn't seen it yet (you haven't pushed). Can you fix it without creating a whole new commit? Yes — that's what amend is for.",
  objective:
    'Use "git commit --amend" to fix the commit message. Change it to something without the typo.',
  hints: [
    "There's a way to modify the most recent commit...",
    '"git commit --amend -m \'new message\'" replaces the last commit message.',
    'Try: git commit --amend -m "Annual Potluck announcement"',
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "bulletin.md": "# Church Bulletin\n\nAnnual Potluck — Saturday at 5pm!\nBring a dish to share.",
      "sermon.md": "# This Week's Sermon\n\nTopic: Gratitude",
    },
    stagingArea: {
      "bulletin.md": "# Church Bulletin\n\nAnnual Potluck — Saturday at 5pm!\nBring a dish to share.",
      "sermon.md": "# This Week's Sermon\n\nTopic: Gratitude",
    },
    commits: {
      amd0001: {
        hash: "amd0001",
        parentHashes: [],
        message: "Setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# This Week's Sermon\n\nTopic: Gratitude",
        },
      },
      amd0002: {
        hash: "amd0002",
        parentHashes: ["amd0001"],
        message: "Anual Potluck announcement",
        author: "Pastor Andrew",
        timestamp: Date.now() - 3600000,
        tree: {
          "bulletin.md": "# Church Bulletin\n\nAnnual Potluck — Saturday at 5pm!\nBring a dish to share.",
          "sermon.md": "# This Week's Sermon\n\nTopic: Gratitude",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "amd0002" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    // The old "amd0002" commit should be replaced
    if ("amd0002" in state.commits) {
      const commit = state.commits["amd0002"];
      if (commit.message.includes("Anual")) {
        return { passed: false, message: "The typo is still there. Use --amend to fix it!" };
      }
    }
    // Check that the latest commit doesn't have the typo
    const mainHash = state.branches.main?.commitHash;
    if (mainHash && state.commits[mainHash]) {
      const msg = state.commits[mainHash].message;
      if (!msg.includes("Anual")) {
        return { passed: true, message: "Bulletin corrected!" };
      }
    }
    return { passed: false, message: "The commit message still has the typo." };
  },
  explanation:
    "git commit --amend doesn't actually edit a commit — it replaces it entirely with a new one. The old commit is gone, the new one takes its place with a new hash.\n\nCRITICAL RULE: Never amend commits you've already pushed! Other people may have based work on that commit. Amending a pushed commit and force-pushing is like recalling a church newsletter that's already been mailed out — confusing and destructive.\n\nAmend is perfect for:\n• Fixing typos in commit messages\n• Adding a forgotten file (stage it, then amend)\n• Small corrections before you push\n\nIt's the \"correction fluid\" of git — great for drafts, dangerous for published work.",
  commandsIntroduced: ["git commit --amend"],
  shellSkill: {
    command: "history",
    title: "Command History",
    explanation:
      "history shows all your recent terminal commands. You can re-run any of them. In this terminal, use the up/down arrow keys to cycle through previous commands.",
    example: "history",
  },
};
