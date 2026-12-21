'use client';

import type { ReactNode } from 'react';
import { Table } from '../anthing/components/table/table';

/** A column after the first, which names the row. */
export interface FactColumn {
  readonly id: string;
  readonly name: string;
  /** Where it goes on a phone: at the end of the first line, or under the name. */
  readonly narrow: 'fact' | 'detail';
  /** What a cell says of its column on a phone, where the table has no head. */
  readonly lead: string;
}

/** One row: its name and one cell per column, already drawn. */
export interface FactRow {
  readonly id: string;
  readonly name: string;
  readonly cells: readonly ReactNode[];
}

/**
 * Rows compared by the same few facts, in the design catalog's table, without picking. The cells come
 * drawn from the server: only the table's own behaviour runs in the browser. Where the table is too narrow
 * for its head, each cell says its column's name.
 */
export function FactsTable({ label, nameColumn, columns, rows }: { label: string; nameColumn: string; columns: readonly FactColumn[]; rows: readonly FactRow[] }) {
  return (
    <Table
      label={label}
      items={[...rows]}
      id={(row) => row.id}
      name={(row) => row.name}
      columns={[
        { id: 'name', name: nameColumn, cell: (row) => row.name },
        ...columns.map((column, at) => ({
          id: column.id,
          name: column.name,
          narrow: column.narrow,
          cell: (row: FactRow) => (
            <>
              <span className="narrow-lead">{column.lead}</span>
              {row.cells[at]}
            </>
          ),
        })),
      ]}
    />
  );
}
