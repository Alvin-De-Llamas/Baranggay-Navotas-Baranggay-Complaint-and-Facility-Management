// <DataTable heads={["Reference", "Status"]}> <tr>...</tr> </DataTable>
export default function DataTable({ heads, children }) {
  return (
    <div className="tw">
      <table>
        <thead><tr>{heads.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
