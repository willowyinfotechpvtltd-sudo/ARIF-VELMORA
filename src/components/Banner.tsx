"use client";

import Image from "next/image";
import Link from "next/link";
import Slider from "react-slick";
import { useMemo, useEffect, useState } from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { NewBannerImages } from "@/constants/values";

type BannerSlide = {
  id: string;
  desktopImage: string;
  mobileImage: string;
  title?: string | null;
};

const fallbackSlides: BannerSlide[] = [
  { id: "1", desktopImage: NewBannerImages[0], mobileImage: NewBannerImages[1] },
  { id: "2", desktopImage: NewBannerImages[2], mobileImage: NewBannerImages[3] },
  { id: "3", desktopImage: NewBannerImages[4], mobileImage: NewBannerImages[5] },
  { id: "4", desktopImage: NewBannerImages[6], mobileImage: NewBannerImages[7] },
];

export default function Banner() {
  const [slides, setSlides] = useState<BannerSlide[]>(fallbackSlides);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSlides(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const desktopSettings = useMemo(
    () => ({
      dots: true,
      infinite: true,
      speed: 700,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 3500,
      arrows: true,
      pauseOnHover: true,
      swipeToSlide: true,
      cssEase: "ease-in-out",
      dotsClass:
        "slick-dots !flex !items-center !justify-center !gap-2 !bottom-6",
      appendDots: (dots: React.ReactNode) => (
        <ul className="flex items-center justify-center gap-2">{dots}</ul>
      ),
      customPaging: () => (
        <div className="w-10 h-1 bg-white/50 rounded-full" />
      ),
    }),
    []
  );

  const mobileSettings = useMemo(
    () => ({
      dots: true,
      infinite: true,
      speed: 600,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 3500,
      arrows: false,
      pauseOnHover: true,
      swipeToSlide: true,
      cssEase: "ease-in-out",
      dotsClass:
        "slick-dots !flex !items-center !justify-center !gap-1.5 !bottom-4",
      appendDots: (dots: React.ReactNode) => (
        <ul className="flex items-center justify-center gap-1.5">{dots}</ul>
      ),
      customPaging: () => (
        <button className="w-2 h-2 bg-white/60 rounded-full" />
      ),
    }),
    []
  );

  if (loading) {
    return (
      <section className="w-full h-[55vh] md:h-[70vh] bg-gray-200 animate-pulse" />
    );
  }

  return (
    <section className="relative w-full h-[55vh] md:h-[70vh] mb-10">
      
      {/* Desktop Slider */}
      <div
        className="hidden md:block h-[70vh]
        [&_.slick-prev]:!left-4
        [&_.slick-next]:!right-4
        [&_.slick-prev]:!z-20
        [&_.slick-next]:!z-20
        [&_.slick-prev]:!w-10
        [&_.slick-next]:!w-10
        [&_.slick-prev]:!h-14
        [&_.slick-next]:!h-14
        [&_.slick-prev]:!bg-black/30
        [&_.slick-next]:!bg-black/30
        [&_.slick-prev]:!rounded-md
        [&_.slick-next]:!rounded-md
        [&_.slick-prev:hover]:!bg-black/50
        [&_.slick-next:hover]:!bg-black/50
        [&_.slick-prev:before]:!text-white
        [&_.slick-next:before]:!text-white
        [&_.slick-prev:before]:!text-2xl
        [&_.slick-next:before]:!text-2xl
        [&_.slick-dots_li_button:before]:!hidden"
      >
        <Slider {...desktopSettings}>
          {slides.map((slide) => (
            <div key={slide.id} className="relative w-full h-[70vh]">
              <Link href="/shop">
                <Image
                  src={slide.desktopImage}
                  alt={slide.title || "Banner slide"}
                  fill
                  priority={slides.indexOf(slide) === 0}
                  className="object-cover object-center cursor-pointer"
                />
              </Link>
            </div>
          ))}
        </Slider>
      </div>

      {/* Mobile Slider */}
      <div className="block md:hidden h-[55vh] px-2 pt-2 pb-6 [&_.slick-dots_li_button:before]:!hidden">
        <Slider {...mobileSettings}>
          {slides.map((slide) => (
            <div key={slide.id} className="px-1">
              <Link href="/shop" className="block cursor-pointer">
                <div className="relative w-full h-[calc(55vh-2rem)] rounded-2xl overflow-hidden shadow-lg">
                  <Image
                    src={slide.mobileImage}
                    alt={slide.title || "Banner slide"}
                    fill
                    priority={slides.indexOf(slide) === 0}
                    className="object-cover object-center"
                  />
                </div>
              </Link>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}