import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FlaskConical, Lightbulb, MapPin, MapPinned, Route, ShieldCheck, ShoppingBag, Sprout } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { roleHomePath } from '../lib/role-routing';
import { usePageMeta } from '../lib/page-meta';
import type { Role } from '../lib/api-types';
import { Logo } from '../components/Logo';
import { Card } from '../design-system';

// Guide intégré : le parcours complet d'un miel, puis une fiche par rôle.
// L'onglet se partage par l'adresse (/guide?profil=verification) : chaque
// espace y renvoie directement sur la fiche de son rôle (page « Aide »).
type GuideTab = 'journey' | 'consumer' | 'producer' | 'agent' | 'verifier' | 'admin';
type RoleKey = Exclude<GuideTab, 'journey'>;

const TABS: { key: GuideTab; param: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'journey', param: 'parcours', icon: Route },
  { key: 'consumer', param: 'client', icon: ShoppingBag },
  { key: 'producer', param: 'producteur', icon: Sprout },
  { key: 'agent', param: 'agent', icon: MapPinned },
  { key: 'verifier', param: 'verification', icon: FlaskConical },
  { key: 'admin', param: 'admin', icon: ShieldCheck },
];

const TAB_BY_ROLE: Record<Role, GuideTab> = {
  CONSUMER: 'consumer',
  PRODUCER: 'producer',
  FIELD_AGENT: 'agent',
  VERIFICATION_TEAM: 'verifier',
  ADMIN: 'admin',
};

// Les paramètres « profil » sont aussi ceux de guidePathForRole (role-routing.ts).
const ROLE_TONE: Record<RoleKey, string> = {
  consumer: 'bg-amber-50 text-amber-800 border-amber-200',
  producer: 'bg-lime-50 text-lime-800 border-lime-200',
  agent: 'bg-sky-50 text-sky-800 border-sky-200',
  verifier: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  admin: 'bg-stone-100 text-stone-800 border-stone-300',
};

interface GuideStep {
  role?: RoleKey;
  title: string;
  body: string;
}

export const GuidePage: React.FC = () => {
  const { t } = useTranslation(['guide', 'common']);
  const { isAuthenticated, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const requested = TABS.find((tab) => tab.param === searchParams.get('profil'))?.key;
  const activeTab: GuideTab = requested ?? (user ? TAB_BY_ROLE[user.role] : 'journey');

  const selectTab = (key: GuideTab) => {
    const param = TABS.find((tab) => tab.key === key)!.param;
    setSearchParams({ profil: param }, { replace: true });
  };

  const steps = t(`guide:${activeTab}.steps`, { returnObjects: true }) as GuideStep[];
  const tips = t(`guide:${activeTab}.tips`, { returnObjects: true }) as string[];

  usePageMeta(t('guide:title'), t('guide:intro'));

  return (
    <div className="min-h-screen bg-[#FAF6EE]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/" className="inline-block mb-6">
          <Logo compact />
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0C261B] mb-1">{t('guide:title')}</h1>
        <p className="text-sm text-gray-600 mb-6">{t('guide:intro')}</p>

        <div role="tablist" aria-label={t('guide:title')} className="flex flex-wrap gap-2 mb-6 border-b border-[#EAE1D2] pb-4">
          {TABS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => selectTab(key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                activeTab === key
                  ? 'bg-[#0C261B] text-white'
                  : 'bg-white text-[#0C261B] border border-[#EAE1D2] hover:bg-[#FAF6EE]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {t(`guide:tabs.${key}`)}
            </button>
          ))}
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-[#0C261B] mb-3">{t(`guide:${activeTab}.heading`)}</h2>

        <div className="flex items-start gap-2 rounded-xl border border-[#EAE1D2] bg-white px-4 py-3 mb-5 text-sm text-[#3F524B]">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#D49B37]" aria-hidden="true" />
          <p>
            <span className="font-bold text-[#0C261B]">{t('guide:whereLabel')}</span>{' '}
            {t(`guide:${activeTab}.where`)}
          </p>
        </div>

        <ol className="space-y-3 mb-6">
          {Array.isArray(steps) &&
            steps.map((step, i) => (
              <li key={step.title}>
                <Card className="flex gap-4">
                  <span className="shrink-0 w-8 h-8 rounded-full bg-[#0C261B] text-white font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    {step.role && (
                      <span
                        className={`inline-block mb-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border ${ROLE_TONE[step.role]}`}
                      >
                        {t(`guide:roles.${step.role}`)}
                      </span>
                    )}
                    <p className="font-bold text-[#0C261B] mb-0.5">{step.title}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{step.body}</p>
                  </div>
                </Card>
              </li>
            ))}
        </ol>

        {Array.isArray(tips) && tips.length > 0 && (
          <section className="rounded-xl border border-[#D49B37]/40 bg-[#FAF0DC] px-4 py-4 mb-8" aria-labelledby="guide-tips">
            <h3 id="guide-tips" className="flex items-center gap-2 text-sm font-bold text-[#0C261B] mb-2">
              <Lightbulb className="w-4 h-4 text-[#96661A]" aria-hidden="true" />
              {t('guide:tipsTitle')}
            </h3>
            <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#3F524B] leading-relaxed marker:text-[#D49B37]">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg border border-[#D5C7B0] text-sm font-bold text-[#0C261B] hover:bg-white transition-colors"
          >
            {t('guide:backHome')}
          </Link>
          {isAuthenticated && user && user.role !== 'CONSUMER' && (
            <Link
              to={roleHomePath(user.role)}
              className="px-5 py-2.5 rounded-lg bg-[#0C261B] text-white text-sm font-bold hover:bg-[#143B2B] transition-colors"
            >
              {t('guide:mySpace')}
            </Link>
          )}
          {!isAuthenticated && (
            <Link
              to="/connexion"
              className="px-5 py-2.5 rounded-lg bg-[#0C261B] text-white text-sm font-bold hover:bg-[#143B2B] transition-colors"
            >
              {t('guide:loginCta')}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
