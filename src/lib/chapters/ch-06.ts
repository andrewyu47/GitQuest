import type { ChapterDefinition } from "@/lib/types";

export const chapter06: ChapterDefinition = {
  id: 6,
  title: "Visiting Hours",
  subtitle: "git checkout / git switch",
  narrative:
    "You created the youth-ministry branch, but you're still on main. It's like you drew up plans for a youth room but haven't walked into it yet. Time to visit. Switching branches changes your working directory to reflect that branch's state — like walking from the sanctuary into the youth room.",
  objective:
    'Switch to the youth-ministry branch, create a file called "youth-curriculum.md", stage it, and make a commit.',
  hints: [
    'Use "git switch" or "git checkout" to move to a different branch.',
    "Try: git switch youth-ministry",
    'Then create a file: echo "Youth Bible Study Plan" > youth-curriculum.md\nThen: git add youth-curriculum.md\nThen: git commit -m "Add youth curriculum"',
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
    },
    stagingArea: {
      "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
      "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
    },
    commits: {
      abc1234: {
        hash: "abc1234",
        parentHashes: [],
        message: "Initial church setup",
        author: "Pastor Andrew",
        timestamp: Date.now() - 86400000 * 7,
        tree: {
          "sermon.md": "# Week 4 Sermon\n\nTopic: Love One Another",
          "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
          "bulletin.md": "# Church Bulletin\n\nYouth ministry launching soon!",
        },
      },
    },
    branches: {
      main: { name: "main", commitHash: "abc1234" },
      "youth-ministry": { name: "youth-ministry", commitHash: "abc1234" },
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
    // Must be on youth-ministry branch with at least one new commit
    if (state.head.ref !== "youth-ministry") {
      return { passed: false, message: "You're not on the youth-ministry branch yet." };
    }
    const youthHash = state.branches["youth-ministry"]?.commitHash;
    if (youthHash === "abc1234") {
      return { passed: false, message: "You're on the right branch — now create a file and commit it!" };
    }
    if (youthHash && state.commits[youthHash]) {
      return { passed: true, message: "Youth ministry is off and running!" };
    }
    return { passed: false, message: "Make a commit on the youth-ministry branch." };
  },
  explanation:
    'git switch (or the older git checkout) moves your HEAD to point at a different branch. Your working directory updates to match that branch\'s state.\n\nKey insight: when you switch back to main later, the youth-curriculum.md file will disappear — it only exists on the youth-ministry branch. It\'s not deleted; it\'s just in a different "room" of your church.\n\ngit switch is the newer, cleaner command.\ngit checkout does the same thing but has other uses too (which can be confusing).\n\nPro tip: "git checkout -b name" or "git switch -c name" creates AND switches in one step.',
  commandsIntroduced: ["git switch", "git checkout"],
  shellSkill: {
    command: "cd",
    title: "Change Directory",
    explanation:
      "cd moves you between directories. It's like walking from one room to another. \"cd ..\" goes up one level.",
    example: "cd youth-materials",
  },
};
