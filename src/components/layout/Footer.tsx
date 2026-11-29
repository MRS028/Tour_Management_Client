import { Link } from "react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/dashboard/brand";
import { usePublicCompany } from "@/api/settings";

const columns = [
  {
    title: "Explore",
    links: [
      { to: "/tours", label: "All tours" },
      { to: "/destinations", label: "Destinations" },
      { to: "/tours?sort=startDate", label: "Leaving soonest" },
      { to: "/tours?sort=costFrom", label: "Lowest price first" },
    ],
  },
  {
    title: "TourPro",
    links: [
      { to: "/about", label: "About us" },
      { to: "/contact", label: "Contact" },
      { to: "/contact#faq", label: "Questions and answers" },
      { to: "/account/bookings", label: "My bookings" },
    ],
  },
];

export default function Footer() {
  // contact details come from Settings → Company
  const { data: company } = usePublicCompany();
  return (
    <footer className="bg-[#062a1f] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 md:px-6">
        <p className="max-w-3xl font-display text-[2.2rem] leading-[1.1] text-balance text-white/90 md:text-[3rem]">
          Seven hundred rivers, two hill ranges and one long beach. Where would you like to start?
        </p>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-[1.35rem] leading-none">TourPro</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">Small-group tours across Bangladesh, run by local guides from a team in Dhaka.</p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="mb-4 text-sm font-semibold text-white">{col.title}</h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-white/65 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="mb-4 text-sm font-semibold">Talk to us</h3>
            <ul className="space-y-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-leaf" /> {company?.address ?? "Dhaka, Bangladesh"}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-leaf" /> {company?.phone && <a href={`tel:${company.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{company.phone}</a>}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-leaf" /> {company?.email && <a href={`mailto:${company.email}`} className="hover:text-white">{company.email}</a>}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 text-xs text-white/50 sm:flex-row">
          <span>© {new Date().getFullYear()} {company?.name ?? "TourPro"}</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/admin" className="hover:text-white">Staff sign in</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
