type SortValue = string | number | null;

/** Text by its words, with the numbers inside it read as numbers: "Cycle 2" comes before "Cycle 10". */
const WORDS = new Intl.Collator("en", { numeric: true });

const isEmpty = (value: SortValue) => value === null || value === "";

/** A new list in the order of a column. Rows with no value stay at the end both ways, and equal ones keep their order. */
export function sortByValue<Row>(rows: readonly Row[], valueOf: (row: Row) => SortValue, direction: "asc" | "desc"): Row[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = valueOf(a);
    const right = valueOf(b);
    if (isEmpty(left) || isEmpty(right)) return Number(isEmpty(left)) - Number(isEmpty(right));
    const order = typeof left === "number" && typeof right === "number" ? left - right : WORDS.compare(String(left), String(right));
    return order * sign;
  });
}
