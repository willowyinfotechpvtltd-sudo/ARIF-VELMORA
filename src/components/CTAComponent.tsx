"use client";

import Image from "next/image";
import Link from "next/link";
import { useKeenSlider, KeenSliderInstance } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { useEffect, useState } from "react";
import { CTASlides } from "@/constants/values";

type OfferSlide = {
  id: string;
  image: string;
  route: string;
};

const fallbackSlides: OfferSlide[] = CTASlides.map((s, i) => ({
  id: String(i),
  image: s.image,
  route: s.route,
}));

function CTACard({ image, priority = false }: OfferSlide & { priority?: boolean }) {
  return (
    <Link href="/shop" className="block w-full h-[320px] md:h-[420px] rounded-xl overflow-hidden shadow-lg relative cursor-pointer group">
      <Image 
        src={image} 
        alt="Offer" 
        fill 
        className="object-cover transition-transform duration-500 group-hover:scale-105" 
        priority={priority} 
      />
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center p-4">
        <span className="bg-white/90 backdrop-blur-sm text-stone-900 px-6 py-2.5 rounded-full font-bold shadow-lg text-sm md:text-base transition-transform group-hover:scale-110">
          Shop Now
        </span>
      </div>
    </Link>
  );
}

function AutoplayPlugin(slider: KeenSliderInstance) {
  let timeout: ReturnType<typeof setTimeout>;
  let mouseOver = false;
  const clearNextTimeout = () => clearTimeout(timeout);
  const nextTimeout = () => {
    clearTimeout(timeout);
    if (mouseOver) return;
    timeout = setTimeout(() => slider.next(), 4000);
  };
  slider.on("created", () => {
    slider.container.addEventListener("mouseover", () => { mouseOver = true; clearNextTimeout(); });
    slider.container.addEventListener("mouseout", () => { mouseOver = false; nextTimeout(); });
    nextTimeout();
  });
  slider.on("dragStarted", clearNextTimeout);
  slider.on("animationEnded", nextTimeout);
  slider.on("updated", nextTimeout);
}

export default function CTASlider() {
  const [slides, setSlides] = useState<OfferSlide[]>(fallbackSlides);

  useEffect(() => {
    fetch("/api/offer-slides")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data) && data.length > 0) setSlides(data); })
      .catch(() => {});
  }, []);

  const [sliderRef, slider] = useKeenSlider<HTMLDivElement>(
    {
      loop: true,
      renderMode: "performance",
      slides: { perView: 2, spacing: 20 },
      breakpoints: { "(max-width: 1024px)": { slides: { perView: 1 } } },
    },
    [AutoplayPlugin]
  );

  useEffect(() => { slider.current?.update(); }, [slider, slides]);

  return (
    <div className="page-wrap overflow-hidden py-2 sm:py-4 md:py-6 lg:py-8">
      <div ref={sliderRef} className="keen-slider">
        {slides.map((slide, index) => (
          <div key={slide.id} className="keen-slider__slide px-2">
            <CTACard {...slide} priority={index === 0} />
          </div>
        ))}
      </div>
    </div>
  );
}