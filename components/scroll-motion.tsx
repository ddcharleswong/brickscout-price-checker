'use client';

import { useEffect } from 'react';

const targets = [
  '.category-directory',
  '.october-strip',
  '.catalogue-top',
  '.data-summary',
  '.product-card',
  '.detail-panel',
  '.price-changelog article',
].join(',');

export function ScrollMotion() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('has-entered');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.05 });

    function observe(element: Element) {
      if (!element.classList.contains('has-entered')) observer.observe(element);
    }

    document.querySelectorAll(targets).forEach(observe);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (!(node instanceof Element)) continue;
          observer.unobserve(node);
          node.querySelectorAll(targets).forEach((element) => observer.unobserve(element));
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(targets)) observe(node);
          node.querySelectorAll(targets).forEach(observe);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
