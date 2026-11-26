import { aqiBgClass, getAqiCategory } from "@/lib/aqi";

export function AqiBadge({ aqi }: { aqi: number }) {
  const c = getAqiCategory(aqi);
  return (
    <div className="flex items-center gap-3">
      <span
        className={`${aqiBgClass[c.level]} inline-flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-extrabold text-foreground shadow-sm`}
        aria-hidden="true"
      >
        {aqi}
      </span>
      <div>
        <p className="text-sm text-muted-foreground">US AQI {aqi}</p>
        <p className="text-lg font-extrabold">{c.label}</p>
      </div>
    </div>
  );
}
