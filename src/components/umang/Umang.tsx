export type Pose =
  | "halo" | "baca" | "ukur" | "cemas" | "pangkas" | "cari" | "rayakan" | "tidur" | "bingung" | "aman" | "ngintip";

/** Umang, the hermit crab. Decorative unless `alt` is given. */
export function Umang({ pose, size = 120, alt = "", className = "" }: { pose: Pose; size?: number; alt?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/umang/${pose}.png`}
      width={size}
      height={Math.round(size * 0.92)}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`select-none object-contain ${className}`}
      draggable={false}
    />
  );
}

/** Small Umang in a circle, for the bottom-bar hint. */
export function UmangAvatar({ pose = "ngintip", size = 40 }: { pose?: Pose; size?: number }) {
  return (
    <span className="inline-grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-tinta bg-laut"
      style={{ width: size, height: size }}>
      <Umang pose={pose} size={size * 0.9} className="translate-y-[3px]" />
    </span>
  );
}
