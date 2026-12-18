import { useEffect } from 'react';
import { useStudio } from '../context/StudioContext.tsx';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  structuredData?: Record<string, unknown>;
}

export function SeoHead({ title, description, canonicalPath, structuredData }: SeoHeadProps) {
  const {
    data: { config },
  } = useStudio();

  useEffect(() => {
    const fullTitle = `${title} — ${config.companyName}`;
    document.title = fullTitle;

    const setMeta = (selector: string, attrName: 'name' | 'property', attrVal: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', config.companyName);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const canonicalUrl = `${window.location.origin}${canonicalPath || window.location.pathname}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const ldId = 'pws-structured-data';
    const prevScript = document.getElementById(ldId);
    if (prevScript) prevScript.remove();

    const defaultSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: config.companyName,
      description: config.description,
      url: window.location.origin,
      email: config.contact.email,
      telephone: config.contact.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: config.contact.address,
        addressLocality: config.contact.city,
        addressCountry: config.contact.country,
      },
    };

    const script = document.createElement('script');
    script.id = ldId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData || defaultSchema);
    document.head.appendChild(script);
  }, [title, description, canonicalPath, structuredData, config]);

  return null;
}
