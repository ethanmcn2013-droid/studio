import { RingDotMark } from "@/components/brand/ring-dot-mark";

/**
 * The footer on the privacy notice and the terms while the launch boundary
 * is up (src/lib/landing-only.ts). The wider estate's footer lists pages that
 * only redirect while the boundary is up, so this one carries the links that
 * go somewhere: home, the two legal pages, and the one contact address.
 *
 * The company particulars are on every public page (Companies Act 2014 §151),
 * worded as the landing page words them. The name and the CRO number are
 * written out here and not imported from the company record: that record
 * also holds the cap table, and this file must stay safe to render anywhere.
 * src/lib/landing-only.test.ts checks both against the record.
 */
const LEGAL_NAME = "Signal Studio Limited";
const CRO_NUMBER = "823488";
const CONTACT = "hello@signalstudio.ie";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

const TARGET =
  "marketing-footer-action inline-flex min-h-[44px] items-center rounded-[6px] text-ink-soft no-underline";

export function LandingOnlyFooter({ current }: { current?: "/privacy" | "/terms" }) {
  const year = new Date().getFullYear();

  return (
    <footer
      className="w-full border-t border-[color:var(--hairline-soft)] text-[14px] leading-[1.5]"
      style={{ paddingBottom: "max(32px, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-[8px] px-[16px] pt-[28px] min-[360px]:px-[24px] md:flex-row md:items-center md:justify-between md:gap-[32px]">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          aria-label="Signal Studio home"
          className="marketing-footer-action inline-flex min-h-[44px] items-center gap-[9px] self-start rounded-[6px] text-[16px] font-semibold tracking-[-0.015em] text-ink no-underline"
        >
          <span className="inline-flex" style={{ color: "var(--accent)" }}>
            <RingDotMark size={20} />
          </span>
          Signal Studio
        </a>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-[24px]">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.href === current ? "page" : undefined}
                  className={TARGET}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${CONTACT}`} className={TARGET}>
                {CONTACT}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto w-full max-w-[1240px] px-[16px] min-[360px]:px-[24px]">
        <p className="mt-[12px] border-t border-[color:var(--hairline-soft)] pt-[16px] text-[13px] leading-[20px] text-ink-faint">
          &copy; {year} {LEGAL_NAME}. Registered in Ireland, <span className="whitespace-nowrap">CRO {CRO_NUMBER}</span>.
        </p>
      </div>
    </footer>
  );
}
