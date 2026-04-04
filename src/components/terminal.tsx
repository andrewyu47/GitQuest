"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { CommandResult, TerminalLine } from "@/lib/types";

const GIT_COMMANDS = [
  "init", "status", "add", "commit", "log", "branch", "checkout",
  "switch", "merge", "remote", "fetch", "pull", "push", "stash",
  "diff", "rebase",
];

const SHELL_COMMANDS = [
  "git", "ls", "cat", "pwd", "clear", "help", "echo", "touch",
  "mkdir", "cd", "whoami", "date",
];

interface TerminalProps {
  onCommand: (input: string) => CommandResult;
  initialLines?: TerminalLine[];
  prompt?: string;
  availableFiles?: string[];
  availableBranches?: string[];
}

export default function Terminal({
  onCommand,
  initialLines = [],
  prompt = "andrew@church:~/church$",
  availableFiles = [],
  availableBranches = [],
}: TerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>(initialLines);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    const newLines: TerminalLine[] = [
      ...lines,
      { type: "input", text: `${prompt} ${trimmed}` },
    ];

    if (trimmed) {
      const result = onCommand(trimmed);

      if (result.output === "__CLEAR__") {
        setLines([]);
        setInput("");
        setHistory((prev) => [...prev, trimmed]);
        setHistoryIndex(-1);
        return;
      }

      if (result.output) {
        const outputLines = result.output.split("\n");
        for (const line of outputLines) {
          newLines.push({
            type: result.success ? "output" : "error",
            text: line,
          });
        }
      }

      setHistory((prev) => [...prev, trimmed]);
    }

    setLines(newLines);
    setInput("");
    setHistoryIndex(-1);
  }, [input, lines, onCommand, prompt]);

  const handleTabComplete = useCallback(() => {
    const parts = input.split(/\s+/);
    if (parts.length === 1) {
      // Complete top-level commands
      const matches = SHELL_COMMANDS.filter((c) =>
        c.startsWith(parts[0])
      );
      if (matches.length === 1) {
        setInput(matches[0] + " ");
      }
    } else if (parts[0] === "git" && parts.length === 2) {
      // Complete git subcommands
      const matches = GIT_COMMANDS.filter((c) =>
        c.startsWith(parts[1])
      );
      if (matches.length === 1) {
        setInput(`git ${matches[0]} `);
      }
    } else if (
      parts[0] === "git" &&
      (parts[1] === "add" || parts[1] === "cat") &&
      parts.length === 3
    ) {
      // Complete file names
      const matches = availableFiles.filter((f) =>
        f.startsWith(parts[2])
      );
      if (matches.length === 1) {
        setInput(`${parts[0]} ${parts[1]} ${matches[0]} `);
      }
    } else if (
      parts[0] === "git" &&
      (parts[1] === "checkout" || parts[1] === "switch" || parts[1] === "merge" || parts[1] === "rebase")
    ) {
      // Complete branch names
      const partial = parts[parts.length - 1];
      const matches = availableBranches.filter((b) =>
        b.startsWith(partial)
      );
      if (matches.length === 1) {
        parts[parts.length - 1] = matches[0];
        setInput(parts.join(" ") + " ");
      }
    } else if (parts[0] === "cat" && parts.length === 2) {
      const matches = availableFiles.filter((f) =>
        f.startsWith(parts[1])
      );
      if (matches.length === 1) {
        setInput(`cat ${matches[0]} `);
      }
    }
  }, [input, availableFiles, availableBranches]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      handleTabComplete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex =
          historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= history.length) {
          setHistoryIndex(-1);
          setInput("");
        } else {
          setHistoryIndex(newIndex);
          setInput(history[newIndex]);
        }
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const getLineColor = (line: TerminalLine) => {
    switch (line.type) {
      case "input":
        return "text-[var(--term-text)]";
      case "output":
        return "text-[var(--term-text)]";
      case "error":
        return "text-[var(--term-red)]";
      case "success":
        return "text-[var(--term-green)]";
      case "system":
        return "text-[var(--term-yellow)]";
    }
  };

  return (
    <div
      className="flex flex-col h-full bg-[var(--term-bg)] rounded-lg border border-[var(--border)] overflow-hidden font-mono text-sm"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#f85149]" />
          <div className="w-3 h-3 rounded-full bg-[#d29922]" />
          <div className="w-3 h-3 rounded-full bg-[#3fb950]" />
        </div>
        <span className="text-xs text-[var(--text-muted)] ml-2">
          Terminal — The Church Plant
        </span>
      </div>

      {/* Output area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-0.5"
      >
        {lines.map((line, i) => (
          <div key={i} className={`whitespace-pre-wrap break-all ${getLineColor(line)}`}>
            {line.text}
          </div>
        ))}

        {/* Input line */}
        <div className="flex items-center gap-0">
          <span className="text-[var(--term-green)] whitespace-nowrap">
            {prompt.split(":")[0]}:
          </span>
          <span className="text-[var(--term-blue)] whitespace-nowrap">
            {prompt.split(":")[1]?.replace("$", "")}
          </span>
          <span className="text-[var(--term-text)]">$ </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-[var(--term-text)] caret-[var(--term-green)]"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </div>
      </div>
    </div>
  );
}
