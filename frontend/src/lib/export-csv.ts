export function exportCSV(name: string, rows: string[][]) {
  const blob = new Blob(
    ["\ufeff" + rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(";")).join("\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
