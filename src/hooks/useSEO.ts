import { useEffect } from "react";

const SITE_URL = "https://cinema-pot.vercel.app";
const DEFAULT_IMAGE = `${SITE_URL}/icons/og-image.png`;
const DYNAMIC_JSONLD_ID = "cinemapot-dynamic-jsonld";

export interface SEOOptions {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  type?: "website" | "video.movie" | "video.tv_show";
  noindex?: boolean;
  structuredData?: Record<string, unknown> | null;
}

const upsertMeta = (
  attr: "name" | "property",
  key: string,
  content: string
): void => {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertCanonical = (href: string): void => {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

/**
 * Updates document title, canonical URL, Open Graph/Twitter metadata, robots directive,
 * and optional route-specific JSON-LD schema for search engines and AI agents.
 */
export const useSEO = ({
  title,
  description,
  path = "/",
  image,
  type = "website",
  noindex = false,
  structuredData = null,
}: SEOOptions): void => {
  const jsonLdString = structuredData ? JSON.stringify(structuredData) : null;

  useEffect(() => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const resolvedImage = image || DEFAULT_IMAGE;
    const robotsValue = noindex
      ? "noindex, follow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robotsValue);
    upsertCanonical(canonicalUrl);

    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", resolvedImage);

    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", resolvedImage);

    let scriptEl = document.getElementById(DYNAMIC_JSONLD_ID) as HTMLScriptElement | null;
    if (jsonLdString) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.id = DYNAMIC_JSONLD_ID;
        scriptEl.type = "application/ld+json";
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = jsonLdString;
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, path, image, type, noindex, jsonLdString]);
};
