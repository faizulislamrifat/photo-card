import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <footer className="border-t border-[#264653]/12 bg-[#264653] text-white dark:border-[#2A9D8F]/20 dark:bg-[#0b161b]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={36} />
              <div>
                <p className="text-base font-extrabold">Photo Card</p>
                <p className="text-[11px] text-[#E9C46A]">নিউজ ফটো কার্ড স্টুডিও</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/70">
              ৫ সেকেন্ডে বাংলা নিউজ ফটো কার্ড, কোট কার্ড, ক্যারোসেল ও ইউটিউব থাম্বনেইল বানানোর সেরা স্টুডিও।
            </p>
          </div>

          {/* Main Links */}
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#E9C46A]">
              প্রধান লিংক
            </p>
            <ul className="space-y-2 text-xs font-medium text-white/80">
              <li><Link href="/" className="hover:text-[#E9C46A]">হোম</Link></li>
              <li><Link href="/templates" className="hover:text-[#E9C46A]">১,০০০+ টেমপ্লেট</Link></li>
              <li><Link href="/news-feed" className="hover:text-[#E9C46A]">ট্রেন্ডিং নিউজ ফিড</Link></li>
              <li><Link href="/my-work" className="hover:text-[#E9C46A]">আমার কাজ</Link></li>
              <li><Link href="/download-app" className="hover:text-[#E9C46A]">মোবাইল অ্যাপ ডাউনলোড</Link></li>
            </ul>
          </div>

          {/* Pro Studio Tools (moved from Navbar for cleaner header) */}
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#E9C46A]">
              স্টুডিও টুলস
            </p>
            <ul className="space-y-2 text-xs font-medium text-white/80">
              <li><Link href="/reel-maker" className="font-bold text-[#E9C46A] hover:underline">🔥 ৯:১৬ ভিডিও রিলস মেকার</Link></li>
              <li><Link href="/carousel" className="hover:text-[#E9C46A]">ক্যারোসেল মেকার</Link></li>
              <li><Link href="/batch" className="hover:text-[#E9C46A]">ব্যাচ কার্ড জেনারেটর</Link></li>
              <li><Link href="/brand-kit" className="hover:text-[#E9C46A]">ব্র্যান্ড কিট সেটআপ</Link></li>
              <li><Link href="/learn" className="hover:text-[#E9C46A]">টিউটোরিয়াল ও গাইড</Link></li>
              <li><Link href="/#upgrade" className="hover:text-[#E9C46A]">প্রিমিয়াম আপগ্রেড</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#E9C46A]">
              সাপোর্ট ও যোগাযোগ
            </p>
            <p className="mb-3 text-xs text-white/70">
              সাবস্ক্রিপশন, কাস্টম টেমপ্লেট বা যেকোনো সাহায্যের জন্য হোয়াটসঅ্যাপে মেসেজ দিন।
            </p>
            <a
              href={getWhatsAppUrl("আসসালামু আলাইকুম, Photo Card সম্পর্কে জানতে চাই।")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366]/20 px-4 py-2 text-xs font-extrabold text-[#6ee7b7] transition hover:bg-[#25D366]/30"
            >
              WhatsApp: {SITE_CONFIG.whatsappRaw}
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-center text-[11px] text-white/60">
          © ২০২৬ Photo Card · বাংলা নিউজ পোর্টাল ও কনটেন্ট ক্রিয়েটরদের জন্য তৈরি
        </div>
      </div>
    </footer>
  );
}
