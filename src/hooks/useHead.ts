import { useEffect } from 'react';
import { headTags, jsonLdText, type PageHead } from '@/lib/head';

/**
 * Keeps <head> in step with the page when moving between pages in the browser.
 * The first page already has these tags in its HTML.
 */
export const useHead = (head: PageHead): void => {
  useEffect(() => {
    document.title = head.title;

    const tags = headTags(head);
    for (const { tag, key, attrs } of tags) {
      const [name, value] = key;
      let element = document.head.querySelector(`${tag}[${name}="${value}"]`);
      if (!element) {
        element = document.createElement(tag);
        document.head.appendChild(element);
      }
      for (const [attr, content] of Object.entries(attrs)) element.setAttribute(attr, content);
    }
    if (head.path === null) {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }

    let script = document.getElementById('structured-data');
    if (!head.jsonLd) {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement('script');
      script.id = 'structured-data';
      script.setAttribute('type', 'application/ld+json');
      document.head.appendChild(script);
    }
    script.textContent = jsonLdText(head);
  }, [head]);
};
