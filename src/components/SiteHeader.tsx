import icon from "@/assets/breezo_icon.png";

/** Site header with the Breezo icon, wordmark and tagline. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-5">
      <img src={icon} alt="" className="h-12 w-12" />
      <div>
        <p className="text-2xl font-extrabold leading-none">Breezo</p>
        <p className="text-sm text-muted-foreground">Every Breath Counts</p>
      </div>
    </header>
  );
}
