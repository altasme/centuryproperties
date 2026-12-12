import { Link } from "react-router-dom";
import { getContent, getFlagships } from "../../content/getContent";
import { Logo } from "./Logo";
import { ContactRows } from "./ContactRows";

export function ComplianceBlock() {
  const f = getContent().footer;
  return (
    <div className="space-y-3 text-[14px] leading-relaxed text-white/75">
      <p>{f.operatedBy}</p>
      <p>{f.reference}</p>
    </div>
  );
}

export function Footer() {
  const c = getContent();
  const year = String(new Date().getFullYear());
  return (
    <footer className="bg-cp-green-deep text-white">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-5">
          <Logo light />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/80">{c.brand.descriptor}</p>
          <ContactRows light />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 text-[15px] lg:col-span-4">
          <ul className="space-y-3">
            {getFlagships().map((p) => <li key={p.slug}><Link className="text-white/85 hover:text-white hover:underline" to={`/projects/${p.slug}`}>{p.name}</Link></li>)}
            <li><Link className="text-white/85 hover:text-white hover:underline" to="/projects">{c.nav.allProjects}</Link></li>
          </ul>
          <ul className="space-y-3">
            <li><Link className="text-white/85 hover:text-white hover:underline" to="/about">{c.nav.about}</Link></li>
            <li><Link className="text-white/85 hover:text-white hover:underline" to="/contact">{c.nav.contact}</Link></li>
            <li><Link className="text-white/85 hover:text-white hover:underline" to="/privacy">{c.footer.privacy}</Link></li>
            <li><Link className="text-white/85 hover:text-white hover:underline" to="/terms">{c.footer.terms}</Link></li>
          </ul>
        </nav>
        <div className="lg:col-span-3">
          <div className="mb-5 h-px w-12 bg-brass" aria-hidden="true" />
          <ComplianceBlock />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-[14px] text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{c.footer.copyright.replace("{year}", year)}</p>
          <p className="flex gap-5"><Link to="/privacy" className="hover:text-white">{c.footer.privacy}</Link><Link to="/terms" className="hover:text-white">{c.footer.terms}</Link></p>
        </div>
      </div>
    </footer>
  );
}
