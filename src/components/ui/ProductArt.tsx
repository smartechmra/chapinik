import type { PortfolioArt } from "@/data/company";

/** تصویرسازی برداری سبک محصولات برای کارت‌ها و نمونه‌کارها */
export function ProductArt({ art, colors, className = "h-full w-full" }: { art: PortfolioArt; colors: [string, string]; className?: string }) {
  const [a, b] = colors;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      {art === "tshirt" && (
        <g>
          <path d="M66 22 L46 30 L14 58 L32 86 L50 74 L50 186 L150 186 L150 74 L168 86 L186 58 L154 30 L134 22 Q125 40 100 40 Q75 40 66 22 Z" fill={a} />
          <path d="M66 22 Q75 40 100 40 Q125 40 134 22 Q126 34 100 35 Q74 34 66 22 Z" fill="#000" opacity=".25" />
          <circle cx="100" cy="95" r="26" fill={b} />
          <path d="M86 95 L100 81 L114 95 L100 109 Z" fill={a} />
          <text x="100" y="146" textAnchor="middle" fontSize="15" fontWeight="900" fill={b} fontFamily="Arial">PBI</text>
        </g>
      )}
      {art === "cap" && (
        <g>
          <path d="M38 128 Q38 46 100 44 Q162 46 162 128 Z" fill={a} />
          <path d="M26 128 Q100 152 174 128 Q170 152 100 160 Q30 152 26 128 Z" fill={a} style={{ filter: "brightness(.8)" }} />
          <path d="M100 44 V128 M100 44 Q80 70 76 128 M100 44 Q120 70 124 128" stroke="#000" strokeOpacity=".18" fill="none" />
          <rect x="74" y="78" width="52" height="26" rx="6" fill={b} />
          <text x="100" y="96" textAnchor="middle" fontSize="12" fontWeight="900" fill={a} fontFamily="Tahoma">افشار</text>
        </g>
      )}
      {art === "flag" && (
        <g>
          <line x1="70" y1="12" x2="70" y2="190" stroke="#66738f" strokeWidth="4" strokeLinecap="round" />
          <path d="M72 16 Q140 10 152 52 Q160 110 140 168 Q108 176 72 178 Z" fill={a} />
          <path d="M72 80 Q120 60 156 90 L154 120 Q116 96 72 118 Z" fill={b} />
          <circle cx="112" cy="50" r="12" fill={b} />
        </g>
      )}
      {art === "tie" && (
        <g>
          <path d="M84 20 L116 20 L110 40 L90 40 Z" fill={a} style={{ filter: "brightness(.85)" }} />
          <path d="M90 40 L110 40 L128 150 L100 186 L72 150 Z" fill={a} />
          {[60, 88, 116, 144].map((y) => (
            <g key={y}>
              <circle cx="92" cy={y} r="4" fill={b} />
              <circle cx="108" cy={y + 14} r="4" fill={b} />
            </g>
          ))}
        </g>
      )}
      {art === "mug" && (
        <g>
          <path d="M140 70 Q176 70 176 104 Q176 138 140 138" fill="none" stroke={b} strokeWidth="14" />
          <rect x="40" y="50" width="104" height="124" rx="10" fill={a} stroke="#d5d9e2" />
          <ellipse cx="92" cy="51" rx="52" ry="8" fill={b} />
          <path d="M92 90 c-12 -14 -32 -2 -20 16 l20 18 l20 -18 c12 -18 -8 -30 -20 -16z" fill={b} />
        </g>
      )}
      {art === "lanyard" && (
        <g>
          <path d="M60 10 C60 100 88 140 100 150 C112 140 140 100 140 10" fill="none" stroke={a} strokeWidth="16" />
          <path d="M60 10 C60 100 88 140 100 150 C112 140 140 100 140 10" fill="none" stroke={b} strokeWidth="2" strokeDasharray="6 8" />
          <rect x="94" y="146" width="12" height="12" rx="2" fill="#8591aa" />
          <rect x="70" y="158" width="60" height="38" rx="6" fill="#fff" stroke="#d5d9e2" />
          <rect x="78" y="166" width="16" height="20" rx="3" fill={a} />
          <rect x="100" y="168" width="22" height="4" rx="2" fill="#b0b8c9" />
          <rect x="100" y="177" width="16" height="4" rx="2" fill="#d5d9e2" />
        </g>
      )}
    </svg>
  );
}
