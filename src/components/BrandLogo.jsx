export default function BrandLogo({ href = "#home", onClick }) {
  return (
    <a className="brand" href={href} onClick={onClick} aria-label="Nahom Eshetu home">
      <span className="brand-mark">N</span>
      <span>
        nahom<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
