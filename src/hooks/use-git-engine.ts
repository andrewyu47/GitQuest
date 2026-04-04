"use client";

import { useState, useCallback } from "react";
import type { GitRepoState, CommandResult, ChapterDefinition, VerifyResult } from "@/lib/types";
import { executeGitCommand } from "@/lib/git-engine";
import { executeShellCommand } from "@/lib/shell-commands";

export function useGitEngine(chapter: ChapterDefinition) {
  const [repoState, setRepoState] = useState<GitRepoState>(
    () => structuredClone(chapter.initialState)
  );
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);

  const execute = useCallback(
    (input: string): CommandResult => {
      const trimmed = input.trim();
      if (!trimmed) {
        return { output: "", success: true, newState: repoState };
      }

      // Try shell commands first
      const shellResult = executeShellCommand(repoState, trimmed);
      if (shellResult) {
        setRepoState(shellResult.newState);
        setCommandHistory((prev) => [...prev, trimmed]);

        // Check verification after shell commands too (e.g., echo > file)
        if (!isComplete) {
          const v = chapter.verify(shellResult.newState, [...commandHistory, trimmed]);
          if (v.passed) {
            setIsComplete(true);
            setVerifyMessage(v.message);
          }
        }

        return shellResult;
      }

      // Git commands
      if (trimmed.startsWith("git")) {
        const result = executeGitCommand(repoState, trimmed);
        setRepoState(result.newState);
        setCommandHistory((prev) => [...prev, trimmed]);

        // Check chapter completion
        if (!isComplete) {
          const v = chapter.verify(result.newState, [...commandHistory, trimmed]);
          if (v.passed) {
            setIsComplete(true);
            setVerifyMessage(v.message);
          }
        }

        return result;
      }

      // Unknown command
      const parts = trimmed.split(/\s+/);
      return {
        output: `bash: ${parts[0]}: command not found`,
        success: false,
        newState: repoState,
      };
    },
    [repoState, commandHistory, chapter, isComplete]
  );

  const reset = useCallback(() => {
    setRepoState(structuredClone(chapter.initialState));
    setCommandHistory([]);
    setIsComplete(false);
    setVerifyMessage(null);
  }, [chapter]);

  const checkProgress = useCallback((): VerifyResult => {
    return chapter.verify(repoState, commandHistory);
  }, [chapter, repoState, commandHistory]);

  return {
    repoState,
    commandHistory,
    execute,
    isComplete,
    verifyMessage,
    reset,
    checkProgress,
  };
}
