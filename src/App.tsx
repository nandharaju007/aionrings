import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
const SmartRingGuidePage = lazy(() => import("./pages/SmartRingGuidePage"));
const SleepTrackingRingPage = lazy(() => import("./pages/guide/SleepTrackingRingPage"));
const RecoveryRingPage = lazy(() => import("./pages/guide/RecoveryRingPage"));
const StressTrackingRingPage = lazy(() => import("./pages/guide/StressTrackingRingPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const BlogArticlePage = lazy(() => import("./pages/BlogArticlePage"));
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
const ShopPage = lazy(() => import("./pages/ShopPage"));
const RingPage = lazy(() => import("./pages/RingPage"));
const SizeChartPage = lazy(() => import("./pages/SizeChartPage"));
const SizingKitPage = lazy(() => import("./pages/SizingKitPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const CookiePolicyPage = lazy(() => import("./pages/CookiePolicyPage"));
const CISPolicyPage = lazy(() => import("./pages/CISPolicyPage"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage"));
const AccessibilityPage = lazy(() => import("./pages/AccessibilityPage"));
const TrademarksPage = lazy(() => import("./pages/TrademarksPage"));
const PreOrderPage = lazy(() => import("./pages/PreOrderPage"));
const AdminReservationsPage = lazy(() => import("./pages/AdminReservationsPage"));
const PayPage = lazy(() => import("./pages/PayPage"));
const PartnersPage = lazy(() => import("./pages/PartnersPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const AppDownloadPage = lazy(() => import("./pages/AppDownloadPage"));
const SocialEmbedsPage = lazy(() => import("./pages/SocialEmbedsPage"));
const CampaignPage = lazy(() => import("./pages/CampaignPage"));
import { CookieConsent } from "./components/CookieConsent";
import ScrollToTop from "./components/ScrollToTop";
const NotFound = lazy(() => import("./pages/NotFound"));
const DeleteAccountRedirect = lazy(() => import("./pages/DeleteAccountRedirect"));
const BenchPage = lazy(() => import("./pages/BenchPage"));
const BenchSourcesPage = lazy(() => import("./pages/BenchSourcesPage"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          {/* Only the homepage ships in the first download; every other page loads when visited. */}
          <Suspense fallback={<div className="min-h-screen bg-canvas" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/ring" element={<RingPage />} />
            <Route path="/size-chart" element={<SizeChartPage />} />
            <Route path="/sizing-kit" element={<SizingKitPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/preorder" element={<PreOrderPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/smart-ring-guide" element={<SmartRingGuidePage />} />
            <Route path="/smart-ring-guide/sleep-tracking-ring" element={<SleepTrackingRingPage />} />
            <Route path="/smart-ring-guide/recovery-ring" element={<RecoveryRingPage />} />
            <Route path="/smart-ring-guide/stress-tracking-ring" element={<StressTrackingRingPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogArticlePage />} />
            <Route path="/app" element={<AppDownloadPage />} />
            <Route path="/social-embeds" element={<SocialEmbedsPage />} />
            <Route path="/campaign" element={<CampaignPage />} />
            <Route path="/admin" element={<AdminReservationsPage />} />
            <Route path="/pay/:token" element={<PayPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="/cis-policy" element={<CISPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="/trademarks" element={<TrademarksPage />} />
            <Route path="/delete-account" element={<DeleteAccountRedirect />} />
            <Route path="/bench" element={<BenchPage />} />
            <Route path="/bench/sources" element={<BenchSourcesPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <CookieConsent />
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
