// Small line drawings at the top of the homepage project cards: a conversation
// for Soulor, a record and its beats for VNportal. Decorative, so hidden from
// screen readers; the motion lives in globals.css and stops for reduced motion.

function Conversation() {
  return (
    <svg viewBox="0 0 320 120" className="h-full w-full">
      <path
        d="M66 22h104a12 12 0 0 1 12 12v18a12 12 0 0 1-12 12H84l-14 11V64h-4a12 12 0 0 1-12-12V34a12 12 0 0 1 12-12z"
        fill="#fff"
        stroke="#18181b"
        strokeWidth="1.5"
      />
      <path d="M72 38h84M72 49h56" stroke="#a1a1aa" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M196 56h56a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12h-2v11l-14-11h-40a12 12 0 0 1-12-12V68a12 12 0 0 1 12-12z"
        fill="#18181b"
      />
      {[210, 224, 238].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy="75"
          r="3.5"
          fill="#fff"
          className="home-typing"
          style={{ animationDelay: `${i * 180}ms` }}
        />
      ))}
    </svg>
  );
}

const BEATS = [14, 26, 40, 22, 48, 32, 18, 36, 24, 12];

function Vinyl() {
  return (
    <svg viewBox="0 0 320 120" className="h-full w-full">
      <g className="home-record">
        <circle cx="104" cy="60" r="46" fill="#18181b" />
        {[38, 31, 24].map((r) => (
          <circle key={r} cx="104" cy="60" r={r} fill="none" stroke="#52525b" />
        ))}
        {/* The light catching the grooves is what makes the turning visible. */}
        <path
          d="M104 60 83 21a44 44 0 0 1 21-5zM104 60l21 39a44 44 0 0 1-21 5z"
          fill="#fff"
          opacity=".16"
        />
        <circle cx="104" cy="60" r="15" fill="#e4e4e7" />
        <path d="M97 55h14" stroke="#71717a" strokeWidth="2" strokeLinecap="round" />
        <circle cx="104" cy="60" r="2.5" fill="#18181b" />
      </g>
      {BEATS.map((h, i) => (
        <rect
          key={i}
          x={176 + i * 10}
          y={60 - h / 2}
          width="4"
          height={h}
          rx="2"
          fill="#18181b"
          className="home-beat"
          style={{ animationDelay: `${(i * 370) % 1100}ms` }}
        />
      ))}
    </svg>
  );
}

const ART: Record<string, () => React.ReactNode> = {
  "soulor-ai": Conversation,
  vnportal: Vinyl,
};

export default function ProjectArt({ slug }: { slug: string }) {
  const Art = ART[slug];
  if (!Art) return null;
  return (
    <div aria-hidden className="h-32 border-b border-black/10 bg-white">
      <Art />
    </div>
  );
}
