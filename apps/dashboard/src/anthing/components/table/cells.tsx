import type { ChangeEvent, MouseEvent, ReactNode } from "react";
import { Checkbox } from "../checkbox/checkbox";
import type { Sort } from "./order";

export type Column<Item> = {
  id: string;
  name: string;
  cell: (item: Item) => ReactNode;
  /** What to sort by. Names start at A, numbers with the largest. */
  sort?: (item: Item) => string | number;
  /** Numbers stand at the end, under each other. */
  end?: boolean;
  width?: string;
  /** Where it goes when the table is narrow: at the end of the first line, under the name, or away. */
  narrow?: "fact" | "detail" | "away";
};

type HeadCellProps<Item> = {
  column: Column<Item>;
  /** Its value tells whether the column sorts as numbers. */
  first?: Item;
  sort?: Sort;
  onSort: (sort: Sort) => void;
};

/** The name of a column. With something to sort by, it is a button that sorts, then turns the order. */
export function HeadCell<Item>({ column, first, sort, onSort }: HeadCellProps<Item>) {
  const on = sort?.by === column.id;
  const start = { by: column.id, down: typeof (first && column.sort?.(first)) === "number" };
  return (
    <th
      role="columnheader"
      scope="col"
      data-end={column.end}
      data-narrow={column.narrow}
      data-sorts={Boolean(column.sort)}
      aria-sort={on ? (sort.down ? "descending" : "ascending") : undefined}
      style={{ width: column.width }}
    >
      {column.sort ? (
        <button type="button" data-down={on ? sort.down : start.down} onClick={() => onSort(on ? { ...sort, down: !sort.down } : start)}>
          {column.name}
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M6 9.5v-7M3 5.5l3-3 3 3" />
          </svg>
        </button>
      ) : (
        column.name
      )}
    </th>
  );
}

type BodyRowProps<Item> = {
  item: Item;
  rowKey: string;
  columns: Column<Item>[];
  name: string;
  picture?: string;
  problem?: string;
  picked: boolean;
  locked: boolean;
  onPick?: (on: boolean, range: boolean) => void;
  onOpen?: () => void;
};

export function BodyRow<Item>({ item, rowKey, columns, name, picture, problem, picked, locked, onPick, onOpen }: BodyRowProps<Item>) {
  // With nothing to open, the whole row picks. With something to open, only its box does.
  const taps = Boolean(onPick && !onOpen && !locked);
  function tap(event: MouseEvent) {
    if (taps && !(event.target as Element).closest("label, a, button")) onPick?.(!picked, event.shiftKey);
  }

  return (
    <tr role="row" data-key={rowKey} data-picked={picked} data-taps={taps} onClick={tap}>
      {onPick && (
        <td role="cell" className="anth-table-pick">
          <Checkbox label={name} hideLabel disabled={locked} checked={picked} onChange={(on, event) => onPick(on, held(event))} />
        </td>
      )}
      {columns.map((column, index) => (
        <td key={column.id} role="cell" data-end={column.end} data-title={index === 0} data-narrow={column.narrow}>
          {index > 0 ? (
            column.cell(item)
          ) : (
            <span className="anth-table-title">
              {picture && <img src={picture} alt="" loading="lazy" />}
              <span>
                {onOpen ? (
                  <button type="button" onClick={onOpen}>
                    {column.cell(item)}
                  </button>
                ) : (
                  <span>{column.cell(item)}</span>
                )}
                {problem && <span className="anth-table-problem">{problem}</span>}
              </span>
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}

/** React types a change event without the key that was held, though a click on a box carries it. */
const held = (event: ChangeEvent) => (event.nativeEvent as unknown as { shiftKey?: boolean }).shiftKey === true;
