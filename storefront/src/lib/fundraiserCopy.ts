/** Verbatim fundraiser testimonial — from Courtney's soccer flyer. Text only. */

export const TEAM_TESTIMONIAL = {
  eyebrow: "Fundraising with Choccor",
  tagline: "Supporting Dreams, One Bar at a Time.",
  quote:
    "Courtney and Choccor made fundraising easy, enjoyable, and successful for our son's soccer team. From accommodating our schedule and batch sizes to driving long distances for deliveries, he kept everything super chill and stress-free. He also brought great ideas to get the kids motivated while delivering chocolate bars everyone raved about. As a brand-new team manager, I couldn't have asked for a more generous, flexible, attentive, and delicious partner to help our team reach its goals.",
  emphasize: "super chill and stress-free",
  attribution: "Team manager, youth soccer team",
} as const;

/** Gift-box hero asset — share icon removed; full banner tagline intact. */
export const GIFT_BOX_HERO = {
  // Prefer the sm webp for LCP; display size is well under the full 360KB asset.
  src: "/home/gift-box-sm.webp",
  width: 504,
  height: 745,
  alt: "Choccor chocolate gift box with CHOCCOR tag and ribbon",
} as const;
