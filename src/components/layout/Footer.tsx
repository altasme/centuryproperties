import { Link } from "react-router-dom";
import { getContent, getFlagships } from "../../content/getContent";
import { Logo } from "./Logo";
import { ContactRows } from "./ContactRows";

export function ComplianceBlock() {
  const f = getContent().footer;
  return (
    <div className="space-y-3 text-[14px] leading-relaxed text-white/80">
      <p>{f.operatedBy}</p>
      <p>{f.reference}</p>
    </div>
  );
}

const LINK = "text-white/90 hover:text-white hover:underline underline-offset-4";

export function Footer() {
  const c = getContent();
  const year = String(new Date().getFullYear());
  return (
    <footer className="bg-teal text-white">
      <div className="container-x grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-4">
          <Logo plate />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/85">{c.brand.descriptor}</p>
          <ContactRows light />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 text-[15px] lg:col-span-3 lg:col-start-6">
          <div>
            <h2 className="mb-4 font-sans text-[14px] font-semibold text-leaf">Developments</h2>
            <ul className="space-y-3">
              {getFlagships().map((p) => <li key={p.slug}><Link className={LINK} to={`/projects/${p.slug}`}>{p.name}</Link></li>)}
              <li><Link className={LINK} to="/projects">{c.nav.allProjects}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-sans text-[14px] font-semibold text-leaf">Company</h2>
            <ul className="space-y-3">
              <li><Link className={LINK} to="/about">{c.nav.about}</Link></li>
              <li><Link className={LINK} to="/contact">{c.nav.contact}</Link></li>
              <li><Link className={LINK} to="/privacy">{c.footer.privacy}</Link></li>
              <li><Link className={LINK} to="/terms">{c.footer.terms}</Link></li>
            </ul>
          </div>
        </nav>
        <div className="lg:col-span-4">
          <ComplianceBlock />
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-x py-6 text-[14px] text-white/80">
          <p>{c.footer.copyright.replace("{year}", year)}</p>
        </div>
      </div>
    </footer>
  );
}
