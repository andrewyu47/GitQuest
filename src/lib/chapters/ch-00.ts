import type { ChapterDefinition } from "@/lib/types";
import { createEmptyState } from "@/lib/git-engine";

export const chapter00: ChapterDefinition = {
  id: 0,
  title: "The Call",
  subtitle: "git init",
  narrative:
    "Every church starts with a calling. Right now, you're standing in an empty space — just a bare room with nothing but potential. Before you can organize sermons, track hymns, or coordinate volunteers, you need to lay the foundation. In git, that foundation is called a repository.",
  objective:
    'Run "git init" to plant your church — initialize a new git repository.',
  hints: [
    "Type a git command to get started...",
    'The command to initialize is "git init".',
    'Just type: git init',
  ],
  initialState: createEmptyState(),
  verify: (state) => {
    if (state.initialized) {
      return { passed: true, message: "Your church has been planted!" };
    }
    return { passed: false, message: "The church hasn't been initialized yet." };
  },
  explanation:
    'git init creates a hidden ".git" folder that tracks everything in your project. Your ordinary folder is now a time machine — every change you make can be recorded, revisited, and shared. Think of it as laying the cornerstone of your church.',
  commandsIntroduced: ["git init"],
  shellSkill: {
    command: "pwd",
    title: "Print Working Directory",
    explanation:
      "pwd tells you exactly where you are in the file system. Before you start any work, it's good to know where you're standing.",
    example: "pwd",
  },
  pineconeTip: {
    title: "The Index",
    content:
      'Fun fact: Git\'s staging area is officially called "the index." You work with indexes at Pinecone too — same word, similar idea: organized data ready to be committed or queried.',
  },
};
