export interface ProfileInput { familySize: string; distanceKm: string; description: string }

export function validateProfile(v: ProfileInput): Record<string, string> {
  const e: Record<string, string> = {};
  const size = Number(v.familySize);
  if (!v.familySize || !Number.isInteger(size) || size < 1 || size > 20) e["familySize"] = "Enter a family size between 1 and 20.";
  const d = Number(v.distanceKm);
  if (v.distanceKm === "" || Number.isNaN(d) || d < 0 || d > 300) e["distanceKm"] = "Enter a daily distance between 0 and 300 km.";
  if (v.description.length > 500) e["description"] = "Please keep this under 500 characters.";
  return e;
}
