"use client";

import { use, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { chapters, getChapter } from "@/lib/chapters";
import { useGitEngine } from "@/hooks/use-git-engine";
import { useProgress } from "@/hooks/use-progress";
import Terminal from "@/components/terminal";
import ChurchVisualizer from "@/components/church-visualizer";
import MissionPanel from "@/components/mission-panel";
import ChapterCompleteModal from "@/components/chapter-complete-modal";

export default function ChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const chapterId = parseInt(id, 10);
  const chapter = getChapter(chapterId);

  if (!chapter) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--text-muted)]">
        <div className="text-center">
          <p className="text-2xl mb-2">Chapter not found</p>
          <Link href="/" className="text-[var(--accent)] hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return <ChapterContent chapter={chapter} chapterId={chapterId} />;
}

function ChapterContent({
  chapter,
  chapterId,
}: {
  chapter: NonNullable<ReturnType<typeof getChapter>>;
  chapterId: number;
}) {
  const router = useRouter();
  const { complete, incrementCommands } = useProgress();
  const {
    repoState,
    commandHistory,
    execute,
    isComplete,
    reset,
  } = useGitEngine(chapter);
  const [showModal, setShowModal] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const handleCommand = useCallback(
    (input: string) => {
      const result = execute(input);
      incrementCommands();

      // Check if just completed (need to check after execute updates state)
      if (!justCompleted) {
        const v = chapter.verify(result.newState, [...commandHistory, input.trim()]);
        if (v.passed) {
          setJustCompleted(true);
          complete(chapterId);
          setTimeout(() => setShowModal(true), 800);
        }
      }

      return result;
    },
    [execute, incrementCommands, chapter, commandHistory, chapterId, complete, justCompleted]
  );

  const handleNextChapter = () => {
    const nextId = chapterId + 1;
    if (nextId < chapters.length) {
      router.push(`/chapter/${nextId}`);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Nav bar */}
      <nav className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
        <Link
          href="/"
          className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
        >
          &larr; Home
        </Link>
        <span className="text-sm font-mono text-[var(--accent)]">
          The Church Plant
        </span>
        <div className="flex items-center gap-2">
          {chapterId > 0 && (
            <Link
              href={`/chapter/${chapterId - 1}`}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              &larr; Prev
            </Link>
          )}
          {chapterId < chapters.length - 1 && (
            <Link
              href={`/chapter/${chapterId + 1}`}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              Next &rarr;
            </Link>
          )}
        </div>
      </nav>

      {/* Three-panel layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] overflow-hidden">
        {/* Left: Mission Panel */}
        <div className="border-r border-[var(--border)] bg-[var(--surface)] overflow-hidden lg:block hidden">
          <MissionPanel
            chapter={chapter}
            isComplete={isComplete}
            commandHistory={commandHistory}
            onReset={reset}
            totalChapters={chapters.length}
          />
        </div>

        {/* Center: Terminal */}
        <div className="flex flex-col overflow-hidden p-2">
          <Terminal
            onCommand={handleCommand}
            initialLines={[
              {
                type: "system",
                text: `--- Chapter ${chapterId}: ${chapter.title} ---`,
              },
              { type: "system", text: chapter.objective },
              { type: "system", text: 'Type "help" for available commands.' },
              { type: "output", text: "" },
            ]}
            availableFiles={Object.keys(repoState.workingDirectory)}
            availableBranches={Object.keys(repoState.branches)}
          />
        </div>

        {/* Right: Church Visualizer */}
        <div className="border-l border-[var(--border)] bg-[var(--surface)] overflow-hidden lg:block hidden">
          <ChurchVisualizer state={repoState} />
        </div>
      </div>

      {/* Mobile: collapsible panels */}
      <div className="lg:hidden border-t border-[var(--border)] bg-[var(--surface)]">
        <MobileTogglePanels
          chapter={chapter}
          isComplete={isComplete}
          commandHistory={commandHistory}
          onReset={reset}
          repoState={repoState}
        />
      </div>

      {/* Completion modal */}
      {showModal && (
        <ChapterCompleteModal
          chapter={chapter}
          onNextChapter={handleNextChapter}
          isLastChapter={chapterId === chapters.length - 1}
        />
      )}
    </div>
  );
}

function MobileTogglePanels({
  chapter,
  isComplete,
  commandHistory,
  onReset,
  repoState,
}: {
  chapter: NonNullable<ReturnType<typeof getChapter>>;
  isComplete: boolean;
  commandHistory: string[];
  onReset: () => void;
  repoState: Parameters<typeof ChurchVisualizer>[0]["state"];
}) {
  const [activeTab, setActiveTab] = useState<"mission" | "church" | null>(
    null
  );

  return (
    <div>
      <div className="flex border-b border-[var(--border)]">
        <button
          onClick={() =>
            setActiveTab(activeTab === "mission" ? null : "mission")
          }
          className={`flex-1 text-xs py-2 cursor-pointer ${
            activeTab === "mission"
              ? "text-[var(--accent)]"
              : "text-[var(--text-muted)]"
          }`}
        >
          Mission
        </button>
        <button
          onClick={() =>
            setActiveTab(activeTab === "church" ? null : "church")
          }
          className={`flex-1 text-xs py-2 cursor-pointer ${
            activeTab === "church"
              ? "text-[var(--accent)]"
              : "text-[var(--text-muted)]"
          }`}
        >
          Church State
        </button>
      </div>
      {activeTab === "mission" && (
        <div className="max-h-64 overflow-y-auto">
          <MissionPanel
            chapter={chapter}
            isComplete={isComplete}
            commandHistory={commandHistory}
            onReset={onReset}
            totalChapters={chapters.length}
          />
        </div>
      )}
      {activeTab === "church" && (
        <div className="max-h-64 overflow-y-auto">
          <ChurchVisualizer state={repoState} />
        </div>
      )}
    </div>
  );
}
