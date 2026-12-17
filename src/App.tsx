import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AudienceSection } from './components/AudienceSection';
import { DemoSection } from './components/DemoSection';
import { DepartmentWorkflow } from './components/DepartmentWorkflow';
import { FAQSection } from './components/FAQSection';
import { FeatureShowcase } from './components/FeatureShowcase';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MobileNavigation } from './components/MobileNavigation';
import { Navbar } from './components/Navbar';
import { PlatformOverview } from './components/PlatformOverview';
import { PricingSection } from './components/PricingSection';
import { ProblemSection } from './components/ProblemSection';
import { ReportsPreview } from './components/ReportsPreview';
import { SignInModal } from './components/SignInModal';
import { WorkflowSection } from './components/WorkflowSection';
import { siteConfig } from './config/site';

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);

  const openSignInModal = () => setIsSignInModalOpen(true);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen || isSignInModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen, isSignInModalOpen]);

  useEffect(() => {
    const baseOrigin = siteConfig.marketingBaseUrl ?? window.location.origin;
    const normalizedPath =
      window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    const canonicalHref = `${baseOrigin}${normalizedPath}`;
    const absoluteOgImage = `${baseOrigin}/og-image.jpg`;

    const existingCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (existingCanonical) {
      existingCanonical.href = canonicalHref;
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = canonicalHref;
      document.head.appendChild(link);
    }

    const upsertMeta = (attr: 'property' | 'name', key: string, content: string) => {
      const existing = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (existing) {
        existing.content = content;
      } else {
        const meta = document.createElement('meta');
        meta.setAttribute(attr, key);
        meta.content = content;
        document.head.appendChild(meta);
      }
    };

    upsertMeta('property', 'og:url', canonicalHref);
    upsertMeta('property', 'og:image', absoluteOgImage);
    upsertMeta('name', 'twitter:image', absoluteOgImage);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#F6F4EF] text-[#1E293B]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#14263D] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>

        <Navbar
          isMobileMenuOpen={isMobileMenuOpen}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenSignInModal={openSignInModal}
        />

        <MobileNavigation
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenSignInModal={openSignInModal}
        />

        <main id="main-content">
          <HeroSection />
          <ProblemSection />
          <PlatformOverview />
          <FeatureShowcase />
          <WorkflowSection />
          <DepartmentWorkflow />
          <AudienceSection />
          <ReportsPreview />
          <PricingSection />
          <DemoSection />
          <FAQSection />
          <FinalCTA onOpenSignInModal={openSignInModal} />
        </main>

        <Footer onOpenSignInModal={openSignInModal} />

        <SignInModal
          isOpen={isSignInModalOpen}
          onClose={() => setIsSignInModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
