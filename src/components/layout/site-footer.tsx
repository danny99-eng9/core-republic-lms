import Image from "next/image";
import Link from "next/link";
import {
  LOGO_PATH,
  BRAND_TAGLINE,
  CONTACT_PHONE_INTL,
  CONTACT_PHONE_TEL,
  FLYER_TAGLINE,
} from "@/lib/brand";
import { assessmentWhatsappLink } from "@/lib/contact-config";
import { CopyrightYear } from "@/components/layout/copyright-year";

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src={LOGO_PATH}
              alt="CORE REPUBLIC logo"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="font-bold tracking-wide">CORE REPUBLIC</p>
              <p className="text-xs text-gold-300">{FLYER_TAGLINE}</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm text-white/70">{BRAND_TAGLINE}</p>
          <p className="mt-4 text-sm">
            Contact us:{" "}
            <a href={`tel:${CONTACT_PHONE_TEL}`} className="font-semibold text-gold-300">
              {CONTACT_PHONE_INTL}
            </a>{" "}
            (call or WhatsApp)
          </p>
        </div>

        <nav aria-label="Programmes">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
            Learn
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li><Link href="/programmes" className="hover:text-white">Learning programmes</Link></li>
            <li><Link href="/courses" className="hover:text-white">Course catalogue</Link></li>
            <li><Link href="/academic-learning" className="hover:text-white">Academic learning</Link></li>
            <li><Link href="/technology-skills" className="hover:text-white">Technology & future-ready skills</Link></li>
            <li><Link href="/professional-development" className="hover:text-white">Professional development</Link></li>
          </ul>
        </nav>

        <nav aria-label="Organisation">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
            CORE REPUBLIC
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li><Link href="/about" className="hover:text-white">About us</Link></li>
            <li><Link href="/tutors" className="hover:text-white">Tutors & instructors</Link></li>
            <li><Link href="/faq" className="hover:text-white">Frequently asked questions</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy &amp; data protection</Link></li>
            <li><Link href="/contact#assessment" className="hover:text-white">Book a free assessment</Link></li>
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
            <li><Link href="/login" className="hover:text-white">Log in</Link></li>
            <li>
              <a
                href={assessmentWhatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                WhatsApp us
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/50 sm:px-6 lg:px-8">
          © <CopyrightYear /> CORE REPUBLIC. {BRAND_TAGLINE}
        </p>
      </div>
    </footer>
  );
}
