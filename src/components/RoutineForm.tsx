import { useState, type FormEvent } from "react";
import { validateProfile } from "@/lib/validateProfile";
import type { CommuteMode, CookingFuel, FamilyProfile } from "@/types";

type FlagKey =
  "hasChildren" | "hasElderly" | "hasAsthma" | "purifier" | "windows" | "plants" | "exhaustFan";
type Flags = Record<FlagKey, boolean>;
type Option<T extends string> = readonly [value: T, label: string];

const FAMILY_FLAGS: ReadonlyArray<Option<FlagKey>> = [
  ["hasChildren", "Children"],
  ["hasElderly", "Elderly"],
  ["hasAsthma", "Someone with asthma"],
];
const HOME_FLAGS: ReadonlyArray<Option<FlagKey>> = [
  ["purifier", "Air purifier"],
  ["windows", "Windows that open"],
  ["plants", "Indoor plants"],
  ["exhaustFan", "Exhaust fan"],
];
const COMMUTE_OPTIONS: ReadonlyArray<Option<CommuteMode>> = [
  ["walk", "Walk"],
  ["cycle", "Cycle"],
  ["bike", "Bike / scooter"],
  ["car", "Car"],
  ["public", "Public transport"],
];
const FUEL_OPTIONS: ReadonlyArray<Option<CookingFuel>> = [
  ["lpg", "LPG"],
  ["electric", "Electric / induction"],
  ["biomass", "Biomass / wood"],
  ["png", "PNG"],
];
const DEFAULT_FLAGS: Flags = {
  hasChildren: false,
  hasElderly: false,
  hasAsthma: false,
  purifier: false,
  windows: true,
  plants: false,
  exhaustFan: false,
};

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  min: number;
  max: number;
  error?: string | undefined;
  onChange: (value: string) => void;
}

function NumberField({ id, label, value, min, max, error, onChange }: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        className="field mt-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<Option<T>>;
  onChange: (value: T) => void;
}

function SelectField<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <select
        id={id}
        className="field mt-1"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

interface FlagGroupProps {
  legend: string;
  options: ReadonlyArray<Option<FlagKey>>;
  flags: Flags;
  onToggle: (key: FlagKey) => void;
}

function FlagGroup({ legend, options, flags, onToggle }: FlagGroupProps) {
  return (
    <fieldset className="sm:col-span-2">
      <legend className="font-bold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-4">
        {options.map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-5 w-5 accent-secondary"
              checked={flags[key]}
              onChange={() => onToggle(key)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Form where the family describes its routine; calls onSubmit with a validated profile. */
export function RoutineForm({ onSubmit }: { onSubmit: (p: FamilyProfile) => void }) {
  const [familySize, setFamilySize] = useState("4");
  const [distanceKm, setDistanceKm] = useState("10");
  const [description, setDescription] = useState("");
  const [commute, setCommute] = useState<CommuteMode>("car");
  const [fuel, setFuel] = useState<CookingFuel>("lpg");
  const [flags, setFlags] = useState<Flags>(DEFAULT_FLAGS);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggle = (key: FlagKey) => setFlags((f) => ({ ...f, [key]: !f[key] }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const found = validateProfile({ familySize, distanceKm, description });
    setErrors(found);
    if (Object.keys(found).length) return;
    onSubmit({
      familySize: Number(familySize),
      distanceKm: Number(distanceKm),
      description: description.trim(),
      commute,
      fuel,
      ...flags,
    });
  }

  return (
    <section id="planner" aria-labelledby="planner-title" className="card-warm scroll-mt-6">
      <h2 id="planner-title" className="text-2xl font-extrabold">
        Family routine planner
      </h2>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
        <NumberField
          id="size"
          label="Family size"
          value={familySize}
          min={1}
          max={20}
          error={errors["familySize"]}
          onChange={setFamilySize}
        />
        <NumberField
          id="dist"
          label="Daily travel distance (km)"
          value={distanceKm}
          min={0}
          max={300}
          error={errors["distanceKm"]}
          onChange={setDistanceKm}
        />
        <FlagGroup
          legend="Family includes"
          options={FAMILY_FLAGS}
          flags={flags}
          onToggle={toggle}
        />
        <SelectField
          id="commute"
          label="Commute mode"
          value={commute}
          options={COMMUTE_OPTIONS}
          onChange={setCommute}
        />
        <SelectField
          id="fuel"
          label="Cooking fuel"
          value={fuel}
          options={FUEL_OPTIONS}
          onChange={setFuel}
        />
        <FlagGroup legend="Home has" options={HOME_FLAGS} flags={flags} onToggle={toggle} />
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
            aria-invalid={!!errors["description"]}
            aria-describedby={errors["description"] ? "desc-err" : undefined}
          />
          {errors["description"] && (
            <p id="desc-err" className="mt-1 text-sm font-semibold text-destructive">
              {errors["description"]}
            </p>
          )}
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
