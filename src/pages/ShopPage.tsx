import { useState } from 'react';
import { useRingPricing } from "@/hooks/use-ring-pricing";
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { CartPanel } from '@/components/CartPanel';
import { RingTryOn } from '@/components/RingTryOn';
import ringProduct from '@/assets/ring-product.jpg';
import ringHero from '@/assets/ring-hero.jpg';

const sizes = ['6', '7', '8', '9', '10', '11', '12', '13'];
const finishes = ['Midnight Black', 'Titanium Silver'];

const whatsIncluded = [
  'aiOn Ring',
  'Wireless Charging Case',
  'USB-C Charging Cable',
  'Sizing Guide',
];

export default function ShopPage() {
  const pricing = useRingPricing();
  const RING_PREORDER_PRICE = pricing.preorder;
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedFinish, setSelectedFinish] = useState<string>(finishes[0]);
  const [showSizingGuide, setShowSizingGuide] = useState(false);
  const { addItem } = useCart();

  const handleAddToCart = () => {
    if (!selectedSize || !pricing.data || pricing.isError) return;
    
    addItem({
      id: 'aion-ring',
      name: 'aiOn Ring',
      price: RING_PREORDER_PRICE,
      size: selectedSize,
      finish: selectedFinish,
      image: ringProduct,
    });
  };

  return (
    <div className="min-h-screen bg-canvas">
      <SEO
        title="Shop the aiOn Smart Wellness Ring"
        description="Explore the aiOn smart wellness ring, titanium build, multi-sensor tracking, and a daily Vitality Score. Launching soon."
        path="/shop"
        image="/og-image.jpg"
      />
      <Header />
      <CartPanel />

      <main className="pt-20">
        {/* Hero Video/Image */}
        <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
          <img
            src={ringHero}
            alt="aiOn Ring"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-canvas" />
        </section>

        {/* Product Details */}
        <section className="container mx-auto px-6 lg:px-12 py-16">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="aspect-square surface-card overflow-hidden">
                <img
                  src={ringProduct}
                  alt="aiOn Ring Product"
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Thumbnail strip */}
              <div className="flex gap-4 mt-6">
                {[ringProduct, ringHero].map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`View aiOn ring product image ${i + 1}`}
                    className="w-20 h-20 rounded-xl overflow-hidden border border-border hover:border-primary transition-colors bg-white shadow-sm"
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Details */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="eyebrow">
                The Ring
              </span>
              
              <h1 className="text-4xl md:text-5xl font-extralight mt-2 mb-4 text-ink">
                aiOn Ring
              </h1>

              <p className="text-ink-soft mb-4 leading-relaxed">
                The full circle of everyday wellness. Continuous awareness,
                effortless comfort, endless insight into your habits.
              </p>

              <Link
                to="/ring"
                className="mb-8 inline-flex items-center gap-1 text-[14px] font-medium text-primary underline-offset-4 hover:underline"
              >
                View full specs, materials &amp; size chart →
              </Link>

              {/* Excitement Block */}
              <div className="surface-card p-8 mb-8 text-center bg-white">
                <p className="text-2xl font-extralight text-ink mb-2">
                  Something extraordinary is coming
                </p>
                <p className="text-ink-soft mb-6">
                  The future of everyday wellness, crafted for your finger, designed for your life.
                </p>
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-sm text-primary font-medium tracking-wide">Launching Soon</span>
                </div>
              </div>

              {/* Teaser Highlights */}
              <div className="grid grid-cols-3 gap-6 text-center mb-10">
                <div>
                  <p className="text-2xl font-light text-ink">4–14</p>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted">Days battery, typical use, varies by settings</p>
                </div>
                <div>
                  <p className="text-2xl font-light text-ink">4g</p>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted">Featherlight</p>
                </div>
                <div>
                  <p className="text-2xl font-light text-ink">Water</p>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted">Resistant</p>
                </div>
              </div>

              {/* What's Included */}
              <div className="border-t border-border pt-8 mt-8">
                <h2 className="font-light mb-4 text-ink text-lg">What's Included</h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {whatsIncluded.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-ink-soft">
                      <Check className="w-4 h-4 text-primary" />
                      <span className="text-[15px]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>

          <div className="mt-16">
            <RingTryOn />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
