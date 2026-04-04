// === Git Object Model ===

export interface GitCommit {
  hash: string;
  parentHashes: string[];
  message: string;
  author: string;
  timestamp: number;
  tree: Record<string, string>; // filename -> content snapshot
}

export interface GitBranch {
  name: string;
  commitHash: string;
  upstream?: string; // e.g. "origin/main"
}

export interface GitRemote {
  name: string;
  url: string;
  branches: Record<string, string>; // branch name -> commit hash
  commits: Record<string, GitCommit>; // remote's commit store
}

export interface GitStashEntry {
  index: number;
  message: string;
  workingDir: Record<string, string>;
  stagingArea: Record<string, string>;
  baseBranch: string;
  baseCommit: string;
}

// === Repository State ===

export interface GitRepoState {
  initialized: boolean;
  workingDirectory: Record<string, string>; // filename -> content
  stagingArea: Record<string, string>;
  commits: Record<string, GitCommit>;
  branches: Record<string, GitBranch>;
  head: {
    type: "branch" | "detached";
    ref: string; // branch name or commit hash
  };
  remotes: Record<string, GitRemote>;
  stash: GitStashEntry[];
  config: {
    userName: string;
    userEmail: string;
  };
}

// === Command Processing ===

export interface CommandResult {
  output: string;
  success: boolean;
  newState: GitRepoState;
}

// === Level System ===

export interface ShellSkill {
  command: string;
  title: string;
  explanation: string;
  example: string;
}

export interface PineconeTip {
  title: string;
  content: string;
}

export interface VerifyResult {
  passed: boolean;
  message: string;
}

export interface ChapterDefinition {
  id: number;
  title: string;
  subtitle: string;
  narrative: string;
  objective: string;
  hints: string[];
  initialState: GitRepoState;
  verify: (state: GitRepoState, commandHistory: string[]) => VerifyResult;
  explanation: string;
  commandsIntroduced: string[];
  shellSkill: ShellSkill;
  pineconeTip?: PineconeTip;
}

// === Progress ===

export interface PlayerProgress {
  currentLevel: number;
  completedLevels: number[];
  totalCommandsRun: number;
  startedAt: string;
}

// === Terminal ===

export interface TerminalLine {
  type: "input" | "output" | "error" | "success" | "system";
  text: string;
}
