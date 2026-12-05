import type { Metadata, Viewport } from "next";
import { GOOGLE_FONTS_HREF } from "@/lib/fonts";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { PwaManager } from "@/components/PwaManager";
import { ReferralTracker } from "@/components/ReferralTracker";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://photo-card-swart.vercel.app"),
  title: "Photo Card — ৫ সেকেন্ডে বাংলা নিউজ ফটো কার্ড স্টুডিও",
  description:
    "যেকোনো নিউজ লিংক পেস্ট করে ৫ সেকেন্ডে প্রফেশনাল বাংলা ও ইংরেজি ফটো কার্ড, কোট কার্ড, প্রশ্নোত্তর ও ইউটিউব থাম্বনেইল তৈরি করুন।",
  openGraph: {
    title: "Photo Card — ৫ সেকেন্ডে বাংলা নিউজ ফটো কার্ড স্টুডিও",
    description:
      "১,০০০+ ইউনিক টেমপ্লেট, ৯:১৬ ভিডিও রিলস মেকার, অটো নিউজ লিংক ফেচ, ব্র্যান্ড কিট ও আল্ট্রা-HD ডাউনলোড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Photo Card",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Card — বাংলা নিউজ ফটো কার্ড স্টুডিও",
    description: "নিউজ লিংক দিন, ৫ সেকেন্ডে প্রফেশনাল ফটো কার্ড বানান।",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#264653",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={GOOGLE_FONTS_HREF} rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var orig=Element.prototype.setAttribute;var guard=true;Element.prototype.setAttribute=function(n,v){if(guard&&typeof n==="string"&&(n==="bis_skin_checked"||n.indexOf("bis_")===0||n==="__processed_"))return;return orig.call(this,n,v);};var clean=function(){document.querySelectorAll("[bis_skin_checked]").forEach(function(el){el.removeAttribute("bis_skin_checked");});};clean();if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",clean);}setTimeout(function(){guard=false;Element.prototype.setAttribute=orig;},3000);}catch(e){}})();`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen antialiased selection:bg-[#2A9D8F]/30 selection:text-[#264653] dark:selection:text-[#E9C46A]"
      >
        <ThemeProvider>
          <AuthProvider>
            {children}
            <PwaManager />
            <ReferralTracker />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
