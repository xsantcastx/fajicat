"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const CONSENT_KEY = "fajicat-cookies";

function hasConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === "1";
  } catch {
    return false;
  }
}

// Meta (Facebook/Instagram) Pixel. Renders nothing unless NEXT_PUBLIC_META_PIXEL_ID
// is set AND the visitor accepted cookies. CookieConsent can't notify us, so we
// re-check on mount, on tab visibility and on storage events.
export function MetaPixel() {
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const check = () => {
      if (hasConsent()) setConsent(true);
    };
    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("storage", check);
      window.removeEventListener("focus", check);
    };
  }, []);

  if (!PIXEL || !consent) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${PIXEL}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
