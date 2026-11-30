import { Link } from 'react-router-dom';
import { images } from '../config/images';
import './PageBanner.css';
export default function PageBanner({ title, crumbs = [] }) {
  // Deduplicate and clean crumbs: PageBanner always starts with "Home" linking to "/"
  const cleanCrumbs = crumbs.filter((c) => {
    if (!c) return false;
    const label = (c.label || '').trim().toLowerCase();
    const to = (c.to || '').trim();
    return label !== 'home' && to !== '/';
  });

  return (
    <section className="pb" style={{ backgroundImage: `linear-gradient(rgba(32,40,91,.84), rgba(20,26,61,.92)), url(${images.banner})` }}>
      <div className="container">
        <h1 className="pb__title">{title}</h1>
        <div className="pb__crumbs">
          <Link to="/">Home</Link>
          {cleanCrumbs.map((c, idx) => (
            <span key={c.label || idx}> / {c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
