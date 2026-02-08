import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: string;
  keywords?: string;
}

export function SEOHead({ title, description, canonicalPath, ogType = "website", keywords }: SEOHeadProps) {
  const siteName = "AI Tools Academy";
  const fullTitle = `${title} | ${siteName}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={siteName} />
      {keywords && <meta name="keywords" content={keywords} />}
      {canonicalPath && <link rel="canonical" href={canonicalPath} />}
      <meta name="robots" content="index, follow" />
    </Helmet>
  );
}
