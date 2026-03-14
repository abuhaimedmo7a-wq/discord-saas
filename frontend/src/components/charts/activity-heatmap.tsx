export function ActivityHeatmap({
  items
}: {
  items: Array<{ date: string; values: number[] }>;
}) {
  const maxValue = Math.max(...items.flatMap((item) => item.values), 1);

  return (
    <div className="space-y-2 overflow-x-auto">
      {items.map((row) => (
        <div key={row.date} className="grid grid-cols-[90px,1fr] items-center gap-3">
          <div className="text-xs text-slate-400">{row.date}</div>
          <div className="grid grid-cols-12 gap-1 md:grid-cols-24">
            {row.values.map((value, index) => {
              const intensity = value / maxValue;

              return (
                <div
                  key={`${row.date}-${index}`}
                  title={`${index}:00 - ${value}`}
                  className="h-7 rounded-lg"
                  style={{
                    background: `rgba(29, 211, 176, ${0.08 + intensity * 0.92})`
                  }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

