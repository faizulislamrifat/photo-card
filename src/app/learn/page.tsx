import Link from "next/link";
import { BookOpen, Keyboard, Layers, Palette, Smartphone, Sparkles } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function LearnPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2A9D8F]/15 px-3 py-0.5 text-xs font-bold text-[#2A9D8F]">
            <BookOpen className="h-3.5 w-3.5" /> ব্যবহারবিধি ও প্রো টিপস
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#264653] sm:text-3xl dark:text-white">
            Photo Card দিয়ে দ্রুত কাজ করার গাইড
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            কম্পিউটার এবং মোবাইল — উভয় ডিভাইসেই ৫ সেকেন্ডে নিউজ ফটো কার্ড বানানোর কৌশল শিখে নিন
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#264653]/12 bg-white p-6 dark:border-white/10 dark:bg-[#13262f]">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2A9D8F]/15 text-[#2A9D8F]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              ১. নিউজ লিংক থেকে অটো কার্ড
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              হোমপেজ বা এডিটরের উপরের লিংক বক্সে যেকোনো নিউজ লিংক পেস্ট করে <strong>লোড</strong> বাটনে ক্লিক করুন। শিরোনাম ও ছবি অটো বসে যাবে। এরপর <strong>টেক্সট</strong> ট্যাব থেকে যেকোনো শব্দে ক্লিক করে হাইলাইট রঙ দিন।
            </p>
          </div>

          <div className="rounded-2xl border border-[#264653]/12 bg-white p-6 dark:border-white/10 dark:bg-[#13262f]">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4A261]/20 text-[#E76F51]">
              <Palette className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              ২. ব্র্যান্ড কিট ও কাস্টম ফন্ট
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <Link href="/brand-kit" className="font-bold text-[#2A9D8F] underline">ব্র্যান্ড কিট</Link> পেজে একবার আপনার পোর্টালের লোগো, ওয়েবসাইট ও ফন্ট সেভ করে রাখুন। নতুন কার্ড খুললেই সব অটো বসে যাবে। এছাড়া <strong>স্টাইল</strong> ট্যাবে নিজের `.ttf/.otf/.woff2` ফন্ট আপলোড করতে পারবেন।
            </p>
          </div>

          <div className="rounded-2xl border border-[#264653]/12 bg-white p-6 dark:border-white/10 dark:bg-[#13262f]">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#264653]/12 text-[#264653] dark:bg-[#E9C46A]/15 dark:text-[#E9C46A]">
              <Smartphone className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              ৩. মোবাইল ইউজার গাইড ও PWA
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              মোবাইল ব্রাউজারের মেনু থেকে <strong>Add to Home Screen</strong> ক্লিক করে Photo Card অ্যাপ হিসেবে ইনস্টল করে নিতে পারবেন। সব কাজ ব্রাউজারে অফলাইনে সেভ থাকে।
            </p>
          </div>

          <div className="rounded-2xl border border-[#264653]/12 bg-white p-6 dark:border-white/10 dark:bg-[#13262f]">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E76F51]/15 text-[#E76F51]">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              ৪. ব্যাচ (Bulk) জেনারেটর ও স্প্লিট কার্ড
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              একসাথে অনেকগুলো কার্ড বানাতে <Link href="/batch" className="font-bold text-[#2A9D8F] underline">ব্যাচ কার্ড</Link> পেজ ব্যবহার করুন। আর ২-ছবির তুলনা বা ক্রিকেট ক্ল্যাশ থাম্বনেইলের জন্য <strong>থাম্বনেইল</strong> ক্যাটাগরির স্প্লিট টেমপ্লেট বেছে নিন।
            </p>
          </div>
        </div>

        {/* Keyboard Shortcuts Table */}
        <section className="mt-8 rounded-2xl border border-[#264653]/12 bg-white p-6 dark:border-white/10 dark:bg-[#13262f]">
          <div className="mb-4 flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-[#2A9D8F]" />
            <h2 className="text-lg font-bold text-[#264653] dark:text-white">
              স্টুডিও কিবোর্ড শর্টকাট
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              ["Ctrl + Z", "Undo (আগের ধাপে ফিরুন)"],
              ["Ctrl + Y", "Redo (পরের ধাপে যান)"],
              ["Ctrl + S", "ম্যানুয়ালি প্রজেক্ট সেভ করুন"],
              ["Ctrl + V", "ক্লিপবোর্ড থেকে সরাসরি ছবি পেস্ট"],
              ["Space + Drag", "ক্যানভাস প্যান / সরানো"],
              ["Mouse Wheel", "ক্যানভাস জুম ইন / জুম আউট"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-white/5"
              >
                <kbd className="rounded-md bg-[#264653] px-2.5 py-1 font-mono text-[11px] font-bold text-[#E9C46A]">
                  {k}
                </kbd>
                <span className="font-medium text-slate-700 dark:text-slate-200">{v}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
