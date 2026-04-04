import type { ChapterDefinition } from "@/lib/types";

export const chapter10: ChapterDefinition = {
  id: 10,
  title: "Sending the Report",
  subtitle: "git push",
  narrative:
    "You've been doing great work locally — new sermons, updated bulletins, event plans. But denomination HQ doesn't know about any of it. Your local commits exist only on your machine. Time to send your report — push your work to the remote so everyone can see it.",
  objective:
    'Push your local commits to origin using "git push". Use the -u flag to set up tracking.',
  hints: [
    "You need to send your local commits to the remote...",
    '"git push" uploads your commits. The -u flag sets up tracking for future pushes.',
    "Try: git push -u origin main",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# New Sermon Series\n\nTopic: Fruits of the Spirit\n\nWeek 1: Love\nWeek 2: Joy",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\n10,000 Reasons",
      "event-plan.md": "# Fall Festival\n\nDate: October 15\nActivities: Trunk-or-Treat, Hayride, Chili Cook-off",
    },
    stagingArea: {
      "sermon.md": "# New Sermon Series\n\nTopic: Fruits of the Spirit\n\nWeek 1: Love\nWeek 2: Joy",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\n10,000 Reasons",
      "event-plan.md": "# Fall Festival\n\nDate: October 15\nActivities: Trunk-or-Treat, Hayride, Chili Cook-off",
    },
    commits: {
      psh0001: {
        hash: "psh0001",
        parentHashes: [],
        message: "Initial setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 14,
        tree: {
          "sermon.md": "# First Sermon",
          "hymns.txt": "Amazing Grace",
        },
      },
      psh0002: {
        hash: "psh0002",
        parentHashes: ["psh0001"],
        message: "Add Fruits of the Spirit series",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 3,
        tree: {
          "sermon.md": "# New Sermon Series\n\nTopic: Fruits of the Spirit\n\nWeek 1: Love\nWeek 2: Joy",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\n10,000 Reasons",
          "event-plan.md": "# Fall Festival\n\nDate: October 15\nActivities: Trunk-or-Treat, Hayride, Chili Cook-off",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "psh0002" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {
      origin: {
        name: "origin",
        url: "https://github.com/denomination/our-church.git",
        branches: { main: "psh0001" },
        commits: {
          psh0001: {
            hash: "psh0001",
            parentHashes: [],
            message: "Initial setup",
            author: "Pastor Andrew",
            timestamp: Date.now() - 86400000 * 14,
            tree: {
              "sermon.md": "# First Sermon",
              "hymns.txt": "Amazing Grace",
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
    if (remote.branches.main === "psh0002") {
      return { passed: true, message: "Report sent! HQ is up to date." };
    }
    return { passed: false, message: "Push your commits to origin." };
  },
  explanation:
    "git push uploads your local commits to the remote. After pushing, anyone with access to the remote can see your work.\n\nThe -u flag (--set-upstream) tells git: \"remember that this local branch tracks origin/main.\" After setting this once, you can just type \"git push\" without specifying the remote and branch.\n\nImportant rules:\n• You can only push if the remote doesn't have commits you don't have. If someone else pushed first, you need to pull, then push.\n• Never force push (git push --force) to shared branches — it rewrites history that others depend on.\n\nThink of it like mailing your quarterly report to HQ. Once sent, it's part of the shared record.",
  commandsIntroduced: ["git push", "git push -u"],
  shellSkill: {
    command: "ssh-keygen",
    title: "Generate SSH Keys",
    explanation:
      "In real life, pushing to GitHub requires authentication. SSH keys are the most common method — they prove your identity without passwords. ssh-keygen creates a key pair.",
    example: "ssh-keygen -t ed25519",
  },
};
