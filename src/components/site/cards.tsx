// Reusable card + CTA components for the Volumes Lab site.
//
// The rule, from the client's homepage architecture (07/08/2026):
//   · Book                       → leaves the site, goes into Momence
//   · More info                  → stays inside the Volumes CMS
// Every card below is built from that pair, so the funnel behaves identically
// on the homepage and on the SKU landing pages.

import { Link } from "@tanstack/react-router";
import type { Product } from "@/data/catalog";
import { getTests, productPath } from "@/data/catalog";
import { productReachable, productsInSection } from "@/lib/sections";
import { homePage, type SectionKey } from "@/data/pages";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { previewSkinScannerPaymentHref, trackBooking } from "@/lib/booking";

/* ---------------- Internal CTAs (navigation inside the CMS) ---------------- */

export function PrimaryLink({
  to,
  params,
  hash,
  children,
  className = "",
  onClick,
}: {
  to: string;
  params?: Record<string, string>;
  hash?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      params={params}
      hash={hash}
      onClick={onClick}
      className={cn(
        "inline-flex w-fit items-center bg-primary px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary-strong",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function SecondaryLink({
  to,
  params,
  hash,
  children,
  className = "",
}: {
  to: string;
  params?: Record<string, string>;
  hash?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      params={params}
      hash={hash}
      className={cn(
        "inline-flex w-fit items-center border border-foreground px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-foreground hover:text-primary-foreground",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/* ---------------- Transactional CTA (leaves for Momence) ---------------- */

/**
 * The one component that sends a visitor to book: an email to the lab for now
 * (client, 23/09/2026), Momence otherwise. A real anchor, so middle-click and
 * "open in new tab" behave normally; analytics fire alongside.
 */
export function BookCta({
  product,
  sourcePage,
  className = "",
}: {
  product: Product;
  sourcePage: string;
  className?: string;
  label?: string;
}) {
  const paymentHref = previewSkinScannerPaymentHref(product);
  if (paymentHref) {
    return (
      <a
        href={paymentHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackBooking(product, sourcePage)}
        className={cn(
          "inline-flex w-fit items-center justify-center border border-border bg-transparent px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-foreground transition-colors hover:border-foreground",
          className,
        )}
      >
        Pay
      </a>
    );
  }
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className={cn(
        "inline-flex w-fit items-center justify-center bg-primary px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-primary-foreground cursor-not-allowed",
        className,
      )}
    >
      Available soon
    </button>
  );
}

/**
 * Generic "Book" CTA for places that promote booking in general rather than
 * one specific SKU. See bookServicesHref(): an email for now, otherwise the
 * catalogue on the homepage.
 */
export function BookServicesLink({
  className = "",
}: {
  sourcePage: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      className={cn(
        "inline-flex w-fit items-center bg-primary px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-primary-foreground cursor-not-allowed",
        className,
      )}
    >
      Available soon
    </button>
  );
}

/** "More info" — the CMS half of every card's CTA pair. */
export function MoreInfoLink({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  return (
    <Link
      to={productPath(product)}
      onClick={() => track("more_info_click", { product: product.slug, product_category: product.category })}
      className={cn(
        "inline-flex w-fit items-center justify-center border border-border px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors hover:border-foreground",
        className,
      )}
    >
      More info
    </Link>
  );
}

/**
 * Small tag on a card ("Included in X", or the items of a pack). A bordered
 * chip; several sit side by side in a wrapping row so a card with many tags
 * does not grow taller than its neighbours (client, 12/09/2026).
 */
export function IncludedBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center border border-primary/35 bg-primary/[0.06] px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase leading-[1.4] tracking-widest text-primary">
      {children}
    </span>
  );
}

/* ---------------- Price line ---------------- */

function PriceLine({ p }: { p: Product }) {
  return (
    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-4">
      {p.price > 0 && (
        <span className="font-display text-lg font-bold">
          €{p.price}
          {p.pricePeriod && <span className="ml-1 text-sm font-normal text-muted">{p.pricePeriod}</span>}
        </span>
      )}
      {p.duration && (
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">{p.duration}</span>
      )}
    </div>
  );
}

/**
 * Book on the left, More info on the right edge of the card, right under the
 * duration (client, 23/09/2026).
 */
function CtaRow({ p, sourcePage }: { p: Product; sourcePage: string }) {
  return (
    <div className={cn("mt-4 grid grid-cols-2 gap-2", p.starred && "w-full lg:max-w-[260px]")}>
      <BookCta product={p} sourcePage={sourcePage} className="w-full min-w-0 px-2" />
      <MoreInfoLink product={p} className="w-full min-w-0 px-2" />
    </div>
  );
}

/* ---------------- Product card (tests / medical / training) ---------------- */

export function ProductCard({ p, sourcePage = "/", compact = false }: { p: Product; sourcePage?: string; compact?: boolean }) {
  if (compact) {
    return (
      <Link
        to={productPath(p)}
        onClick={() => track("health_check_click", { product: p.slug, source_page: sourcePage })}
        className="product-card health-check-featured flex h-full min-w-0 flex-col break-words border border-border bg-card px-6 pb-4 pt-6 text-center"
      >
        <h3 className="font-display text-lg font-bold uppercase leading-tight">{p.name}</h3>
        <div className="health-check-copy flex flex-1 flex-col justify-center">
          {p.shortDescription?.trim() && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{p.shortDescription}</p>
          )}
          {p.badges && p.badges.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {p.badges.map((badge) => <IncludedBadge key={badge}>{badge}</IncludedBadge>)}
            </div>
          )}
        </div>
        <PriceLine p={p} />
        <span className="volumes-cta mx-auto mt-4 inline-flex items-center justify-center border border-border bg-transparent font-mono text-[10px] font-bold uppercase tracking-widest text-foreground">
          Book Health Check
        </span>
      </Link>
    );
  }

  return (
    <article className="product-card flex h-full min-w-0 flex-col break-words border border-border bg-card p-6">
      <h3 className="font-display text-lg font-bold uppercase leading-tight">{p.name}</h3>
      {p.shortDescription?.trim() && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{p.shortDescription}</p>
      )}
      <div className="flex-1" aria-hidden />
      {p.badges && p.badges.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {p.badges.map((badge) => <IncludedBadge key={badge}>{badge}</IncludedBadge>)}
        </div>
      )}
      <PriceLine p={p} />
      <CtaRow p={p} sourcePage={sourcePage} />
    </article>
  );
}

/* ---------------- Assessment card (shows the tests it contains) ---------------- */

export function AssessmentCard({ a, sourcePage = "/" }: { a: Product; sourcePage?: string }) {
  const included = getTests(a.includedTests ?? []);
  return (
    <article className="product-card flex h-full min-w-0 flex-col break-words border border-border bg-card p-6">
      <h3 className="font-display text-xl font-extrabold uppercase leading-tight">{a.name}</h3>
      {a.shortDescription?.trim() && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{a.shortDescription}</p>
      )}

      {/* The tests inside this assessment, as the architecture diagram shows.
          Tiles are a fixed height rather than stretching to fill the card:
          assessments hold 4 to 8 tests, and letting the grid absorb the
          leftover space made the same tile twice as tall on one card as the
          next. The spacer below keeps the price and CTAs aligned instead. */}
      <ul className="mt-6 grid grid-cols-2 gap-2">
        {included.map((t) => (
          <li key={t.slug}>
            {/* Plain tile when the Tests section is off: nothing to link to. */}
            {productReachable(t) ? (
              <Link
                to="/$slug"
                params={{ slug: t.slug }}
                className="flex min-h-[46px] items-center border border-border px-3 py-2 font-mono text-[9px] font-bold uppercase leading-[1.35] tracking-widest text-muted transition-colors hover:border-foreground hover:bg-background hover:text-foreground"
              >
                {t.name}
              </Link>
            ) : (
              <span className="flex min-h-[46px] items-center border border-border px-3 py-2 font-mono text-[9px] font-bold uppercase leading-[1.35] tracking-widest text-muted">
                {t.name}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="flex-1" aria-hidden />

      {a.badges && a.badges.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {a.badges.map((b) => (
            <IncludedBadge key={b}>{b}</IncludedBadge>
          ))}
        </div>
      )}

      <PriceLine p={a} />
      <CtaRow p={a} sourcePage={sourcePage} />
    </article>
  );
}

/* ---------------- Membership card ---------------- */

export function MembershipCard({ m, sourcePage = "/" }: { m: Product; sourcePage?: string }) {
  return (
    <article className="product-card flex h-full min-w-0 flex-col break-words border border-border bg-card p-8">
      <p className="font-mono text-[10px] uppercase tracking-widest text-primary">{m.membership?.goal}</p>
      <h3 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight">{m.name}</h3>
      {m.shortDescription?.trim() && (
        <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted">{m.shortDescription}</p>
      )}
      <ul className="mt-6 flex-1 space-y-2 text-sm text-foreground/85">
        {m.measures.slice(0, 6).map((item) => (
          <li key={item} className="flex gap-3">
            <span aria-hidden className="text-primary">✓</span>
            {item}
          </li>
        ))}
      </ul>
      {m.membership?.commitment && (
        <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-muted">{m.membership.commitment}</p>
      )}
      <div className="mt-6 grid w-full grid-cols-2 gap-2 lg:max-w-[260px]">
        <BookCta product={m} sourcePage={sourcePage} className="w-full min-w-0 px-2 py-3" />
        <MoreInfoLink product={m} className="w-full min-w-0 px-2 py-3" />
      </div>
    </article>
  );
}

/* ---------------- Service choice card (still pure navigation) ---------------- */

export function ServiceChoiceCard({
  title,
  body,
  ctaLabel,
  to,
  hash,
}: {
  title: string;
  body: string;
  ctaLabel: string;
  to: string;
  hash?: string;
}) {
  return (
    <Link
      to={to}
      hash={hash}
      onClick={() => track("service_card_click", { service: title, source_section: "choose-how-to-start" })}
      className="group flex flex-col border border-border bg-card p-6 transition-colors hover:border-primary"
    >
      <h3 className="font-display text-xl font-extrabold uppercase tracking-tight group-hover:text-primary">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{body}</p>
      <span className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-muted group-hover:text-primary">
        {ctaLabel} →
      </span>
    </Link>
  );
}

/** One grid and selection rule for the homepage and related services. */
export function SectionProductGrid({
  section,
  excludeSlug,
  sourcePage = "/",
}: {
  section: SectionKey;
  excludeSlug?: string;
  sourcePage?: string;
}) {
  const items = productsInSection(section).filter(
    (item) => item.status !== "hidden" && item.slug !== excludeSlug,
  );
  if (!items.length) return null;

  return (
    <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(item => (
        <div key={item.slug} className={item.starred && section === homePage.sections[0]?.key ? "min-w-0 lg:col-span-2" : "min-w-0"}>
          <ProductCard p={item} sourcePage={sourcePage} />
        </div>
      ))}
    </div>
  );
}
