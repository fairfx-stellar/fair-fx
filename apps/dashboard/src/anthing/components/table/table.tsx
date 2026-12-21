import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Checkbox } from "../checkbox/checkbox";
import "../theme/theme.css";
import { BodyRow, HeadCell, type Column } from "./cells";
import { compare, span, useTravel, type Sort } from "./order";
import "./table.css";

export type { Column };

export type TableProps<Item> = {
  label: string;
  /** The first one names the item and stays readable at every width. */
  columns: Column<Item>[];
  items: Item[];
  id: (item: Item) => string;
  /** The name read aloud for the box of an item. */
  name: (item: Item) => string;
  picture?: (item: Item) => string;
  /** What went wrong with one item, under its name. */
  problem?: (item: Item) => string | undefined;
  sort?: Sort;
  picked?: string[];
  onPick?: (picked: string[]) => void;
  onOpen?: (item: Item) => void;
  /** Acts on what is picked. Shown in a bar at the foot while something is. */
  actions?: ReactNode;
  /** Says what is picked, such as "3 files, 8.2 GB". */
  pickedLabel?: (count: number) => string;
  clearLabel?: string;
  allLabel?: string;
  /** Takes the bar while work runs, such as a Progress. Nothing can be picked until it goes. */
  status?: ReactNode;
};

/** Many items compared by the same few facts: sort them, pick some, act on them at once. */
export function Table<Item>(props: TableProps<Item>) {
  const { label, columns, items, id, name, picture, problem, picked = [], onPick, onOpen, actions, status } = props;
  const { pickedLabel = (count) => `${count} selected`, clearLabel = "Clear", allLabel = "Select all" } = props;
  const [sort, setSort] = useState(props.sort);
  const body = useRef<HTMLTableSectionElement>(null);
  const last = useRef<string>(undefined);

  const by = columns.find((column) => column.id === sort?.by)?.sort;
  const shown = by ? [...items].sort((a, b) => compare(by(a), by(b), sort?.down)) : items;
  const order = shown.map(id);
  useTravel(body, order);

  const chosen = order.filter((key) => picked.includes(key));
  const locked = Boolean(status);
  const barOpen = locked || chosen.length > 0;

  function pick(key: string, on: boolean, range: boolean) {
    const keys = range && last.current ? span(order, last.current, key) : [key];
    last.current = key;
    onPick?.(order.filter((other) => (keys.includes(other) ? on : picked.includes(other))));
  }

  return (
    <div className="anth-table" data-picks={Boolean(onPick)} data-picture={Boolean(picture)}>
      <table role="table" aria-label={label} aria-busy={locked}>
        <thead role="rowgroup">
          <tr role="row">
            {onPick && (
              <th role="columnheader" className="anth-table-pick">
                <Checkbox
                  label={allLabel}
                  hideLabel
                  disabled={locked || items.length === 0}
                  checked={chosen.length === 0 ? false : chosen.length === items.length || "mixed"}
                  onChange={(on) => onPick(on ? order : [])}
                />
              </th>
            )}
            {columns.map((column) => (
              <HeadCell key={column.id} column={column} first={items[0]} sort={sort} onSort={setSort} />
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" ref={body}>
          {shown.map((item, at) => (
            <BodyRow
              key={order[at]}
              item={item}
              rowKey={order[at]}
              columns={columns}
              name={name(item)}
              picture={picture?.(item)}
              problem={problem?.(item)}
              picked={picked.includes(order[at])}
              locked={locked}
              onPick={onPick && ((on, range) => pick(order[at], on, range))}
              onOpen={onOpen && (() => onOpen(item))}
            />
          ))}
        </tbody>
      </table>
      {onPick && (
        <div className="anth-table-bar" data-open={barOpen} inert={!barOpen}>
          <div>
            {status ?? (
              <>
                <span className="anth-table-count" role="status">
                  {chosen.length > 0 && pickedLabel(chosen.length)}
                </span>
                <button type="button" onClick={() => onPick([])}>
                  {clearLabel}
                </button>
                <span className="anth-table-actions">{actions}</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
