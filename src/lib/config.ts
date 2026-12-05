export const SITE_CONFIG = {
  brandName: "Photo Card",
  whatsappRaw: "01834581975",
  whatsappIntl: "8801834581975",
  whatsappDisplay: "+880 1834-581975",
  bkashNumber: "01348234780",
  nagadNumber: "01834581975",
  banglaQrNumber: "013482347805",
  banglaQrImage: "/payment/bangla-qr-code.png",
  banglaQrPoster: "/payment/bangla-qr.jpg",
};

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappIntl}?text=${encodeURIComponent(message)}`;
}

export function getPlanOrderWhatsAppUrl(planName: string, price: string): string {
  return getWhatsAppUrl(
    `আসসালামু আলাইকুম, আমি Photo Card-এর "${planName}" (${price}) প্যাকেজটি অর্ডার করতে চাই।`
  );
}
