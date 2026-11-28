import type { FilterFn } from "@tanstack/react-table";

/** Filter fn for faceted filters: the cell value must be one of the selected options. */
export const inArrayFilter: FilterFn<unknown> = (row, columnId, value: string[]) =>
  value.includes(String(row.getValue(columnId)));
