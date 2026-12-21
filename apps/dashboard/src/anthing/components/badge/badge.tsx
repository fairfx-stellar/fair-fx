import type { ReactNode } from "react";
import "../theme/theme.css";
import "./badge.css";

export type BadgeProps = {
  /** `quiet` for a plain fact. The others only where the state asks for a look. */
  tone?: "quiet" | "accent" | "good" | "warning" | "bad";
  children: ReactNode;
};

/** The state a thing is in, in one or two words. */
export function Badge({ tone = "quiet", children }: BadgeProps) {
  return (
    <span className="anth-badge" data-tone={tone}>
      {children}
    </span>
  );
}
