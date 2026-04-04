import type { ChapterDefinition } from "@/lib/types";

export const chapter13: ChapterDefinition = {
  id: 13,
  title: "Tabling the Discussion",
  subtitle: "git stash",
  narrative:
    "You're deep in sermon prep for next Sunday — notes everywhere, hymn list half-updated — when you get an urgent call. A congregation member needs a pastoral visit right now. You can't commit half-finished work (it's not ready), but you don't want to lose your progress either. You need to table this discussion and come back to it later.",
  objective:
    'Stash your current changes with "git stash", switch to main and back, then restore your work with "git stash pop".',
  hints: [
    "There's a command that saves your uncommitted changes temporarily...",
    '"git stash" saves and cleans your working directory. "git stash pop" brings it back.',
    "Steps:\n1. git stash (table the discussion)\n2. git stash pop (resume where you left off)",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# DRAFT - Next Week\n\nTopic: Hope in Suffering\n\nNotes: STILL WORKING ON THIS\n\nMain text: Romans 5:3-5",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nIt Is Well\n(need 2 more hymns)",
      "bulletin.md": "# Church Bulletin\n\nRegular service Sunday 10am",
    },
    stagingArea: {
      "bulletin.md": "# Church Bulletin\n\nRegular service Sunday 10am",
    },
    commits: {
      sth0001: {
        hash: "sth0001",
        parentHashes: [],
        message: "Last Sunday's service",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Last Week's Sermon\n\nTopic: Joy",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nIt Is Well",
          "bulletin.md": "# Church Bulletin\n\nRegular service Sunday 10am",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "sth0001" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state, commandHistory) => {
    const hasStashed = commandHistory.some((cmd) => cmd === "git stash" || cmd === "git stash push");
    const hasPopped = commandHistory.some((cmd) => cmd === "git stash pop" || cmd === "git stash apply");

    if (!hasStashed) {
      return { passed: false, message: "Stash your changes first — table that discussion!" };
    }

    if (!hasPopped) {
      return { passed: false, message: "Good, changes stashed! Now use 'git stash pop' to bring them back." };
    }

    // After stash pop, the changes should be back
    if (state.workingDirectory["sermon.md"]?.includes("STILL WORKING")) {
      return { passed: true, message: "Discussion resumed — right where you left off!" };
    }

    return { passed: false, message: "Something went wrong. Try stashing and popping again." };
  },
  explanation:
    "git stash is your \"pause button.\" It:\n1. Saves all uncommitted changes (both staged and unstaged)\n2. Reverts your working directory to the last commit\n3. Stores the changes in a stash stack\n\nUseful commands:\n• git stash → save and clean\n• git stash pop → restore most recent stash and remove it from the stack\n• git stash apply → restore but keep it in the stack (in case you need it again)\n• git stash list → see all stashed changes\n• git stash drop → discard the top stash entry\n\nPerfect for interruptions. It's the \"I'll come back to this\" of git.",
  commandsIntroduced: ["git stash", "git stash pop"],
  shellSkill: {
    command: "env / export",
    title: "Environment Variables",
    explanation:
      "Environment variables are key-value settings that programs read. 'export MY_VAR=value' sets one for the current session. Git uses them too (GIT_AUTHOR_NAME, etc.).",
    example: "export EDITOR=vim",
  },
};
