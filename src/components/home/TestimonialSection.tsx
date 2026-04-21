"use client";

import React, { useState, useRef } from "react";
import Slider from "react-slick";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

type Testimonial = {
  id: string;
  name: string;
  company: string;
  message: string;
  rating: number;
};

const initialTestimonials: Testimonial[] = [
  {
    id: "1",
    name: "Priya Sharma",
    company: "Fashion Hub",
    rating: 5,
    message: "The quality of the ethnic wear is absolutely stunning. I wore it for my brother's wedding and received so many compliments! The fabric is so comfortable and the fit is perfect. DecMoja has definitely won me over with their attention to detail.",
  },
  {
    id: "2",
    name: "Rahul Verma",
    company: "Tech Trends",
    rating: 4,
    message: "Great fit and very comfortable fabric. The delivery was also quite fast. Highly recommended for festive shopping. I was worried about the sizing but it turned out to be exactly as described in the chart. Will definitely buy again!",
  },
  {
    id: "3",
    name: "Ananya Iyer",
    company: "Creative Studio",
    rating: 5,
    message: "Beautiful designs and very unique patterns. DecMoja has become my go-to store for all traditional outfits. The colors are vibrant and don't fade after washing. It's rare to find such quality at this price point these days.",
  },
  {
    id: "4",
    name: "Vikram Singh",
    company: "Luxury Events",
    rating: 5,
    message: "I was looking for something special for my engagement, and DecMoja delivered beyond expectations. The embroidery is intricate and the fabric feels premium. Truly a world-class experience from order to delivery.",
  },
  {
    id: "5",
    name: "Sneha Kapoor",
    company: "Brand Sol",
    rating: 5,
    message: "DecMoja's collection is modern yet deeply rooted in tradition. Every piece tells a story. I've recommended it to all my colleagues and they've all had fantastic experiences. The customer support is also extremely helpful.",
  },
  {
    id: "6",
    name: "Arjun Mehta",
    company: "Lifestyle Co",
    rating: 5,
    message: "Exceptional quality and service. The packaging was beautiful and the product itself surpassed my expectations. It's clear that DecMoja cares about their customers and takes pride in their craftsmanship.",
  }
];

export default function TestimonialSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef<Slider>(null);

  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: true,
    centerPadding: "20%",
    autoplay: true,
    autoplaySpeed: 5000,
    afterChange: (current: number) => setCurrentSlide(current),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          centerPadding: "10%",
        }
      },
      {
        breakpoint: 640,
        settings: {
          centerPadding: "5%",
          slidesToShow: 1,
        }
      }
    ]
  };

  return (
    <section className="w-full py-8 bg-white overflow-hidden">
      <div className="max-w-[1400px] mx-auto">
        {/* Testimonials Slider */}
        <div className="relative testimonial-container">
          <Slider {...settings} ref={sliderRef} className="testimonial-slider pb-2">
            {initialTestimonials.map((t, index) => (
              <div key={t.id} className="px-4 py-6 outline-none">
                <div 
                  className={`bg-white p-6 md:p-8 rounded-[32px] border border-stone-100 transition-all duration-500 h-full flex flex-col justify-between
                    ${currentSlide === index ? 'shadow-[0_20px_50px_rgba(0,0,0,0.08)] scale-100 opacity-100' : 'scale-95 opacity-40 grayscale'}
                  `}
                >
                  <div>
                    <h3 className="text-lg md:text-xl font-heading text-stone-400 mb-2 tracking-tight">
                      {t.company}
                    </h3>
                    <p className="text-sm md:text-base text-stone-800 leading-relaxed font-medium mb-4">
                      &quot;{t.message}&quot;
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div>
                      <h4 className="font-bold text-stone-900 text-xs md:text-sm">{t.name}</h4>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>

          {/* Custom Navigation */}
          <div className="flex items-center justify-center gap-6 mt-2">
            <button 
              onClick={() => sliderRef.current?.slickPrev()}
              className="p-1 text-stone-400 hover:text-stone-900 transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft size={20} />
            </button>
            
            <div className="text-stone-400 font-medium tracking-widest text-[11px] md:text-sm">
              <span className="text-stone-900">{currentSlide + 1}</span>
              <span className="mx-2">/</span>
              <span>{initialTestimonials.length}</span>
            </div>

            <button 
              onClick={() => sliderRef.current?.slickNext()}
              className="p-1 text-stone-400 hover:text-stone-900 transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        .testimonial-slider .slick-list {
          overflow: visible !important;
        }
        .testimonial-slider .slick-track {
          display: flex !important;
          align-items: stretch;
        }
        .testimonial-slider .slick-slide {
          height: auto !important;
        }
        .testimonial-slider .slick-slide > div {
          height: 100%;
        }
      `}</style>
    </section>
  );
}
