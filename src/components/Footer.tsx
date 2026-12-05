import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <footer className="border-t border-[#264653]/12 bg-[#264653] text-white dark:border-[#2A9D8F]/20 dark:bg-[#0b161b]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={34} />
          <div>
            <p className="text-sm font-bold">Photo Card</p>
            <p className="text-xs text-white/70">© ২০২৬ · বাংলা নিউজ ও ক্রিয়েটরদের জন্য তৈরি</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-white/80">
          <Link href="/" className="hover:text-[#E9C46A]">হোম</Link>
          <Link href="/templates" className="hover:text-[#E9C46A]">টেমপ্লেট</Link>
          <Link href="/news-feed" className="hover:text-[#E9C46A]">ট্রেন্ডিং নিউজ</Link>
          <Link href="/carousel" className="hover:text-[#E9C46A]">ক্যারোসেল</Link>
          <Link href="/my-work" className="hover:text-[#E9C46A]">আমার কাজ</Link>
          <Link href="/brand-kit" className="hover:text-[#E9C46A]">ব্র্যান্ড কিট</Link>
          <Link href="/batch" className="hover:text-[#E9C46A]">ব্যাচ কার্ড</Link>
          <Link href="/download-app" className="hover:text-[#E9C46A]">মোবাইল অ্যাপ</Link>
          <Link href="/learn" className="hover:text-[#E9C46A]">শিখুন</Link>
          <Link href="/#upgrade" className="hover:text-[#E9C46A]">আপগ্রেড</Link>
          <a
            href={getWhatsAppUrl("আসসালামু আলাইকুম, Photo Card সম্পর্কে জানতে চাই।")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#25D366]/20 px-3 py-1 font-bold text-[#6ee7b7] hover:bg-[#25D366]/30"
          >
            WhatsApp: {SITE_CONFIG.whatsappRaw}
          </a>
        </div>
      </div>
    </footer>
  );
}
