import Script from "next/script";

const GA = process.env.NEXT_PUBLIC_GA_ID;

// Google Analytics 4. Renders nothing unless NEXT_PUBLIC_GA_ID is set.
// A visitor who chose "Rechazar" on the cookie banner (fajicat-cookies = "0")
// gets consent mode "denied": no analytics or ads cookies are set or read.
export function Analytics() {
  if (!GA) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA}`}
        strategy="afterInteractive"
      />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}try{if(localStorage.getItem('fajicat-cookies')==='0'){gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}}catch(e){}gtag('js',new Date());gtag('config','${GA}');`}
      </Script>
    </>
  );
}
