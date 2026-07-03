import type { ReactNode } from "react";

interface Props {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A cozy bordered "window" panel with an optional title bar. */
export function PixelPanel({ title, children, className = "" }: Props) {
  return (
    <div className={["bg-cream text-ink border-4 border-ink shadow-pixel-lg", className].join(" ")}>
      {title != null && (
        <div className="font-pixel text-[0.7rem] bg-ink text-cream px-3 py-2 border-b-4 border-ink flex items-center gap-2">
          {title}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}
