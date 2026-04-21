"use client";

import React, { useEffect, useState, useMemo } from "react";
import ProductCard from "../ProductCard";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCardSkeleton } from "../ui/ProductCardSkeleton";

type Product = {
  id: string;
  name: string;
  price: string;
  offerPrice?: string;
  image: string;
  subimage?: string[];
  brand?: { name?: string; themePrimary?: string };
  description?: string;
  variantId?: string;
};

interface ArrowProps {
  onClick?: () => void;
}

function NextArrow(props: ArrowProps) {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="absolute -right-4 sm:-right-8 md:-right-12 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white shadow-md hover:bg-gray-50 text-gray-800 transition-all border border-gray-100 hidden sm:flex items-center justify-center"
      aria-label="Next"
    >
      <ChevronRight size={20} />
    </button>
  );
}

function PrevArrow(props: ArrowProps) {
  const { onClick } = props;
  return (
    <button
      onClick={onClick}
      className="absolute -left-4 sm:-left-8 md:-left-12 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white shadow-md hover:bg-gray-50 text-gray-800 transition-all border border-gray-100 hidden sm:flex items-center justify-center"
      aria-label="Previous"
    >
      <ChevronLeft size={20} />
    </button>
  );
}

function useWindowWidth() {
  const [width, setWidth] = useState<number>(0);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return width;
}

export default function LatestList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const windowWidth = useWindowWidth();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/latest-products", { cache: "no-store" });
        const data = await res.json();
        console.log("data from latest", data);
        setProducts(data || []);
      } catch (e) {
        console.log(e);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const slidesToShow = useMemo(() => {
    if (windowWidth === 0) return 2; // SSR safe default
    if (windowWidth <= 480) return 2;
    if (windowWidth <= 768) return 2;
    if (windowWidth <= 1024) return 3;
    return 4;
  }, [windowWidth]);

  const isMobile = windowWidth > 0 && windowWidth <= 768;

  const settings = useMemo(() => ({
    dots: false,
    infinite: products.length > slidesToShow,
    speed: 500,
    slidesToShow,
    slidesToScroll: 1,
    arrows: !isMobile,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    swipe: true,
    touchMove: true,
  }), [products.length, slidesToShow, isMobile]);

  if (loading) {
    return (
      <section className="w-full pb-10">
        <div className="page-wrap">
          <h2 className="page-title mb-8">LATEST PRODUCTS</h2>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 px-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!products.length) {
    return (
      <div className="text-center py-10 text-gray-500">
        No latest products found.
      </div>
    );
  }

  return (
    <section className="w-full pb-4">
      <div className="page-wrap">
        <h2 className="page-title mb-8">LATEST PRODUCTS</h2>
        <div className="relative px-2 sm:px-0">
          <Slider {...settings} className="latest-slider -mx-2 sm:-mx-3 md:-mx-4">
            {products.map((product) => (
              <div key={product.id} className="px-2 sm:px-3 md:px-4 pb-4">
                <ProductCard
                  id={product.id}
                  name={product.name}
                  price={product.price}
                  offerPrice={product.offerPrice}
                  image={product.image}
                  images={product.subimage || []}
                  brandName={product.brand?.name}
                  brandThemePrimary={product.brand?.themePrimary}
                  description={product.description}
                  variantId={product.variantId}
                />
              </div>
            ))}
          </Slider>
        </div>
      </div>
      <style jsx global>{`
        .latest-slider .slick-dots {
          bottom: -30px;
        }
        .latest-slider .slick-dots li button:before {
          font-size: 10px;
          color: #2D4A35;
        }
        .latest-slider .slick-dots li.slick-active button:before {
          color: #2D4A35;
        }
        .latest-slider .slick-track {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
        }
        .latest-slider .slick-slide {
          height: inherit !important;
          display: flex !important;
          justify-content: center !important;
          flex-shrink: 0 !important;
        }
        .latest-slider .slick-slide > div {
          width: 100%;
        }
      `}</style>
    </section>
  );
}