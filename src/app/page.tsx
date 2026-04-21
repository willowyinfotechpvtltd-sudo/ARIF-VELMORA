import Banner from "../components/Banner";
import CategorySection from "@/components/home-category/categoryListing";
import BestSellers from "../components/bestSeller/BestSellers";
import Footer from "../components/Footer";
import CTAComponent from "@/components/CTAComponent";
import LatestList from "@/components/latest/LatestList";
import TestimonialSection from "@/components/home/TestimonialSection";
import FeatureBar from "@/components/home/FeatureBar";

export default function Homepage() {
  return (
    <div className="min-h-screen bg-white text-stone-900">
      {/* Hero */}
      <div className="reveal">
        <Banner />
      </div>

      {/* Shop by Occasion */}
      <div className="reveal">
        <CategorySection />
      </div>

      {/* Best Sellers */}
      <div className="reveal">
        <BestSellers />
      </div>

      {/* CTA */}
      <div className="reveal">
        <CTAComponent />
      </div>

      <div className="reveal">
        <LatestList />
      </div>

      {/* Customer Testimonials */}
      <div className="reveal">
        <TestimonialSection />
      </div>

      <div className="reveal">
        <FeatureBar />
      </div>
      <Footer />
    </div>
  );
}
