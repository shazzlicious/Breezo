import badge from "@/assets/breezo_badge.png";

/** Footer with the badge, tagline and the not-medical-advice note. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-8 text-center">
        <img src={badge} alt="Breezo badge" className="h-20 w-20" />
        <p className="font-extrabold">Breezo - Every Breath Counts</p>
        <p className="text-sm text-muted-foreground">
          Advice is general guidance only, not medical advice.
        </p>
      </div>
    </footer>
  );
}
