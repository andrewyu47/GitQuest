import type { ChapterDefinition } from "@/lib/types";

export const chapter02: ChapterDefinition = {
  id: 2,
  title: "Sermon Prep",
  subtitle: "git add",
  narrative:
    "Those files are sitting on your desk, untracked. Before git can save them permanently, you need to tell it which ones you want to include. Think of it like preparing your sermon — you review your notes, pick the passages, and organize what you'll actually deliver on Sunday. That's the staging area.",
  objective:
    "Stage both files (sermon.md and hymns.txt) using git add.",
  hints: [
    "You need to tell git which files to prepare for the next commit...",
    '"git add <filename>" stages a single file. Or use "git add ." to stage everything.',
    "Try: git add sermon.md\nThen: git add hymns.txt\nOr simply: git add .",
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
  verify: (state) => {
    const hasBoth =
      "sermon.md" in state.stagingArea && "hymns.txt" in state.stagingArea;
    if (hasBoth) {
      return { passed: true, message: "Both files are staged and ready!" };
    }
    const hasOne =
      "sermon.md" in state.stagingArea || "hymns.txt" in state.stagingArea;
    if (hasOne) {
      return { passed: false, message: "One file staged — don't forget the other one!" };
    }
    return { passed: false, message: "No files staged yet. Use git add to stage them." };
  },
  explanation:
    "The staging area (also called 'the index') is your draft of the next commit. It's the prep table where you arrange everything before you deliver it.\n\nThis is one of git's most powerful features: you can be selective. Stage some files, leave others out. Only what's in the staging area goes into the next commit.\n\n\"git add .\" stages everything — convenient but less precise. \"git add <file>\" gives you control over exactly what goes in.",
  commandsIntroduced: ["git add", "git add ."],
  shellSkill: {
    command: "cat",
    title: "Read File Contents",
    explanation:
      "cat prints the contents of a file to the terminal. It's like reading a document out loud.",
    example: "cat sermon.md",
  },
};
