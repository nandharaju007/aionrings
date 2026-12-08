import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SmartRingGuidePage from "./pages/SmartRingGuidePage";
import SleepTrackingRingPage from "./pages/guide/SleepTrackingRingPage";
import RecoveryRingPage from "./pages/guide/RecoveryRingPage";
import StressTrackingRingPage from "./pages/guide/StressTrackingRingPage";
import BlogPage from "./pages/BlogPage";
import BlogArticlePage from "./pages/BlogArticlePage";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import ShopPage from "./pages/ShopPage";
import RingPage from "./pages/RingPage";
import SizeChartPage from "./pages/SizeChartPage";
import SizingKitPage from "./pages/SizingKitPage";
import FAQPage from "./pages/FAQPage";
import CheckoutPage from "./pages/CheckoutPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import CookiePolicyPage from "./pages/CookiePolicyPage";
import CISPolicyPage from "./pages/CISPolicyPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";
import AccessibilityPage from "./pages/AccessibilityPage";
import TrademarksPage from "./pages/TrademarksPage";
import PreOrderPage from "./pages/PreOrderPage";
import AdminReservationsPage from "./pages/AdminReservationsPage";
import PartnersPage from "./pages/PartnersPage";
import SupportPage from "./pages/SupportPage";
import ContactPage from "./pages/ContactPage";
import AppDownloadPage from "./pages/AppDownloadPage";
import SocialEmbedsPage from "./pages/SocialEmbedsPage";
import CampaignPage from "./pages/CampaignPage";
import { CookieConsent } from "./components/CookieConsent";
import { WinterSnow } from "./components/WinterSnow";
import ScrollToTop from "./components/ScrollToTop";
import NotFound from "./pages/NotFound";
import DeleteAccountRedirect from "./pages/DeleteAccountRedirect";
import BenchPage from "./pages/BenchPage";
import BenchSourcesPage from "./pages/BenchSourcesPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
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
          <CookieConsent />
          <WinterSnow />
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
