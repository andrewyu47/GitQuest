import type { ChapterDefinition } from "@/lib/types";

export const chapter09: ChapterDefinition = {
  id: 9,
  title: "Checking the Mailbox",
  subtitle: "git fetch vs git pull",
  narrative:
    "Denomination HQ has been busy — they've pushed new resources and guidelines. Your mailbox is full. But here's the crucial question: do you want to just CHECK the mailbox (see what's there without opening anything), or do you want to OPEN everything and merge it into your work right away?\n\nThis is the difference between fetch and pull.",
  objective:
    'First run "git fetch" to download what HQ has sent. Then run "git pull" to actually merge it into your branch.',
  hints: [
    "There are two commands for getting remote changes...",
    '"git fetch" downloads but doesn\'t merge. "git pull" downloads AND merges.',
    "Step by step:\n1. git fetch (check the mailbox)\n2. git pull (open and apply)",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Local Sermon\n\nTopic: Community",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art",
    },
    stagingArea: {
      "sermon.md": "# Local Sermon\n\nTopic: Community",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art",
    },
    commits: {
      loc1111: {
        hash: "loc1111",
        parentHashes: [],
        message: "Local church setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 14,
        tree: {
          "sermon.md": "# Local Sermon\n\nTopic: Community",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "loc1111", upstream: "origin/main" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {
      origin: {
        name: "origin",
        url: "https://github.com/denomination/our-church.git",
        branches: { main: "rem2222" },
        commits: {
          loc1111: {
            hash: "loc1111",
            parentHashes: [],
            message: "Local church setup",
            author: "Pastor Andrew",
            timestamp: Date.now() - 86400000 * 14,
            tree: {
              "sermon.md": "# Local Sermon\n\nTopic: Community",
              "hymns.txt": "Amazing Grace\nHow Great Thou Art",
            },
          },
          rem2222: {
            hash: "rem2222",
            parentHashes: ["loc1111"],
            message: "HQ: Add denomination guidelines",
            author: "Denomination HQ",
            timestamp: Date.now() - 86400000 * 3,
            tree: {
              "sermon.md": "# Local Sermon\n\nTopic: Community",
              "hymns.txt": "Amazing Grace\nHow Great Thou Art",
              "guidelines.md": "# Denomination Guidelines\n\n1. Love God\n2. Love your neighbor\n3. Share the good news",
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
  verify: (state, commandHistory) => {
    const hasFetched = commandHistory.some((cmd) => cmd.startsWith("git fetch"));
    const hasPulled = commandHistory.some((cmd) => cmd.startsWith("git pull"));
    if (!hasFetched) {
      return { passed: false, message: "Try git fetch first to check the mailbox." };
    }
    if (!hasPulled) {
      return { passed: false, message: "Good, you've fetched! Now git pull to merge the changes." };
    }
    // Check that local main has moved forward
    if (state.branches.main?.commitHash !== "loc1111") {
      return { passed: true, message: "Mail received and opened!" };
    }
    return { passed: false, message: "Pull didn't seem to merge. Try git pull origin main." };
  },
  explanation:
    "This is one of the most important distinctions in git:\n\ngit fetch = check the mailbox\n• Downloads new commits from the remote\n• Updates your knowledge of what the remote looks like\n• Does NOT change your working files or branches\n• Safe — it never modifies your work\n\ngit pull = check the mailbox AND open everything\n• Runs git fetch first\n• Then merges the remote changes into your current branch\n• Your files update to include the remote's changes\n\nBest practice: fetch first, then inspect, then merge (or pull). This way you can see what changed before it affects your work. It's like reading the letter before signing anything.",
  commandsIntroduced: ["git fetch", "git pull"],
  shellSkill: {
    command: "watch",
    title: "Repeat Commands",
    explanation:
      "In a real terminal, 'watch' runs a command repeatedly so you can monitor changes. Useful for watching a deploy or build progress.",
    example: "watch git status",
  },
};
