import type { Slug } from "@/content/site";

export type BuildingName = Slug | "home" | "about" | "contact";

/* Small drawings of the buildings in the town. */
const art: Record<BuildingName, React.ReactNode> = {
  home: (
    <>
      <path d="M64 10h9v20h-9z" fill="#fffaf2" />
      <path d="M20 38h56v38H20z" fill="#ff93b4" />
      <path d="M48 6 88 42H8z" fill="#17265a" />
      <path d="M41 52h14v24H41z" fill="#17265a" />
      <path d="M26 50h10v10H26zM60 50h10v10H60z" fill="#a9e0ff" />
    </>
  ),
  about: (
    <>
      <path d="M34 26v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" fill="none" stroke="#17265a" strokeWidth="6" />
      <rect x="10" y="24" width="76" height="52" rx="7" fill="#ffc83a" />
      <path d="M10 44h76v7H10z" fill="#17265a" />
      <rect x="41" y="39" width="14" height="17" rx="3" fill="#fffaf2" />
    </>
  ),
  contact: (
    <>
      <path d="M43 50h10v26H43z" fill="#94603f" />
      <path d="M12 52V32a18 18 0 0 1 18-18h36a18 18 0 0 1 18 18v20z" fill="#f4492f" />
      <path d="M12 52V32a18 18 0 0 1 36 0v20z" fill="#cf3420" />
      <path d="M20 34h20v5H20z" fill="#17265a" />
      <path d="M66 30V8h14v9h-9v13z" fill="#ffc83a" />
    </>
  ),
  orderflow: (
    <>
      <path d="M22 8h9v26h-9z" fill="#fffaf2" />
      <path d="M22 13h9v6h-9z" fill="#f4492f" />
      <path d="M14 46V34l22-13v13l22-13v13l24-13v25z" fill="#cf3420" />
      <path d="M30 34l6-4v4zM52 34l6-4v4zM74 34l8-5v5z" fill="#a9e0ff" />
      <path d="M12 43h72v33H12z" fill="#f4492f" />
      <path d="M12 41h72v5H12z" fill="#fffaf2" />
      <path d="M52 54h22v22H52z" fill="#2f3f86" />
      <path d="M52 60h22M52 66h22" stroke="#fffaf2" strokeOpacity=".3" strokeWidth="1.5" />
      <path d="M20 54h10v10H20zM34 54h10v10H34z" fill="#a9e0ff" />
    </>
  ),
  vertex: (
    <>
      <path d="M24 56h6v20h-6zM66 56h6v20h-6z" fill="#c9d3e6" />
      <rect x="30" y="4" width="36" height="13" rx="3" fill="#ffc83a" />
      <rect x="8" y="15" width="80" height="46" rx="4" fill="#17265a" />
      <rect x="13" y="21" width="70" height="35" rx="1.5" fill="#fffaf2" />
      <circle cx="48" cy="38.5" r="11" fill="#f4492f" />
      <path d="M45 32.5v12l9.5-6z" fill="#fffaf2" />
      <path d="M14 18h68" stroke="#ffc83a" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0 7.5" />
    </>
  ),
  byway: (
    <>
      <path d="M12 38h72v38H12z" fill="#f3ecdf" />
      <path d="M12 58h72v18H12z" fill="#2f6bff" />
      <path d="M10 55h76v5H10z" fill="#94603f" />
      <path d="M22 45h5v10h-5zM68 46h5v9h-5z" fill="#f4492f" />
      <path d="M28 43h5v12h-5zM62 44h5v11h-5z" fill="#ffc83a" />
      <path d="M34 46h5v9h-5zM56 47h5v8h-5z" fill="#3f9e4d" />
      <rect x="28" y="5" width="40" height="14" rx="3" fill="#2f6bff" />
      <path d="M10 17h76v7H10z" fill="#17265a" />
      {["#f4492f", "#fffaf2", "#ffc83a", "#fffaf2", "#ff93b4", "#fffaf2", "#3f9e4d"].map((color, i) => (
        <path key={i} d={`M${6 + i * 12} 24h12v13a6 6 0 0 1-12 0z`} fill={color} />
      ))}
    </>
  ),
};

export function Building({ name }: { name: BuildingName }) {
  return (
    <svg viewBox="0 0 96 76" className="building w-full" aria-hidden="true">
      {art[name]}
    </svg>
  );
}
