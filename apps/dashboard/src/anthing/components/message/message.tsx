import type { ReactNode } from "react";
import "../theme/theme.css";
import "./message.css";

export type MessageProps = {
  /** `empty`: nothing here yet. `error`: it could not be loaded, read aloud at once. */
  kind: "empty" | "error";
  icon?: ReactNode;
  title: string;
  /** What to do next, in one or two sentences. */
  text: string;
  action?: ReactNode;
};

/** Stands where the content would be, when there is none to show. */
export function Message({ kind, icon, title, text, action }: MessageProps) {
  return (
    <div className="anth-message" role={kind === "error" ? "alert" : undefined}>
      {icon && <span className="anth-message-icon">{icon}</span>}
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}
