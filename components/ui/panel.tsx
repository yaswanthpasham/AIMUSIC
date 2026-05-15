import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Panel({ children, className, ...props }: PanelProps) {
  return (
    <div className={cn("hologram-panel", className)} {...props}>
      <div className="panel-content">{children}</div>
    </div>
  );
}
