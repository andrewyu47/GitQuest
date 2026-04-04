import type { ChapterDefinition } from "@/lib/types";
import { generateHash, resetHashCounter } from "@/lib/git-engine";

function buildInitialState() {
  resetHashCounter();
  const hash1 = "a1b2c3d";
  const hash2 = "e4f5a6b";
  const hash3 = "c7d8e9f";

  return {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Week 3 Sermon\n\nTopic: Walking by Faith\n\nMain text: 2 Corinthians 5:7",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
      "bulletin.md": "# Church Bulletin - Week 3\n\nWelcome visitors!\nPotluck after service.",
    },
    stagingArea: {
      "sermon.md": "# Week 3 Sermon\n\nTopic: Walking by Faith\n\nMain text: 2 Corinthians 5:7",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
      "bulletin.md": "# Church Bulletin - Week 3\n\nWelcome visitors!\nPotluck after service.",
    },
    commits: {
      [hash1]: {
        hash: hash1,
        parentHashes: [],
        message: "First Sunday service",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 14,
        tree: {
          "sermon.md": "# This Week's Sermon\n\nTopic: Grace in the Everyday",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art",
        },
      },
      [hash2]: {
        hash: hash2,
        parentHashes: [hash1],
        message: "Add Be Thou My Vision to hymn list",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Week 2 Sermon\n\nTopic: The Good Shepherd\n\nMain text: John 10:11",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
        },
      },
      [hash3]: {
        hash: hash3,
        parentHashes: [hash2],
        message: "Week 3 prep - Walking by Faith",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000,
        tree: {
          "sermon.md": "# Week 3 Sermon\n\nTopic: Walking by Faith\n\nMain text: 2 Corinthians 5:7",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
          "bulletin.md": "# Church Bulletin - Week 3\n\nWelcome visitors!\nPotluck after service.",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: hash3 },
    },
    head: { type: "branch" as const, ref: "main" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  };
}

export const chapter04: ChapterDefinition = {
  id: 4,
  title: "The Archive",
  subtitle: "git log",
  narrative:
    "Three Sundays have passed. Three sermons preached, each one building on the last. But how do you look back at what you've done? Every church keeps records — minutes, sermon notes, attendance. Git keeps a log of every commit you've ever made. It's your church archive.",
  objective:
    'Run "git log" to view the history of your church. See all three sermons in the archive.',
  hints: [
    "There's a command that shows commit history...",
    '"git log" shows every commit, newest first.',
    "Try: git log\nOr for a compact view: git log --oneline",
  ],
  initialState: buildInitialState(),
  verify: (_state, commandHistory) => {
    if (commandHistory.some((cmd) => cmd.startsWith("git log"))) {
      return { passed: true, message: "You've explored the archive!" };
    }
    return { passed: false, message: "Use git log to look back at your history." };
  },
  explanation:
    "git log shows your commit history, newest first. Each entry shows:\n• The commit hash (unique ID)\n• The author\n• The date\n• The commit message\n\nTip: \"git log --oneline\" gives you a compact, one-line-per-commit view — great for scanning quickly. Think of it as the table of contents vs. reading every page.\n\nYour commit messages are like sermon titles — they should tell you what happened without having to re-read everything.",
  commandsIntroduced: ["git log", "git log --oneline"],
  shellSkill: {
    command: "| (pipe)",
    title: "Piping Output",
    explanation:
      "The pipe symbol | sends the output of one command into another. In real git, you might pipe git log into a search tool to find specific commits.",
    example: "git log --oneline",
  },
  pineconeTip: {
    title: "Searching History",
    content:
      "Searching git log is a lot like vector search — you're looking for the most relevant result in a big collection. Both systems are built to help you find what matters fast.",
  },
};
