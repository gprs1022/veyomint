import Image from "next/image";
import { resolveAcademyTools } from "@/modules/academy/academy-tools.data";

export function AcademyCourseTools({ toolIds }: { toolIds: readonly string[] }) {
  const tools = resolveAcademyTools(toolIds);
  if (tools.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {tools.map((tool) => (
        <li
          key={tool.id}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {tool.iconSrc ? (
              <Image src={tool.iconSrc} alt="" width={22} height={22} className="h-5 w-5 object-contain" />
            ) : (
              <span className="text-[9px] font-bold text-[var(--text-muted)]">{tool.name.slice(0, 2)}</span>
            )}
          </span>
          <span className="text-sm font-medium text-[var(--text-primary)]">{tool.name}</span>
        </li>
      ))}
    </ul>
  );
}