/** Site-wide constants — only confirmed public facts. */

export const SITE = {
  name: "Choccor",
  fullName: "Choccor Gourmet Chocolates",
  tagline: "More than just chocolate",
  owner: "Courtney Foreman",
  agency: "Uptisement",
  /** Public Facebook share link provided by the client. */
  facebookUrl: "https://www.facebook.com/share/g/1AGZq8sVwy/",
  /**
   * Canonical production origin (self-hosted). Override with NEXT_PUBLIC_SITE_URL.
   */
  origin: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://choccor.store"
  ).replace(/\/$/, ""),
  /** No GitHub Pages subpath — site is served at domain root. */
  basePath: "",
  /** Confirmed on Courtney's printed fundraiser flyer. */
  phone: "519-802-2082",
  phoneHref: "tel:+15198022082",
  /** Confirmed on Courtney's printed fundraiser flyer (note spelling). */
  email: "chocor555@gmail.com",
  emailHref: "mailto:chocor555@gmail.com",
  address: "TBC",
  /**
   * Social handles from the flyer. Only `facebookUrl` is linked site-wide —
   * Instagram / TikTok shown as text until profile URLs are verified.
   */
  social: {
    facebookHandle: "choccor",
    instagramHandle: "@choccorandmore",
    tiktokHandle: "@choc8555",
  },
} as const;

export const BOX_SIZE = 9;

export const NAV_PRIMARY = [
  { href: "/shop/", label: "Shop" },
  { href: "/build-a-box/", label: "Build a Box" },
  { href: "/juices/", label: "Juices" },
  { href: "/our-story/", label: "Our Story" },
] as const;

export const NAV_FOOTER = [
  { href: "/shop/", label: "Shop chocolates" },
  { href: "/build-a-box/", label: "Build a box" },
  { href: "/juices/", label: "Natural juices" },
  { href: "/apparel/", label: "Apparel" },
  { href: "/fundraiser/", label: "Fundraiser" },
  { href: "/our-story/", label: "Our story" },
  { href: "/faq/", label: "FAQ" },
  { href: "/contact/", label: "Contact" },
] as const;

export const NAV_POLICIES = [
  { href: "/shipping/", label: "Shipping" },
  { href: "/returns/", label: "Returns" },
  { href: "/privacy/", label: "Privacy" },
] as const;

export function absoluteUrl(path = "/"): string {
  const base = SITE.origin.replace(/\/$/, "");
  if (!path || path === "/") return `${base}/`;
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}
