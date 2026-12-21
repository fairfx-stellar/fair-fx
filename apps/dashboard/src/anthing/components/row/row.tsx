import type { MouseEventHandler, ReactNode } from "react";
import "../theme/theme.css";
import "./row.css";

export type RowProps = {
  title: string;
  detail?: string;
  /** One short fact at the end of the first line: a time, a price, a count. */
  meta?: string;
  picture?: string;
  icon?: ReactNode;
  /** The kind of thing, 1 to 5, or the state it is in: the icon stands on its colour. For lists that have no pictures. */
  tone?: 1 | 2 | 3 | 4 | 5 | "good" | "warning" | "bad";
  /** In the place of `tone`: the colour people know it by, such as of a brand. Dark enough for a white icon. */
  color?: string;
  /** The item that is open beside the list. */
  selected?: boolean;
  /** Where the item lives. Give every item that has an address one, so it opens in a new tab too. */
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
};

/** One item of a list, or one section of a sidebar. The whole row opens it. */
export function Row({ title, detail, meta, picture, icon, tone, color, selected, href, onClick }: RowProps) {
  const Target = href ? "a" : "button";
  const fill = color ?? (tone && `var(--anth-data-${tone})`);
  return (
    <li className="anth-row">
      <Target
        {...(href ? { href } : { type: "button" })}
        aria-current={selected ? "true" : undefined}
        data-plain={!detail && !picture}
        onClick={onClick}
      >
        {picture && <img src={picture} alt="" loading="lazy" />}
        {icon && fill ? (
          <span className="anth-row-icon" data-state={!color && typeof tone === "string"} style={{ background: fill }}>
            {icon}
          </span>
        ) : (
          icon
        )}
        <span className="anth-row-text">
          <span className="anth-row-top">
            <span className="anth-row-title">{title}</span>
            {meta && <span className="anth-row-meta">{meta}</span>}
          </span>
          {detail && <span className="anth-row-detail">{detail}</span>}
        </span>
      </Target>
    </li>
  );
}

export function Rows({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul className="anth-rows" aria-label={label}>
      {children}
    </ul>
  );
}
