'use client';
import { useEffect, useState } from 'react';
import { SHARE_TEXT, SITE_URL } from '@/lib/config';

/** The address to share (SITE_URL, else the page's own address once it is known in the browser) and the share links. */
export function useShare() {
  const [pageUrl, setPageUrl] = useState(SITE_URL);
  useEffect(() => { if (!SITE_URL) setPageUrl(window.location.href.split('#')[0]); }, []);
  const u = encodeURIComponent(pageUrl), t = encodeURIComponent(SHARE_TEXT);
  return {
    pageUrl,
    links: {
      wa: `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT + ' ' + pageUrl)}`,
      x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      tg: `https://t.me/share/url?url=${u}&text=${t}`
    }
  };
}
