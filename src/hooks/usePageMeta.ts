import { useEffect } from "react";

const SITE = "TourPro";
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&h=630&q=70";
const DEFAULT_DESCRIPTION =
  "Book guided tours across Bangladesh — Cox's Bazar, Sajek, Sylhet, the Sundarbans and more. Local guides, transparent prices, secure payment with bKash, Nagad or card.";

interface PageMeta {
  /** page title without the site name; omit for the home page */
  title?: string;
  description?: string;
  /** absolute or site-relative image for link previews */
  image?: string;
  /** keep private pages (dashboard, account, auth) out of search results */
  noindex?: boolean;
  /** structured data (schema.org), rendered as JSON-LD */
  jsonLd?: Record<string, unknown>;
}

const setMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
};

/** Sets the document title, description, social preview tags, canonical URL and optional JSON-LD. */
export function usePageMeta({ title, description = DEFAULT_DESCRIPTION, image, noindex, jsonLd }: PageMeta) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title ? `${title} · ${SITE}` : `${SITE} — Guided tours across Bangladesh`;
    const url = window.location.origin + window.location.pathname;
    const img = image ? new URL(image, window.location.origin).href : DEFAULT_IMAGE;

    document.title = fullTitle;
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:site_name", SITE);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", img);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", img);
    setCanonical(url);

    const old = document.getElementById("page-jsonld");
    old?.remove();
    if (ld) {
      const script = document.createElement("script");
      script.id = "page-jsonld";
      script.type = "application/ld+json";
      script.textContent = ld;
      document.head.appendChild(script);
    }
  }, [title, description, image, noindex, ld]);
}
