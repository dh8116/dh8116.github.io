// One solid near-black grey behind every page. The drifting blue and yellow
// glows that used to live here were removed so pages read as plain documents.
export default function BackgroundFX() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 bg-background"
    />
  );
}
