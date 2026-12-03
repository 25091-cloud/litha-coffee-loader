import type { Locale, LoaderTexts } from './types';

export const LOCALES: Record<Locale, LoaderTexts> = {
  fr: {
    title: 'Préparation de votre café…',
    ready: 'Votre café est prêt ☕',
    enjoy: 'Bonne dégustation !',
    tagline: 'Made with respect',
    close: 'Fermer',
    almost: 'Presque prêt…',
    scene: 'Une machine Litha Espresso remplit un verre de café',
    messages: [
      'Mouture en cours…',
      'Torréfié au feu de bois…',
      'Arrivé à la voile, pas en cargo…',
      'Payé au juste prix aux producteurs…',
      'Emballage biosourcé…',
      'Extraction à 9 bars…',
    ],
  },
  en: {
    title: 'Brewing your coffee…',
    ready: 'Your coffee is ready ☕',
    enjoy: 'Enjoy!',
    tagline: 'Made with respect',
    close: 'Close',
    almost: 'Almost ready…',
    scene: 'A Litha Espresso machine filling a glass of coffee',
    messages: [
      'Grinding the beans…',
      'Roasted over a wood fire…',
      'Shipped by sail, not by freighter…',
      'Fair prices paid to growers…',
      'Bio-sourced packaging…',
      'Extracting at 9 bar…',
    ],
  },
  ar: {
    title: 'جارٍ تحضير قهوتك…',
    ready: 'قهوتك جاهزة ☕',
    enjoy: 'بالهناء والشفاء!',
    tagline: 'Made with respect',
    close: 'إغلاق',
    almost: 'أوشكت على الجاهزية…',
    scene: 'آلة ليثا إسبريسو تملأ كوباً زجاجياً بالقهوة',
    messages: [
      'جارٍ طحن البن…',
      'محمَّص على نار الحطب…',
      'وصل بالشراع، لا بسفن الشحن…',
      'سعر عادل يُدفع للمزارعين…',
      'تغليف من مواد حيوية…',
      'استخلاص بضغط 9 بار…',
    ],
  },
};

/** Map a locale option (or a BCP 47 tag) to a built-in locale. */
export function resolveLocale(locale?: string, navLang?: string): Locale {
  let l = (locale || 'fr').toLowerCase();
  if (l === 'auto') {
    l = (navLang ?? (typeof navigator !== 'undefined' ? navigator.language : '') ?? '').toLowerCase();
    return (['fr', 'ar'] as const).find((k) => l.startsWith(k)) || 'en';
  }
  return (Object.keys(LOCALES) as Locale[]).find((k) => l.startsWith(k)) || 'fr';
}

/** Text direction of a built-in locale. */
export const dirOf = (l: Locale): 'rtl' | 'ltr' => (l === 'ar' ? 'rtl' : 'ltr');
