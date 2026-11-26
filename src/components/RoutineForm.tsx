import { useState, type FormEvent } from "react";
import { validateProfile } from "@/lib/validateProfile";
import type { CommuteMode, CookingFuel, FamilyProfile } from "@/types";

const checks = [
  ["hasChildren", "Children"],
  ["hasElderly", "Elderly"],
  ["hasAsthma", "Someone with asthma"],
] as const;
const home = [
  ["purifier", "Air purifier"],
  ["windows", "Windows that open"],
  ["plants", "Indoor plants"],
  ["exhaustFan", "Exhaust fan"],
] as const;

export function RoutineForm({ onSubmit }: { onSubmit: (p: FamilyProfile) => void }) {
  const [familySize, setFamilySize] = useState("4");
  const [distanceKm, setDistanceKm] = useState("10");
  const [description, setDescription] = useState("");
  const [commute, setCommute] = useState<CommuteMode>("car");
  const [fuel, setFuel] = useState<CookingFuel>("lpg");
  const [flags, setFlags] = useState<Record<string, boolean>>({ windows: true });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggle = (k: string) => setFlags((f) => ({ ...f, [k]: !f[k] }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs = validateProfile({ familySize, distanceKm, description });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({
      familySize: Number(familySize),
      distanceKm: Number(distanceKm),
      description: description.trim(),
      commute,
      fuel,
      hasChildren: !!flags["hasChildren"],
      hasElderly: !!flags["hasElderly"],
      hasAsthma: !!flags["hasAsthma"],
      purifier: !!flags["purifier"],
      windows: !!flags["windows"],
      plants: !!flags["plants"],
      exhaustFan: !!flags["exhaustFan"],
    });
  }

  const err = (k: string) =>
    errors[k] && (
      <p id={`${k}-err`} className="mt-1 text-sm font-semibold text-destructive">
        {errors[k]}
      </p>
    );

  return (
    <section id="planner" aria-labelledby="planner-title" className="card-warm scroll-mt-6">
      <h2 id="planner-title" className="text-2xl font-extrabold">
        Family routine planner
      </h2>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="size" className="font-bold">
            Family size
          </label>
          <input
            id="size"
            type="number"
            min={1}
            max={20}
            className="field mt-1"
            value={familySize}
            onChange={(e) => setFamilySize(e.target.value)}
            aria-invalid={!!errors["familySize"]}
            aria-describedby={errors["familySize"] ? "familySize-err" : undefined}
          />
          {err("familySize")}
        </div>
        <div>
          <label htmlFor="dist" className="font-bold">
            Daily travel distance (km)
          </label>
          <input
            id="dist"
            type="number"
            min={0}
            max={300}
            className="field mt-1"
            value={distanceKm}
            onChange={(e) => setDistanceKm(e.target.value)}
            aria-invalid={!!errors["distanceKm"]}
            aria-describedby={errors["distanceKm"] ? "distanceKm-err" : undefined}
          />
          {err("distanceKm")}
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="font-bold">Family includes</legend>
          <div className="mt-2 flex flex-wrap gap-4">
            {checks.map(([k, l]) => (
              <label key={k} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-secondary"
                  checked={!!flags[k]}
                  onChange={() => toggle(k)}
                />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="commute" className="font-bold">
            Commute mode
          </label>
          <select
            id="commute"
            className="field mt-1"
            value={commute}
            onChange={(e) => setCommute(e.target.value as CommuteMode)}
          >
            <option value="walk">Walk</option>
            <option value="cycle">Cycle</option>
            <option value="bike">Bike / scooter</option>
            <option value="car">Car</option>
            <option value="public">Public transport</option>
          </select>
        </div>
        <div>
          <label htmlFor="fuel" className="font-bold">
            Cooking fuel
          </label>
          <select
            id="fuel"
            className="field mt-1"
            value={fuel}
            onChange={(e) => setFuel(e.target.value as CookingFuel)}
          >
            <option value="lpg">LPG</option>
            <option value="electric">Electric / induction</option>
            <option value="biomass">Biomass / wood</option>
            <option value="png">PNG</option>
          </select>
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="font-bold">Home has</legend>
          <div className="mt-2 flex flex-wrap gap-4">
            {home.map(([k, l]) => (
              <label key={k} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-secondary"
                  checked={!!flags[k]}
                  onChange={() => toggle(k)}
                />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <label htmlFor="desc" className="font-bold">
            Describe your day
          </label>
          <textarea
            id="desc"
            rows={3}
            maxLength={500}
            className="field mt-1"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="School run at 8, dad cycles to work, we cook on LPG..."
          />
          {err("description")}
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary w-full sm:w-auto">
            Get my Breezo plan
          </button>
        </div>
      </form>
    </section>
  );
}
