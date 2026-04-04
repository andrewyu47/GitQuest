import type { ChapterDefinition } from "@/lib/types";

export const chapter03: ChapterDefinition = {
  id: 3,
  title: "Sunday Morning",
  subtitle: "git commit",
  narrative:
    "Your sermon is prepped, your hymns are chosen. Now it's Sunday morning — time to deliver. In git, delivering is called a commit. A commit is a permanent snapshot of everything you've staged. It's in the record now. Like a sermon that's been preached — you can't un-preach it, but you can always preach a new one.",
  objective:
    'Create a commit with a message using: git commit -m "your message"',
  hints: [
    "Your files need to be staged first (they already are).",
    'git commit saves everything in the staging area. Use -m to add a message.',
    'Try: git commit -m "First Sunday service"',
  ],
  initialState: {
    initialized: true,
    workingDirectory: {
      "sermon.md": "# This Week's Sermon\n\nTopic: Grace in the Everyday\n\nMain text: Ephesians 2:8-9",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
    },
    stagingArea: {
      "sermon.md": "# This Week's Sermon\n\nTopic: Grace in the Everyday\n\nMain text: Ephesians 2:8-9",
      "hymns.txt": "Amazing Grace\nHow Great Thou Art\nBe Thou My Vision",
    },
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
    if (Object.keys(state.commits).length > 0) {
      return { passed: true, message: "Your first sermon is in the books!" };
    }
    return { passed: false, message: "No commits yet. Deliver that sermon!" };
  },
  explanation:
    "A commit is a permanent snapshot. It records:\n• A unique hash (like a fingerprint — no two commits are alike)\n• Your message (a note to your future self about what happened)\n• The exact state of every file at that moment\n• Who made it and when\n\nThink of it as an entry in the church journal. Once it's written, it's part of the history. You can always add new entries, but the old ones don't change.",
  commandsIntroduced: ["git commit", "git commit -m"],
  shellSkill: {
    command: "echo",
    title: "Print or Write Text",
    explanation:
      'echo prints text to the terminal. With ">", it writes to a file. Useful for quick edits without opening an editor.',
    example: 'echo "Hello Church" > welcome.txt',
  },
  pineconeTip: {
    title: "Unique IDs",
    content:
      "Each commit gets a SHA hash — a unique fingerprint. Pinecone vectors get unique IDs the same way. Both systems need to find exact items in massive collections instantly.",
  },
};
