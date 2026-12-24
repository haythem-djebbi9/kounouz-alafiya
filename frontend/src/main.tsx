import {StrictMode, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {QueryClientProvider} from '@tanstack/react-query';
import {AppRouter} from './AppRouter';
import {AuthProvider} from './lib/auth-context';
import {OverrideReasonDialog} from './components/OverrideReasonDialog';
import {queryClient} from './lib/query-client';
import {LanguageRouter} from './i18n/LanguageRouter';
import './fonts.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <LanguageRouter>
        <AuthProvider>
          {/* Le temps de charger les textes de la langue active (quelques Ko). */}
          <Suspense fallback={<div className="min-h-screen bg-[#FAF6EE]" />}>
            <AppRouter />
            <OverrideReasonDialog />
          </Suspense>
        </AuthProvider>
      </LanguageRouter>
    </QueryClientProvider>
  </StrictMode>,
);
