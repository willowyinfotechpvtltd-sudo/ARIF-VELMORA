"use client";

import React from "react";
import { Truck, ShieldCheck, Clock, Award } from "lucide-react";
import { brand } from "@/constants/values";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On all orders over ₹999",
  },
  {
    icon: Award,
    title: "Premium Quality",
    description: "Curated ethnic collections",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "100% protected transactions",
  },
  {
    icon: Clock,
    title: "24/7 Support",
    description: "Dedicated customer care",
  },
];

export default function FeatureBar() {
  return (
    <section className="w-full py-10 bg-white border-y border-stone-100">
      <div className="page-wrap">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-4 md:gap-4">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="flex flex-col items-center text-center group cursor-default"
            >
              <div 
                className="mb-3 p-3 md:p-4 rounded-2xl bg-stone-50 text-stone-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-green-50"
                style={{ color: brand.primary }}
              >
                <feature.icon size={20} className="md:w-6 md:h-6" />
              </div>
              <h3 className="text-[11px] md:text-sm font-bold text-stone-900 tracking-tight uppercase mb-1">
                {feature.title}
              </h3>
              <p className="text-[10px] md:text-xs text-stone-500 font-medium px-2">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
