import type { ChapterDefinition } from "@/lib/types";

export const chapter12: ChapterDefinition = {
  id: 12,
  title: "Staying in Sync",
  subtitle: "Ahead and Behind",
  narrative:
    "In a real church network, your local church and denomination HQ can drift apart. Maybe you preached two sermons that HQ doesn't know about (you're 2 ahead). Maybe HQ released new guidelines you haven't pulled yet (you're 1 behind). Understanding \"ahead\" and \"behind\" is how you know if you're in sync.",
  objective:
    "Get your local branch fully in sync with origin — 0 ahead, 0 behind. Pull first to get HQ's changes, then push to share yours.",
  hints: [
    'Run "git status" to see how far ahead or behind you are.',
    "When you're behind, pull first. When you're ahead, push.",
    "Step by step:\n1. git status (see the situation)\n2. git pull (get HQ's changes)\n3. git push (share yours)",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Sermon: Perseverance\n\nMain text: James 1:2-4",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nIt Is Well",
      "prayer-requests.txt": "Healing for Mrs. Johnson\nSafe travels for the missions team",
    },
    stagingArea: {
      "sermon.md": "# Sermon: Perseverance\n\nMain text: James 1:2-4",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nIt Is Well",
      "prayer-requests.txt": "Healing for Mrs. Johnson\nSafe travels for the missions team",
    },
    commits: {
      syn0001: {
        hash: "syn0001",
        parentHashes: [],
        message: "Base setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 21,
        tree: {
          "sermon.md": "# First sermon",
          "hymns.txt": "Amazing Grace",
        },
      },
      syn0002: {
        hash: "syn0002",
        parentHashes: ["syn0001"],
        message: "Add perseverance sermon",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 3,
        tree: {
          "sermon.md": "# Sermon: Perseverance\n\nMain text: James 1:2-4",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nIt Is Well",
          "prayer-requests.txt": "Healing for Mrs. Johnson\nSafe travels for the missions team",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "syn0002", upstream: "origin/main" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {
      origin: {
        name: "origin",
        url: "https://github.com/denomination/our-church.git",
        branches: { main: "syn0003" },
        commits: {
          syn0001: {
            hash: "syn0001",
            parentHashes: [],
            message: "Base setup",
            author: "Pastor Andrew",
            timestamp: Date.now() - 86400000 * 21,
            tree: {
              "sermon.md": "# First sermon",
              "hymns.txt": "Amazing Grace",
            },
          },
          syn0003: {
            hash: "syn0003",
            parentHashes: ["syn0001"],
            message: "HQ: Updated denomination guidelines",
            author: "Denomination HQ",
            timestamp: Date.now() - 86400000 * 5,
            tree: {
              "sermon.md": "# First sermon",
              "hymns.txt": "Amazing Grace",
              "guidelines.md": "# Updated Guidelines 2026\n\nNew outreach requirements",
            },
          },
        },
      },
    },
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    const remote = state.remotes.origin;
    if (!remote) return { passed: false, message: "No remote found." };

    const localHash = state.branches.main?.commitHash;
    const remoteHash = remote.branches.main;

    if (!localHash || !remoteHash) {
      return { passed: false, message: "Can't determine sync status." };
    }

    // After pull + push, remote and local should point to the same commit
    if (localHash === remoteHash) {
      return { passed: true, message: "Perfectly in sync with HQ!" };
    }

    // Check if they pulled but haven't pushed yet
    if ("syn0003" in state.commits) {
      return { passed: false, message: "You've pulled HQ's changes. Now push yours!" };
    }

    return { passed: false, message: "Still out of sync. Try git pull first." };
  },
  explanation:
    "\"Ahead\" and \"behind\" describe the relationship between your local branch and its remote tracking branch:\n\n• Ahead by 2 = you have 2 commits the remote doesn't have → push to share them\n• Behind by 1 = the remote has 1 commit you don't have → pull to get it\n• Ahead by 2, behind by 1 = you've both diverged → pull first (merges), then push\n\nThe workflow:\n1. git status → see the numbers\n2. git pull → get what you're missing (always pull before pushing)\n3. git push → share what you've got\n\nThis is the daily rhythm of collaborative work: pull, work, commit, push. Stay in sync with your team.",
  commandsIntroduced: ["git status (ahead/behind)"],
  shellSkill: {
    command: "alias",
    title: "Create Shortcuts",
    explanation:
      "alias lets you create shortcuts for commands you type often. Many developers alias 'git status' to 'gs' or 'git log --oneline' to 'glo'.",
    example: "alias gs='git status'",
  },
};
