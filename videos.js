/* INOVEX Academy — landing page videos.
   One entry per video: an MP4 in the "videos" folder (src + poster) or a YouTube ID (youtube: '...').
   Leave the list empty to show "coming soon" tiles. */
window.ACADEMY_VIDEOS = [
  { src: '/videos/academy-5.mp4', poster: '/videos/academy-5.jpg', uploaded: '2026-12-17', duration: 'PT35S', portrait: true,
    title: { en: 'PC-101 first cohort — thank you, GGC-UNIDAR', ar: 'الدفعة الأولى من دورة PC-101 — شكرًا GGC-UNIDAR', ur: 'PC-101 کا پہلا بیچ — شکریہ GGC-UNIDAR', hi: 'PC-101 का पहला बैच — धन्यवाद GGC-UNIDAR' } },
  { src: '/videos/academy-1.mp4', poster: '/videos/academy-1.jpg',
    title: { en: 'WAGNER automatic powder booth in production', ar: 'كابينة بودرة WAGNER الآلية أثناء الإنتاج', ur: 'WAGNER خودکار پاؤڈر بوتھ پیداوار میں', hi: 'उत्पादन में WAGNER स्वचालित पाउडर बूथ' } },
  { src: '/videos/academy-2.mp4', poster: '/videos/academy-2.jpg',
    title: { en: 'Walk-through of a powder coating line', ar: 'جولة في خط طلاء بالبودرة', ur: 'پاؤڈر کوٹنگ لائن کا جائزہ', hi: 'पाउडर कोटिंग लाइन का भ्रमण' } },
  { src: '/videos/academy-3.mp4', poster: '/videos/academy-3.jpg',
    title: { en: 'Profiles moving through the WAGNER booth', ar: 'مرور القطاعات عبر كابينة WAGNER', ur: 'WAGNER بوتھ سے گزرتے پروفائلز', hi: 'WAGNER बूथ से गुज़रते प्रोफ़ाइल' } },
  { src: '/videos/academy-4.mp4', poster: '/videos/academy-4.jpg',
    title: { en: 'Automatic guns spraying inside the booth', ar: 'المسدسات الآلية أثناء الرش داخل الكابينة', ur: 'بوتھ کے اندر خودکار گنز اسپرے کرتی ہوئیں', hi: 'बूथ के अंदर स्प्रे करती स्वचालित गन' } }
];

/* Featured promo film on the home page — Arabic page shows the Arabic film, all other languages the English one. */
window.ACADEMY_PROMO = {
  en: { src: '/videos/promo-en.mp4', poster: '/videos/promo-en.jpg', duration: 'PT1M5S', uploaded: '2026-11-23' },
  ar: { src: '/videos/promo-ar.mp4', poster: '/videos/promo-ar.jpg', duration: 'PT1M5S', uploaded: '2026-11-23' }
};
