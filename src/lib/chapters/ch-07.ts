import type { ChapterDefinition } from "@/lib/types";

export const chapter07: ChapterDefinition = {
  id: 7,
  title: "Joint Service",
  subtitle: "git merge",
  narrative:
    "The youth ministry has been thriving on its own branch. They've developed curriculum, planned events, built something great. Now it's time for a joint service — bringing the youth ministry's work back into the main branch. In git, this is called merging.",
  objective:
    "Switch to main, then merge the youth-ministry branch into it.",
  hints: [
    "First, make sure you're on the branch you want to merge INTO (main).",
    '"git switch main" gets you there. Then "git merge youth-ministry" brings the work in.',
    "Step by step:\n1. git switch main\n2. git merge youth-ministry",
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
      "youth-curriculum.md": "# Youth Bible Study Plan\n\nWeek 1: Identity in Christ\nWeek 2: Peer Pressure\nWeek 3: Serving Others",
    },
    stagingArea: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
      "youth-curriculum.md": "# Youth Bible Study Plan\n\nWeek 1: Identity in Christ\nWeek 2: Peer Pressure\nWeek 3: Serving Others",
    },
    commits: {
      abc1234: {
        hash: "abc1234",
        parentHashes: [],
        message: "Initial church setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 14,
        tree: {
          "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
          "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
        },
      },
      def5678: {
        hash: "def5678",
        parentHashes: ["abc1234"],
        message: "Add youth curriculum",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
          "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
          "youth-curriculum.md": "# Youth Bible Study Plan\n\nWeek 1: Identity in Christ\nWeek 2: Peer Pressure\nWeek 3: Serving Others",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "abc1234" },
      "youth-ministry": { name: "youth-ministry", commitHash: "def5678" },
    },
    head: { type: "branch", ref: "youth-ministry" },
    remotes: {},
    stash: [],
    config: {
      userName: "Pastor Andrew",
      userEmail: "andrew@thechurchplant.local",
    },
  },
  verify: (state) => {
    // Check if main now contains the youth-ministry commits
    if (state.head.ref !== "main") {
      return { passed: false, message: "Switch to main first — you merge INTO the branch you're on." };
    }
    const mainHash = state.branches.main?.commitHash;
    if (mainHash === "abc1234") {
      return { passed: false, message: "You're on main — now merge youth-ministry into it." };
    }
    // Check that main now has the youth curriculum
    const mainCommit = state.commits[mainHash];
    if (mainCommit && "youth-curriculum.md" in mainCommit.tree) {
      return { passed: true, message: "Joint service complete — everything is together!" };
    }
    return { passed: false, message: "The merge isn't complete yet." };
  },
  explanation:
    "Merging brings two branches together. The key rule: you merge INTO the branch you're currently on.\n\nSo to bring youth-ministry into main:\n1. Switch to main (the destination)\n2. Merge youth-ministry (the source)\n\nGit is smart — it figured out that main just needed to \"catch up\" to youth-ministry (a fast-forward merge). In more complex cases, git creates a special merge commit with two parents.\n\nAfter merging, the youth-ministry branch still exists. You can delete it with \"git branch -d youth-ministry\" if it's served its purpose, or keep it going.",
  commandsIntroduced: ["git merge"],
  shellSkill: {
    command: "diff",
    title: "Compare Files",
    explanation:
      "The diff command compares two files line by line. Git has its own built-in diff (git diff) that shows changes in your working directory.",
    example: "git diff",
  },
};
