import logo from "@/assets/breezo_logo.png";

/** Landing hero: headline and button on the left, Breezo logo on the right. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="grid items-center gap-8 py-8 md:grid-cols-2">
      <div>
        <h1 id="hero-title" className="text-4xl font-extrabold leading-tight md:text-5xl">
          Plan your family's day around the air.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Check live air quality, then get simple steps to cut emissions and keep your home's air
          clean.
        </p>
        <a href="#planner" className="btn-primary mt-6">
          Start planning
        </a>
      </div>
      <img src={logo} alt="Breezo logo — Every Breath Counts" className="mx-auto w-full max-w-sm" />
    </section>
  );
}
