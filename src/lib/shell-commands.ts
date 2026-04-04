import type { GitRepoState, CommandResult } from "./types";

export function executeShellCommand(
  state: GitRepoState,
  input: string
): CommandResult | null {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0];

  switch (cmd) {
    case "ls":
      return handleLs(state);
    case "cat":
      return handleCat(state, parts.slice(1));
    case "pwd":
      return {
        output: "/home/andrew/church",
        success: true,
        newState: state,
      };
    case "clear":
      return {
        output: "__CLEAR__",
        success: true,
        newState: state,
      };
    case "help":
      return handleHelp(state);
    case "echo":
      return handleEcho(state, parts.slice(1), input);
    case "touch":
      return handleTouch(state, parts.slice(1));
    case "mkdir":
      return {
        output: "mkdir: directories are simplified in this simulation",
        success: true,
        newState: state,
      };
    case "cd":
      return {
        output: "cd: directory navigation is simplified in this simulation.\nYou're always in /home/andrew/church",
        success: true,
        newState: state,
      };
    case "whoami":
      return {
        output: "andrew",
        success: true,
        newState: state,
      };
    case "date":
      return {
        output: new Date().toString(),
        success: true,
        newState: state,
      };
    default:
      return null; // Not a shell command we handle
  }
}

function handleLs(state: GitRepoState): CommandResult {
  const files = Object.keys(state.workingDirectory).sort();
  if (files.length === 0) {
    return { output: "", success: true, newState: state };
  }
  return {
    output: files.join("  "),
    success: true,
    newState: state,
  };
}

function handleCat(state: GitRepoState, args: string[]): CommandResult {
  if (args.length === 0) {
    return {
      output: "usage: cat <filename>",
      success: false,
      newState: state,
    };
  }
  const file = args[0];
  if (file in state.workingDirectory) {
    return {
      output: state.workingDirectory[file],
      success: true,
      newState: state,
    };
  }
  return {
    output: `cat: ${file}: No such file or directory`,
    success: false,
    newState: state,
  };
}

function handleHelp(state: GitRepoState): CommandResult {
  return {
    output: `The Church Plant — Git Learning Environment

Available commands:
  git <command>     Run a git command (try 'git' for a list)
  ls                List files in working directory
  cat <file>        Show file contents
  pwd               Print working directory
  echo <text>       Print text (use > to write to file)
  touch <file>      Create an empty file
  clear             Clear the terminal
  help              Show this help message
  whoami            Show current user`,
    success: true,
    newState: state,
  };
}

function handleEcho(
  state: GitRepoState,
  args: string[],
  fullInput: string
): CommandResult {
  // Handle echo "content" > filename
  const redirectMatch = fullInput.match(
    /echo\s+(.+?)\s*>\s*(\S+)\s*$/
  );
  if (redirectMatch) {
    let content = redirectMatch[1].trim();
    // Remove surrounding quotes
    if (
      (content.startsWith('"') && content.endsWith('"')) ||
      (content.startsWith("'") && content.endsWith("'"))
    ) {
      content = content.slice(1, -1);
    }
    const filename = redirectMatch[2];
    return {
      output: "",
      success: true,
      newState: {
        ...state,
        workingDirectory: {
          ...state.workingDirectory,
          [filename]: content,
        },
      },
    };
  }

  // Handle echo "content" >> filename (append)
  const appendMatch = fullInput.match(
    /echo\s+(.+?)\s*>>\s*(\S+)\s*$/
  );
  if (appendMatch) {
    let content = appendMatch[1].trim();
    if (
      (content.startsWith('"') && content.endsWith('"')) ||
      (content.startsWith("'") && content.endsWith("'"))
    ) {
      content = content.slice(1, -1);
    }
    const filename = appendMatch[2];
    const existing = state.workingDirectory[filename] || "";
    return {
      output: "",
      success: true,
      newState: {
        ...state,
        workingDirectory: {
          ...state.workingDirectory,
          [filename]: existing + (existing ? "\n" : "") + content,
        },
      },
    };
  }

  return {
    output: args.join(" ").replace(/^["']|["']$/g, ""),
    success: true,
    newState: state,
  };
}

function handleTouch(
  state: GitRepoState,
  args: string[]
): CommandResult {
  if (args.length === 0) {
    return {
      output: "usage: touch <filename>",
      success: false,
      newState: state,
    };
  }
  const newWd = { ...state.workingDirectory };
  for (const file of args) {
    if (!(file in newWd)) {
      newWd[file] = "";
    }
  }
  return {
    output: "",
    success: true,
    newState: { ...state, workingDirectory: newWd },
  };
}
