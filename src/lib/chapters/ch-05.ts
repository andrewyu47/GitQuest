import type { ChapterDefinition } from "@/lib/types";

export const chapter05: ChapterDefinition = {
  id: 5,
  title: "Small Groups",
  subtitle: "git branch",
  narrative:
    "Your church is growing. Sunday services are going well, but you want to start a youth ministry — a separate track of work that runs in parallel with the main service. You don't want youth planning to interfere with the main service prep, and vice versa. In git, this is called branching.",
  objective:
    'Create a new branch called "youth-ministry" using git branch.',
  hints: [
    "You need a command that creates a new branch...",
    '"git branch <name>" creates a new branch at your current position.',
    "Try: git branch youth-ministry",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another\n\nMain text: John 13:34-35",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
      "bulletin.md": "# Church Bulletin\n\nAnnouncement: Youth ministry launching soon!",
    },
    stagingArea: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another\n\nMain text: John 13:34-35",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
      "bulletin.md": "# Church Bulletin\n\nAnnouncement: Youth ministry launching soon!",
    },
    commits: {
      abc1234: {
        hash: "abc1234",
        parentHashes: [],
        message: "Initial church setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another\n\nMain text: John 13:34-35",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision\nGreat Is Thy Faithfulness",
          "bulletin.md": "# Church Bulletin\n\nAnnouncement: Youth ministry launching soon!",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "abc1234" },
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
    if ("youth-ministry" in state.branches) {
      return { passed: true, message: "Youth ministry branch created!" };
    }
    return { passed: false, message: 'Create a branch called "youth-ministry".' };
  },
  explanation:
    "A branch is just a named pointer to a commit. Creating one is instant — git doesn't copy any files. It's like putting a bookmark in the church journal that says \"youth ministry starts here.\"\n\nBranches let you work on separate things without interference:\n• The main branch keeps running Sunday services\n• The youth-ministry branch develops its own curriculum\n\nWhen you're ready, you can bring them together (that's merging — coming in Chapter 7).\n\nNote: creating a branch doesn't switch you to it. You're still on main. Check with git branch to see the asterisk (*) showing your current branch.",
  commandsIntroduced: ["git branch", "git branch <name>"],
  shellSkill: {
    command: "mkdir",
    title: "Make Directory",
    explanation:
      "mkdir creates a new folder. Organizing files into directories is like organizing ministries into departments.",
    example: "mkdir youth-materials",
  },
  pineconeTip: {
    title: "Namespaces",
    content:
      "Branches in git are like namespaces in Pinecone — they let you partition work without duplicating the whole thing. Each namespace is a separate view of the same index.",
  },
};
