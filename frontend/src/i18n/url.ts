// La langue fait partie de l'adresse : /ar, /fr, /en, suivis de la page
// (/fr/blog, /ar/producteur…). Le reste de l'application ignore ce préfixe :
// il est retiré et rajouté par LanguageRouter.

export const SUPPORTED_LANGUAGES = ['ar', 'fr', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function isSupportedLanguage(value: string | null | undefined): value is SupportedLanguage {
  return !!value && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/** « /fr/blog » → { lang: 'fr', path: '/blog' } ; « /blog » → { lang: null, path: '/blog' }. */
export function splitLanguagePath(pathname: string): { lang: SupportedLanguage | null; path: string } {
  const first = pathname.split('/')[1];
  if (!isSupportedLanguage(first)) return { lang: null, path: pathname || '/' };
  return { lang: first, path: pathname.slice(first.length + 1) || '/' };
}

/** (« fr », « /blog ») → « /fr/blog » ; l'accueil est « /fr », sans barre finale. */
export function withLanguage(lang: string, path: string): string {
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}
