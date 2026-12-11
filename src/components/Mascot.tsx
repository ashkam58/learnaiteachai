/** "Pixel", the LearnFun AI Lab robot. Pure SVG, so it is crisp and costs almost nothing. */
export type Mood = "happy" | "think" | "wow" | "oops";

export function Mascot({ mood = "happy", size = 120, title = "Pixel the robot" }: { mood?: Mood; size?: number; title?: string }) {
  const mouth = {
    happy: <path d="M46 70 q14 12 28 0" stroke="#16131a" strokeWidth="4" fill="none" strokeLinecap="round" />,
    think: <path d="M48 72 h22" stroke="#16131a" strokeWidth="4" strokeLinecap="round" />,
    wow: <ellipse cx="60" cy="72" rx="7" ry="8" fill="#16131a" />,
    oops: <path d="M46 75 q14 -9 28 0" stroke="#16131a" strokeWidth="4" fill="none" strokeLinecap="round" />,
  }[mood];
  const eyeY = mood === "think" ? 50 : 52;
  return (
    <svg width={size} height={size} viewBox="0 0 120 130" role="img" aria-label={title}>
      <title>{title}</title>
      {/* antenna */}
      <line x1="60" y1="20" x2="60" y2="8" stroke="#16131a" strokeWidth="4" />
      <circle cx="60" cy="8" r="7" fill="#ffd23f" stroke="#16131a" strokeWidth="3" />
      {/* head */}
      <rect x="16" y="20" width="88" height="74" rx="22" fill="#2d5bff" stroke="#16131a" strokeWidth="4" />
      <rect x="26" y="32" width="68" height="52" rx="14" fill="#fffdf8" stroke="#16131a" strokeWidth="3" />
      {/* ears */}
      <rect x="6" y="46" width="12" height="22" rx="5" fill="#ff3d7f" stroke="#16131a" strokeWidth="3" />
      <rect x="102" y="46" width="12" height="22" rx="5" fill="#ff3d7f" stroke="#16131a" strokeWidth="3" />
      {/* eyes */}
      <circle cx="45" cy={eyeY} r="6.5" fill="#16131a" />
      <circle cx="75" cy={eyeY} r="6.5" fill="#16131a" />
      <circle cx="47" cy={eyeY - 2} r="2" fill="#fff" />
      <circle cx="77" cy={eyeY - 2} r="2" fill="#fff" />
      {mood === "think" && <path d="M68 40 l14 -4" stroke="#16131a" strokeWidth="3.5" strokeLinecap="round" />}
      {mouth}
      {/* cheeks */}
      <circle cx="34" cy="66" r="4" fill="#ff3d7f" opacity="0.5" />
      <circle cx="86" cy="66" r="4" fill="#ff3d7f" opacity="0.5" />
      {/* body */}
      <rect x="34" y="96" width="52" height="30" rx="10" fill="#16c68a" stroke="#16131a" strokeWidth="4" />
      <circle cx="60" cy="111" r="6" fill="#ffd23f" stroke="#16131a" strokeWidth="3" />
    </svg>
  );
}
