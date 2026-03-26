import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: string;
  keywords?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  datePublished?: string;
  dateModified?: string;
  author?: string;
}

export function SEOHead({ title, description, canonicalPath, ogType = "website", keywords, ogImage, jsonLd, datePublished, dateModified, author }: SEOHeadProps) {
  const siteName = "DailySignal.app";
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const absoluteUrl = canonicalPath ? `${baseUrl}${canonicalPath}` : undefined;
  const defaultOgImage = "https://dailysignal.app/og-image.png";
  const rawOgImage = ogImage || defaultOgImage;
  const resolvedOgImage = rawOgImage.startsWith("http") ? rawOgImage : `${baseUrl || "https://dailysignal.app"}${rawOgImage}`;

  const jsonLdItems = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={siteName} />
      {absoluteUrl && <meta property="og:url" content={absoluteUrl} />}
      <meta property="og:image" content={resolvedOgImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="en_US" />
      {keywords && <meta name="keywords" content={keywords} />}
      {absoluteUrl && <link rel="canonical" href={absoluteUrl} />}
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedOgImage} />
      {ogType === "article" && datePublished && <meta property="article:published_time" content={datePublished} />}
      {ogType === "article" && dateModified && <meta property="article:modified_time" content={dateModified} />}
      {ogType === "article" && author && <meta property="article:author" content={author} />}
      {jsonLdItems.map((ld, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>
      ))}
    </Helmet>
  );
}
