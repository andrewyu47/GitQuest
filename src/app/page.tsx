"use client";

import Link from "next/link";
import { chapters } from "@/lib/chapters";
import { useProgress } from "@/hooks/use-progress";

export default function Home() {
  const { progress, isUnlocked, reset, mounted } = useProgress();

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="text-center py-16 px-4">
        <div className="text-5xl mb-4">&#9962;</div>
        <h1 className="text-4xl md:text-5xl font-bold text-[var(--accent)] mb-2 font-mono">
          The Church Plant
        </h1>
        <p className="text-lg text-[var(--text-secondary)] max-w-xl mx-auto">
          Learn git by planting and growing a church. Type real commands.
          See what happens. Level up.
        </p>
        <div className="flex items-center justify-center gap-4 mt-6">
          {mounted && progress.completedLevels.length > 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              {progress.completedLevels.length}/{chapters.length} chapters
              complete &middot; {progress.totalCommandsRun} commands run
            </p>
          )}
        </div>
      </div>

      {/* Chapter grid */}
      <div className="flex-1 max-w-4xl mx-auto px-4 pb-16 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.map((chapter) => {
            const unlocked = !mounted || isUnlocked(chapter.id);
            const completed =
              mounted && progress.completedLevels.includes(chapter.id);

            return (
              <ChapterCard
                key={chapter.id}
                id={chapter.id}
                title={chapter.title}
                subtitle={chapter.subtitle}
                unlocked={unlocked}
                completed={completed}
              />
            );
          })}
        </div>

        {/* Reference link & reset */}
        <div className="flex items-center justify-between mt-8">
          <Link
            href="/reference"
            className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
          >
            Command Reference &rarr;
          </Link>
          {mounted && progress.completedLevels.length > 0 && (
            <button
              onClick={() => {
                if (confirm("Reset all progress? This cannot be undone.")) {
                  reset();
                }
              }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--term-red)] transition-colors cursor-pointer"
            >
              Reset Progress
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-[var(--text-muted)] border-t border-[var(--border)]">
        Built for Andrew &middot; The Church Plant &middot; A git learning quest
      </footer>
    </main>
  );
}

function ChapterCard({
  id,
  title,
  subtitle,
  unlocked,
  completed,
}: {
  id: number;
  title: string;
  subtitle: string;
  unlocked: boolean;
  completed: boolean;
}) {
  const content = (
    <div
      className={`relative rounded-xl border p-4 transition-all h-full ${
        completed
          ? "border-[var(--term-green)]/40 bg-[color-mix(in_srgb,var(--term-green)_5%,var(--surface))]"
          : unlocked
            ? "border-[var(--accent)]/40 bg-[var(--surface)] hover:border-[var(--accent)] hover:shadow-lg hover:shadow-[var(--accent)]/5 cursor-pointer"
            : "border-[var(--border)] bg-[var(--surface)] opacity-50"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs text-[var(--text-muted)] font-mono">
          {String(id).padStart(2, "0")}
        </span>
        <span className="text-sm">
          {completed ? "\u2713" : unlocked ? "\u2192" : "\uD83D\uDD12"}
        </span>
      </div>
      <h3
        className={`font-bold text-sm mb-1 ${
          completed
            ? "text-[var(--term-green)]"
            : unlocked
              ? "text-[var(--text)]"
              : "text-[var(--text-muted)]"
        }`}
      >
        {title}
      </h3>
      <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>
    </div>
  );

  if (unlocked) {
    return (
      <Link href={`/chapter/${id}`} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
