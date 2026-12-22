export interface Swap {
  layer: string;
  before: string;
  after: string;
}

/** What each layer of a system was, and what replaced it. */
export function BeforeAfter({ rows }: { rows: Swap[] }) {
  return (
    <table className="-mx-1.5 w-[calc(100%+12px)] table-fixed border-separate border-spacing-1.5 text-left">
      <caption className="sr-only">The system before and after the move</caption>
      <colgroup>
        <col className="w-[29%]" />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <td />
          <th scope="col">Before</th>
          <th scope="col">After</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.layer}>
            <th scope="row" className="text-sm font-normal text-soft">
              {row.layer}
            </th>
            <td className="rounded-chip bg-slate px-3.5 py-3">{row.before}</td>
            <td className="rounded-chip bg-lime px-3.5 py-3 font-bold">{row.after}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
