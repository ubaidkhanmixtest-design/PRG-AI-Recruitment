// Hero photos for the redesigned homepage hero (PRG redesign, Header + Hero).
// Variant "cards" (default, approved): a modern city skyline layer, the
// sweeping gold ribbon, and FOUR professional worker photographs standing
// along the ribbon towards the globe. The photographs come from the slots
// in lib/heroImages.ts — PRG's own uploaded photographs. No AI-generated
// worker photographs are used. To replace a photo, swap its slot file in
// public/hero/ — no component code changes needed.
// Variant "full" (alternative preview): this component renders nothing —
// the complete city background image is the hero background instead (see
// PublicSite), and the four separate cards are not shown, so the hero
// still has exactly four unique faces and no face is repeated.
import { HERO_CITY, HERO_VARIANT, HERO_WORKERS } from "@/lib/heroImages";

export default function HeroPhotos() {
  if (HERO_VARIANT === "full") return null;
  // All four cards equal height, aligned on one baseline in the middle
  // of the hero, standing along the gold ribbon.
  const cardSize = [
    "mb-[64px] h-[135px] lg:mb-[92px] lg:h-[205px]",
    "mb-[64px] h-[135px] lg:mb-[92px] lg:h-[205px]",
    "mb-[64px] h-[135px] lg:mb-[92px] lg:h-[205px]",
    "mb-[64px] h-[135px] lg:mb-[92px] lg:h-[205px]",
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      {/* Subtle network / connection lines over the globe (right side) */}
      <svg className="absolute inset-y-0 right-0 h-full w-[62%] opacity-35" viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice">
        <path d="M60,120 Q300,40 560,180" fill="none" stroke="#8FB8FF" strokeWidth="1.2" />
        <path d="M40,300 Q280,220 580,320" fill="none" stroke="#8FB8FF" strokeWidth="1.2" />
        <path d="M120,420 Q320,340 560,420" fill="none" stroke="#F5B51B" strokeWidth="1.2" opacity="0.7" />
        <circle cx="60" cy="120" r="3" fill="#FFD34D" />
        <circle cx="560" cy="180" r="3" fill="#FFD34D" />
        <circle cx="40" cy="300" r="2.5" fill="#FFD34D" />
        <circle cx="580" cy="320" r="2.5" fill="#FFD34D" />
        <circle cx="300" cy="90" r="2" fill="#FFD34D" />
      </svg>

      {/* Modern city / industrial skyline layer along the hero bottom */}
      <img
        src={HERO_CITY.src}
        alt={HERO_CITY.alt}
        style={{ objectPosition: HERO_CITY.position }}
        className="absolute inset-x-0 bottom-0 h-[140px] w-full object-cover opacity-70 lg:h-[200px]"
        loading="lazy"
        decoding="async"
      />

      {/* Gold ribbon — desktop (steep rise towards the globe) */}
      <svg className="absolute inset-x-0 bottom-0 hidden h-[340px] w-full lg:block" viewBox="0 0 1440 340" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ribbonGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFE082" />
            <stop offset="0.45" stopColor="#F5B51B" />
            <stop offset="1" stopColor="#E8A90C" />
          </linearGradient>
        </defs>
        <path d="M-20,305 C 380,275 900,190 1460,95 L1460,135 C 900,230 380,315 -20,340 Z" fill="url(#ribbonGold)" />
        <path d="M-20,300 C 380,270 900,185 1460,90" fill="none" stroke="#FFF3C4" strokeWidth="5" opacity="0.75" />
      </svg>

      {/* Gold ribbon — mobile (flatter curve) */}
      <svg className="absolute inset-x-0 bottom-0 block h-[300px] w-full lg:hidden" viewBox="0 0 390 300" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ribbonGoldM" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFE082" />
            <stop offset="0.45" stopColor="#F5B51B" />
            <stop offset="1" stopColor="#E8A90C" />
          </linearGradient>
        </defs>
        <path d="M-10,270 C 120,255 260,235 400,215 L400,250 C 260,270 120,290 -10,300 Z" fill="url(#ribbonGoldM)" />
        <path d="M-10,265 C 120,250 260,230 400,210" fill="none" stroke="#FFF3C4" strokeWidth="4" opacity="0.75" />
      </svg>

      {/* Four professional worker photographs, aligned in the middle along the ribbon */}
      <div className="absolute bottom-0 left-[63%] z-10 flex w-[94%] max-w-[580px] -translate-x-1/2 items-end gap-1.5 sm:gap-2.5">
        {HERO_WORKERS.map((worker, i) => (
          <div key={worker.label} className={`flex-1 ${cardSize[i]}`} title={worker.label}>
            <img
              src={worker.src}
              alt={worker.alt}
              style={{ objectPosition: worker.position }}
              className="h-full w-full rounded-xl border-2 border-gold/70 object-cover shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
