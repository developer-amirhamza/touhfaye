import Hero from "./components/Hero";
import TrustStrip from "./components/TrustStrip";
import CategoryCircles from "./components/CategoryCircles";
import CategoryWiseProducts from "./components/CategoryWiseProducts";
import Spotlight from "./components/Spotlight";
import FeaturedCollections from "./components/FeaturedCollections";
import TestimonialsSection from "./components/TestimonialsSection";
import JournalPreview from "./components/JournalPreview";
import HomeFaq from "./components/HomeFaq";

// Section order follows the website audit (section 5.1): hero → trust →
// categories → bestsellers → full collection → signature candle → reviews
// → combo offers → short FAQ → journal. "New arrivals" was dropped because
// it showed the same products as the collection grid.
export default function Home() {
  return (
    <div className="bg-background">
      <Hero />
      <TrustStrip />
      <CategoryCircles />
      <FeaturedCollections tags={['BEST_SELLER']} limit={4} />
      <CategoryWiseProducts />
      <Spotlight />
      <TestimonialsSection />
      <FeaturedCollections tags={['COMBO_PACKAGE']} limit={4} />
      <HomeFaq />
      <JournalPreview />
    </div>
  );
}
