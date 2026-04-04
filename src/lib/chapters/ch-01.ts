import type { ChapterDefinition } from "@/lib/types";

export const chapter01: ChapterDefinition = {
  id: 1,
  title: "Survey the Land",
  subtitle: "git status",
  narrative:
    "You've planted your church. But look around — files have appeared in your working directory. A sermon draft, a hymn list. Git sees them, but it doesn't know what to do with them yet. They're like visitors who just walked in the door — present, but not yet part of the congregation.",
  objective:
    'Run "git status" to see what files are in your church and their current state.',
  hints: [
    "There's a command that shows you the current state of things...",
    '"git status" shows what git sees — tracked, untracked, modified files.',
    "Just type: git status",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# This Week's Sermon\n\nTopic: Grace in the Everyday\n\nMain text: Ephesians 2:8-9",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
    },
    stagingArea: {},
    commits: {},
    branches: {
      main: { name: "main", commitHash: "" },
    },
    head: { type: "branch", ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (_state, commandHistory) => {
    if (commandHistory.some((cmd) => cmd.startsWith("git status"))) {
      return { passed: true, message: "You can see the state of your church!" };
    }
    return { passed: false, message: 'Try running "git status" to see what\'s here.' };
  },
  explanation:
    "git status is your dashboard. It tells you:\n• Untracked files — git sees them but isn't monitoring them (visitors at the door)\n• Staged files — ready to be committed (in the sermon prep pile)\n• Modified files — changed since last commit (edits to last week's sermon)\n\nYou'll run git status constantly. It's the most-used git command.",
  commandsIntroduced: ["git status"],
  shellSkill: {
    command: "ls",
    title: "List Files",
    explanation:
      "ls lists the files in your current directory. Think of it as looking around the room to see what's on the shelves.",
    example: "ls",
  },
};
