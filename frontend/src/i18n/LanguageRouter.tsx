import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Router, UNSAFE_createBrowserHistory as createBrowserHistory } from 'react-router-dom';
import i18n from './index';
import { splitLanguagePath, withLanguage } from './url';

/**
 * Remplace BrowserRouter : la langue affichée est toujours celle de l'adresse.
 *
 * Le préfixe (/ar, /fr, /en) sert de « basename » : les liens et les routes de
 * l'application restent écrits sans lui. Changer de langue réécrit l'adresse
 * sans recharger la page, donc sans perdre le panier ni un formulaire.
 */
export const LanguageRouter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history] = useState(() => createBrowserHistory({ v5Compat: true }));
  const [state, setState] = useState({ action: history.action, location: history.location });
  useLayoutEffect(() => history.listen(setState), [history]);

  const urlLanguage = splitLanguagePath(state.location.pathname).lang;

  // Adresse → langue : bouton Retour, lien vers une autre langue.
  useEffect(() => {
    if (urlLanguage && urlLanguage !== i18n.language) void i18n.changeLanguage(urlLanguage);
  }, [urlLanguage]);

  // Langue → adresse : sélecteur, paramètres du compte.
  useLayoutEffect(() => {
    const syncUrl = (lang: string) => {
      const { pathname, search, hash, state: entryState } = history.location;
      const current = splitLanguagePath(pathname);
      if (current.lang === lang) return;
      history.replace({ pathname: withLanguage(lang, current.path), search, hash }, entryState);
    };
    syncUrl(i18n.language);
    i18n.on('languageChanged', syncUrl);
    return () => i18n.off('languageChanged', syncUrl);
  }, [history]);

  return (
    <Router
      basename={urlLanguage ? `/${urlLanguage}` : '/'}
      location={state.location}
      navigationType={state.action}
      navigator={history}
    >
      {children}
    </Router>
  );
};
