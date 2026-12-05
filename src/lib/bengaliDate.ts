/**
 * Bengali (Bangabda), Gregorian (Bengali numerals), and Hijri date formatters
 * for 1-click newspaper date badges in the Photo Card Editor.
 */

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

const GREGORIAN_BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const BANGLA_MONTHS = [
  "বৈশাখ",
  "জ্যৈষ্ঠ",
  "আষাঢ়",
  "শ্রাবণ",
  "ভাদ্র",
  "আশ্বিন",
  "কার্তিক",
  "অগ্রহায়ণ",
  "পৌষ",
  "মাঘ",
  "ফাল্গুন",
  "চৈত্র",
];

/**
 * Revised Bangla Academy calendar (Bangladesh official Bangabda).
 * Starts April 14 (1 Boishakh).
 */
export function getBanglaCalendarDate(date = new Date()): string {
  const y = date.getFullYear();
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const startOfYear = new Date(y, 3, 14); // April 14
  let banglaYear = y - 593;
  let refStart = startOfYear;

  if (date < startOfYear) {
    banglaYear = y - 594;
    refStart = new Date(y - 1, 3, 14);
  }

  const diffDays = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(refStart.getFullYear(), refStart.getMonth(), refStart.getDate())) /
      86400000
  );

  // Revised Bangladesh calendar month lengths: first 6 months = 31 days, next 5 = 30 days (Falgun = 29 or 30 in leap year), Chaitra = 30
  const refYearLeap =
    ((refStart.getFullYear() + 1) % 4 === 0 && (refStart.getFullYear() + 1) % 100 !== 0) ||
    (refStart.getFullYear() + 1) % 400 === 0;
  const monthDays = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, refYearLeap || isLeap ? 30 : 29, 30];

  let rem = diffDays;
  let mIdx = 0;
  while (mIdx < 11 && rem >= monthDays[mIdx]) {
    rem -= monthDays[mIdx];
    mIdx++;
  }
  const day = rem + 1;
  return `${toBanglaDigits(day)} ${BANGLA_MONTHS[mIdx]} ${toBanglaDigits(banglaYear)}`;
}

export function getGregorianBanglaDate(date = new Date()): string {
  return `${toBanglaDigits(date.getDate())} ${GREGORIAN_BN_MONTHS[date.getMonth()]} ${toBanglaDigits(date.getFullYear())}`;
}

export function getHijriBanglaDate(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat("bn-BD-u-ca-islamic", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
    return formatted.replace(/\s*যুগ$/g, "").trim();
  } catch {
    return getGregorianBanglaDate(date);
  }
}
