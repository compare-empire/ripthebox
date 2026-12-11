export const SITE = {
  key: "rtb",
  name: "Rip the Box",
  domain: "ripthebox.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://ripthebox.com").replace(/\/+$/, ""),
  tagline: "Open a virtual box with real card prices, then see if the real box is worth buying.",
};
