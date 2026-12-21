import type { ReactNode } from "react";
import "../theme/theme.css";
import "./group.css";

export type GroupProps = {
  title?: string;
  /** One line under the title: why these are here, or what they add up to. */
  note?: string;
  /** One quiet action for the whole group, such as a link to all of them. */
  action?: ReactNode;
  /** Room around what is not a row: a figure, a chart, a text. Rows bring their own. */
  padded?: boolean;
  children: ReactNode;
};

/** What belongs together, on one card. The page under it is `--anth-ground`. */
export function Group({ title, note, action, padded, children }: GroupProps) {
  return (
    <section className="anth-group" aria-label={title}>
      {(title || action) && (
        <header>
          <div>
            {title && <h3>{title}</h3>}
            {note && <p>{note}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="anth-group-card" data-padded={padded}>
        {children}
      </div>
    </section>
  );
}
