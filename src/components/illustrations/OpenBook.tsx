/** An open mushaf on a stand, drawn for the "Last read" card (white and peach on the violet gradient). */
export function OpenBook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 130" className={className} aria-hidden="true" fill="none">
      {/* stand */}
      <path d="M58 118 L100 84 L142 118" stroke="#F9B091" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 118 L100 96 L130 118" stroke="#FBD2BF" strokeWidth="4" strokeLinecap="round" />
      {/* covers */}
      <path d="M100 44 C78 30 46 28 18 36 L22 98 C50 90 80 92 100 104 Z" fill="#5E2BB0" />
      <path d="M100 44 C122 30 154 28 182 36 L178 98 C150 90 120 92 100 104 Z" fill="#5E2BB0" />
      {/* pages */}
      <path d="M100 46 C80 34 52 32 28 38 L31 92 C56 86 82 88 100 98 Z" fill="#fff" />
      <path d="M100 46 C120 34 148 32 172 38 L169 92 C144 86 118 88 100 98 Z" fill="#F7F0FF" />
      {/* lines of text */}
      <g stroke="#C9A8F5" strokeWidth="2.2" strokeLinecap="round">
        <path d="M40 50 C58 46 76 48 90 54" /><path d="M41 60 C59 56 77 58 90 64" /><path d="M42 70 C60 66 78 68 90 74" /><path d="M43 80 C61 76 79 78 90 84" />
        <path d="M160 50 C142 46 124 48 110 54" /><path d="M159 60 C141 56 123 58 110 64" /><path d="M158 70 C140 66 122 68 110 74" /><path d="M157 80 C139 76 121 78 110 84" />
      </g>
      <path d="M100 46 V98" stroke="#D9C2FA" strokeWidth="2" />
      {/* sparkles */}
      <g fill="#fff">
        <path d="M170 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" opacity=".9" />
        <path d="M30 14 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" opacity=".7" />
      </g>
    </svg>
  );
}
