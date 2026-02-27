import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: string;
  keywords?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}

export function SEOHead({ title, description, canonicalPath, ogType = "website", keywords, ogImage, jsonLd }: SEOHeadProps) {
  const siteName = "DailySignal.app";
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const absoluteUrl = canonicalPath ? `${baseUrl}${canonicalPath}` : undefined;
  const defaultOgImage = "https://dailysignal.app/og-image.png";
  const rawOgImage = ogImage || defaultOgImage;
  const resolvedOgImage = rawOgImage.startsWith("http") ? rawOgImage : `${baseUrl || "https://dailysignal.app"}${rawOgImage}`;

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
      {keywords && <meta name="keywords" content={keywords} />}
      {absoluteUrl && <link rel="canonical" href={absoluteUrl} />}
      <meta name="robots" content="index, follow" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedOgImage} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
