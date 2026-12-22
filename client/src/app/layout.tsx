import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { ReduxProvider } from "@/redux/provider";
import { Toaster } from "react-hot-toast";
import Analytics from "@/components/Analytics";
import { SITE_URL } from "@/utils/siteConfig";

const SITE_DESCRIPTION =
  "প্রিমিয়াম সুগন্ধি মোমবাতি ও গিফট সেট — ফ্রি গিফট র‍্যাপ, হাতে লেখা কার্ড আর ক্যাশ অন ডেলিভারিতে সারা বাংলাদেশে। Scented candles and gift sets, delivered across Bangladesh.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "তোহফায়ে | সুগন্ধি মোমবাতি ও গিফট সেট — Touhfaye",
    template: "%s | তোহফায়ে Touhfaye",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Touhfaye",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Touhfaye তোহফায়ে",
    locale: "bn_BD",
    url: "/",
    title: "তোহফায়ে | সুগন্ধি মোমবাতি ও গিফট সেট",
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Touhfaye" }],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="bn">
      <head>
        {/* Loaded as a runtime <link>, not a CSS @import, so the build
            pipeline never needs to fetch it — matches how the Touhfaye
            design source itself loads these two fonts. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Marcellus&family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Jost:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        {/* Google Tag Manager */}
        {gtmId && (
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer','${gtmId}');`,
            }}
          />
        )}
      </head>
      <body suppressHydrationWarning className="antialiased">
        {/* Google Tag Manager (noscript) */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <ReduxProvider>
          {children}
          <Toaster />
          <Analytics />
        </ReduxProvider>
      </body>
    </html>
  );
}