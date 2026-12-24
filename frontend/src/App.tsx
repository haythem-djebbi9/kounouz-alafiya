/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { PageView, Product, CartItem, cartLineKey } from './types';
import { usePublicCategories, usePublicProducts } from './lib/marketplace-hooks';
import { toMockProduct } from './lib/product-adapter';
import { useAuth } from './lib/auth-context';
import { Layers, Tag } from 'lucide-react';
import type { CategoryFilter } from './components/ProductsPage';

// Layout Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';

// Home Page Components
import { HeroSection } from './components/HeroSection';
import { FeaturesBar } from './components/FeaturesBar';
import { DiscoverTreasures } from './components/DiscoverTreasures';
import { NatureToTable } from './components/NatureToTable';
import { VerificationSection } from './components/VerificationSection';
import { StorySection } from './components/StorySection';
import { QualityProcess } from './components/QualityProcess';
import { FromWorldSection } from './components/FromWorldSection';
import { HomeFaq } from './components/home/HomeFaq';

// Page Views
import { ProductsPage } from './components/ProductsPage';
import { StoryPage } from './components/StoryPage';
import { VerificationPage } from './components/VerificationPage';
import { BlogPage } from './components/BlogPage';
import { HelpSupportPanel } from './components/support/HelpSupportPanel';
import { SettingsPanel } from './components/settings/SettingsPanel';
import { ProductDetailPage } from './components/ProductDetailPage';

// Modals & Drawers
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { AccountModal } from './components/AccountModal';
import { ArticleModal } from './components/ArticleModal';
import { InteractiveBee } from './components/InteractiveBee';
import { NotFoundSection } from './components/NotFoundSection';
import { SITE_URL, useJsonLd, usePageMeta } from './lib/page-meta';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation('marketplace');
  const { isAuthenticated } = useAuth();
  // Le blog a de vraies adresses (/blog, /blog/<article>) pour être partagé ;
  // les autres pages de la vitrine restent sur « / ».
  const blogMatch = location.pathname.match(/^\/blog(?:\/([^/]+))?\/?$/);
  const articleSlug = blogMatch?.[1] ? decodeURIComponent(blogMatch[1]) : null;
  // La fiche produit a aussi sa propre adresse (/produit/<id>).
  const productMatch = location.pathname.match(/^\/produit\/([^/]+)\/?$/);
  const productId = productMatch ? decodeURIComponent(productMatch[1]) : null;
  // Le routeur envoie ici toute adresse qu'il ne connaît pas. Seules « / »,
  // le blog et les fiches produit existent : le reste n'est pas l'accueil.
  const isKnownPath = location.pathname === '/' || !!blogMatch || !!productMatch;
  const [currentPage, setCurrentPage] = useState<PageView>(() =>
    blogMatch ? 'blog' : productMatch ? 'product' : 'home',
  );
  // Page de la vitrine d'où la fiche produit a été ouverte, pour y revenir.
  const productReturnPage = useRef<PageView | null>(null);
  // Page d'où l'article a été ouvert, pour y revenir à la fermeture.
  const articleReturnPath = useRef<string | null>(null);

  const { data: apiCategories } = usePublicCategories();
  const { data: apiProducts, isLoading: productsLoading } = usePublicProducts();
  const products = useMemo(() => (apiProducts ?? []).map(toMockProduct), [apiProducts]);
  // Régions réelles des producteurs du catalogue, affichées sur l'accueil.
  const producerOrigins = useMemo(
    () => [...new Set(products.flatMap((p) => (p.producerLocation ? [p.producerLocation] : [])))],
    [products],
  );

  const categories = useMemo<CategoryFilter[]>(() => {
    // Les produits sont rattachés à une catégorie "feuille" (ex: Miel de
    // Sedra), pas à sa catégorie racine (ex: Miels) — on aplatit donc l'arbre
    // pour que chaque onglet corresponde à une catégorie réellement utilisée.
    const flat = (apiCategories ?? []).flatMap((c) => [c, ...(c.children ?? [])]);
    const real = flat.map((c) => ({ id: c.slug, label: c.nom, icon: Tag }));
    return [{ id: 'all', label: t('marketplace:categories.all'), icon: Layers }, ...real];
  }, [apiCategories, t]);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const selectedProduct = useMemo(
    () => (productId ? products.find((p) => p.id === productId) ?? null : null),
    [productId, products],
  );

  // Un titre par page : avant, toutes portaient celui de l'accueil.
  const pageTitles: Partial<Record<PageView, string>> = {
    products: t('marketplace:nav.shop'),
    story: t('marketplace:nav.story'),
    verify: t('marketplace:nav.verify'),
    contact: t('marketplace:nav.contact'),
    help: t('marketplace:nav.help'),
    blog: t('marketplace:footer.blog'),
    settings: t('common:seo.settings'),
  };
  const pageTitle = !isKnownPath
    ? t('common:seo.notFound.title')
    : currentPage === 'product'
      ? selectedProduct?.name
      : pageTitles[currentPage];
  usePageMeta(pageTitle, currentPage === 'product' ? selectedProduct?.description : undefined);

  // Fiche produit : nom, image, prix et disponibilité pour les résultats
  // enrichis de Google. Ni note ni avis : le site n'en recueille pas.
  useJsonLd(
    'product',
    isKnownPath && currentPage === 'product' && selectedProduct
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: selectedProduct.name,
          description: selectedProduct.description,
          image: selectedProduct.images.map((src) => (src.startsWith('http') ? src : SITE_URL + src)),
          sku: selectedProduct.batchCode,
          brand: { '@type': 'Brand', name: 'Kounouz Alafiya' },
          offers: {
            '@type': 'Offer',
            url: `${SITE_URL}/${i18n.language}/produit/${encodeURIComponent(selectedProduct.id)}`,
            priceCurrency: 'TND',
            price: selectedProduct.price,
            availability:
              (selectedProduct.variants ?? []).some((v) => v.stock > 0) || !selectedProduct.variants?.length
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        }
      : null,
  );

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  // Scroll to top on navigation
  const handleNavigate = (page: PageView) => {
    // "Paramètres" exige un compte — sans connexion, on envoie vers la page
    // de connexion unique plutôt que d'afficher une page vide.
    if (page === 'settings' && !isAuthenticated) {
      navigate('/connexion');
      return;
    }
    setCurrentPage(page);
    const target = page === 'blog' ? '/blog' : '/';
    if (location.pathname !== target) navigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Retour / avance du navigateur entre « / », « /blog » et « /produit/<id> ».
  useEffect(() => {
    if (location.pathname === '/blog' || location.pathname === '/blog/') setCurrentPage('blog');
    else if (/^\/produit\/[^/]+\/?$/.test(location.pathname)) setCurrentPage('product');
    else if (location.pathname === '/') {
      setCurrentPage((page) => {
        if (page === 'product') return productReturnPage.current ?? 'home';
        return page === 'blog' ? 'home' : page;
      });
    }
  }, [location.pathname]);

  const openProduct = useCallback(
    (product: Product) => {
      setIsSearchOpen(false);
      if (currentPage !== 'product') productReturnPage.current = currentPage;
      navigate(`/produit/${encodeURIComponent(product.id)}`);
      window.scrollTo({ top: 0 });
    },
    [currentPage, navigate],
  );

  const closeProduct = () => {
    const returnPage = productReturnPage.current;
    productReturnPage.current = null;
    handleNavigate(returnPage && returnPage !== 'blog' ? returnPage : 'products');
  };

  const openArticle = useCallback(
    (slug: string) => {
      if (!articleSlug) articleReturnPath.current = location.pathname;
      navigate(`/blog/${encodeURIComponent(slug)}`);
    },
    [articleSlug, location.pathname, navigate],
  );

  const closeArticle = useCallback(() => {
    if (articleReturnPath.current !== null) {
      articleReturnPath.current = null;
      navigate(-1);
    } else {
      // Article ouvert directement par son lien : on reste sur le blog.
      navigate('/blog', { replace: true });
    }
  }, [navigate]);

  const handleAddToCart = (
    product: Product,
    quantity = 1,
    weight = product.weight,
    variantId?: string,
    unitPrice?: number,
  ) => {
    // Ajout rapide depuis une carte : format par défaut du produit.
    const variant =
      product.variants?.find((v) => v.id === variantId) ??
      product.variants?.find((v) => v.packageSize === weight);
    const line: CartItem = {
      product,
      quantity,
      selectedWeight: variant?.packageSize ?? weight,
      variantId: variant?.id ?? variantId,
      unitPrice: variant?.price ?? unitPrice ?? product.price,
    };
    const key = cartLineKey(line);
    setCartItems((prev) => {
      const existing = prev.find((item) => cartLineKey(item) === key);
      if (existing) {
        return prev.map((item) =>
          cartLineKey(item) === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, line];
    });
  };

  const handleUpdateQuantity = (lineKey: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(lineKey);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (cartLineKey(item) === lineKey ? { ...item, quantity } : item))
    );
  };

  const handleRemoveFromCart = (lineKey: string) => {
    setCartItems((prev) => prev.filter((item) => cartLineKey(item) !== lineKey));
  };

  const handleCheckoutSuccess = () => {
    setCartItems([]);
  };

  // Le formulaire de recherche reste dans la coquille de la vitrine (page
  // interne "verify") ; seul le RÉSULTAT (identifiant connu) quitte la SPA
  // pour la vraie page /verify/:identifier — voir PublicVerifyPage.
  const handleOpenVerify = () => handleNavigate('verify');
  const handleVerifyProduct = (product: Product) => {
    if (product.qrId) {
      navigate(`/verify/${product.qrId}`);
    } else {
      // « /verify » seul n'est pas une adresse : la page de vérification
      // de la vitrine vit sur « / ».
      handleOpenVerify();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#0C261B] selection:bg-[#D49B37] selection:text-white">

      {/* Top Main Navigation Header */}
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenVerify={handleOpenVerify}
        onOpenAccount={() => setIsAccountOpen(true)}
        cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
      />

      {/* Main Content Area Based on Page Selection */}
      <main className="flex-grow">
        {!isKnownPath ? (
          <NotFoundSection onHome={() => handleNavigate('home')} onVerify={handleOpenVerify} />
        ) : (
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {/* Les animations décoratives respectent « réduire les animations ». */}
              <MotionConfig reducedMotion="user">
                {/* 1. Accueil : promesse + accès direct à la boutique et à la vérification */}
                <HeroSection
                  onDiscover={() => handleNavigate('products')}
                  onVerify={handleOpenVerify}
                  featured={products.find((p) => p.batchCode)}
                />

                {/* 2. Quatre garanties concrètes */}
                <FeaturesBar />

                {/* 3. Produits vérifiés, prix en dinars */}
                <DiscoverTreasures
                  products={products}
                  loading={productsLoading}
                  onSelectProduct={openProduct}
                  onAddToCart={(p) => handleAddToCart(p, 1, p.weight)}
                  onViewAll={() => handleNavigate('products')}
                />

                {/* 4. Parcours de confiance : du producteur au scan */}
                <QualityProcess />

                {/* 5. Vérifier un produit (QR / code) */}
                <VerificationSection />

                {/* 6. Terroir tunisien */}
                <NatureToTable
                  onDiscoverStory={() => handleNavigate('story')}
                  origins={producerOrigins}
                />

                {/* 7. Notre histoire + appel aux apiculteurs */}
                <StorySection onReadMore={() => handleNavigate('story')} />

                {/* 8. Articles */}
                <FromWorldSection
                  onOpenArticle={openArticle}
                  onShowAll={() => handleNavigate('blog')}
                />

                {/* 9. Questions fréquentes */}
                <HomeFaq onContact={() => handleNavigate('contact')} />
              </MotionConfig>
            </motion.div>
          )}

          {currentPage === 'products' && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <ProductsPage
                products={products}
                categories={categories}
                onSelectProduct={openProduct}
                onAddToCart={(p) => handleAddToCart(p, 1, p.weight)}
                onOpenArticle={openArticle}
                onShowBlog={() => handleNavigate('blog')}
                onVerifyProduct={handleOpenVerify}
              />
            </motion.div>
          )}

          {currentPage === 'product' && (
            <motion.div
              key={`product-${productId ?? ''}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <ProductDetailPage
                product={selectedProduct}
                loading={productsLoading}
                products={products}
                onBack={closeProduct}
                onAddToCart={handleAddToCart}
                onSelectProduct={openProduct}
                onVerifyBatch={handleVerifyProduct}
              />
            </motion.div>
          )}

          {currentPage === 'story' && (
            <motion.div
              key="story"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <StoryPage
                onDiscoverProducts={() => handleNavigate('products')}
              />
            </motion.div>
          )}

          {currentPage === 'verify' && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <VerificationPage />
            </motion.div>
          )}

          {currentPage === 'blog' && (
            <motion.div
              key="blog"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <BlogPage onOpenArticle={openArticle} />
            </motion.div>
          )}

          {currentPage === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="max-w-5xl mx-auto px-4 sm:px-6 py-10"
            >
              <HelpSupportPanel initialTab="contact" />
            </motion.div>
          )}

          {currentPage === 'help' && (
            <motion.div
              key="help"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="max-w-5xl mx-auto px-4 sm:px-6 py-10"
            >
              <HelpSupportPanel initialTab="help" />
            </motion.div>
          )}

          {currentPage === 'settings' && isAuthenticated && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="max-w-5xl mx-auto px-4 sm:px-6 py-10"
            >
              <SettingsPanel />
            </motion.div>
          )}
        </AnimatePresence>
        )}
      </main>

      {/* Main Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenVerify={handleOpenVerify}
      />

      {/* Modals and Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={openProduct}
        products={products}
      />

      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        onNavigate={handleNavigate}
      />

      <ArticleModal
        slug={articleSlug}
        onClose={closeArticle}
        onVerify={() => {
          articleReturnPath.current = null;
          handleOpenVerify();
        }}
      />

      {/* Playful Interactive Honey Bee Companion */}
      <InteractiveBee />

    </div>
  );
}
