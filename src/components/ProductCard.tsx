"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import OrderCheckout from "@/components/orders/OrderCheckout";
import { isLoggedIn } from "@/lib/utils";
import { addLocalCartItem } from "@/lib/local-cart";
import { Eye, ShoppingCart, Heart, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useCart, useWishlist } from "@/context/cartContext";
import { rupee } from "@/constants/values";
import { addToWishlist } from "@/server/actions/wishlist-action";
import { toast } from "sonner";
import { useEffect, useCallback } from "react";

type ProductProps = {
  id: string;
  name: string;
  price: string;
  offerPrice?: string;
  image: string;
  images?: string[];
  badge?: string;
  description?: string;
  variantId?: string;
  brandName?: string;
  brandThemePrimary?: string;
  isInCart?: boolean;
  isInWishlist?: boolean;
};

export default function ProductCard({
  id,
  name,
  price,
  offerPrice,
  image,
  images = [],
  badge,
  isInCart,
  isInWishlist,
  variantId,
  brandThemePrimary = "#000",
}: ProductProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [isInCartState, setIsInCartState] = useState(isInCart);
  const [isInWishlistState, setIsInWishlistState] = useState(isInWishlist);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  const router = useRouter();
  const { updateCartCount } = useCart();
  const { updateWishlistCount } = useWishlist();

  const allImages = images.length > 0 ? images : [image];

  const nextImage = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  }, [allImages.length]);

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHovered && allImages.length > 1) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isHovered, allImages.length]);

  const discountPercentage = offerPrice
    ? Math.round(
        ((parseFloat(offerPrice) - parseFloat(price)) /
          parseFloat(offerPrice)) *
          100
      )
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!variantId) { toast.error("Variant is required"); return; }
    setIsCartLoading(true);
    startTransition(async () => {
      try {
        if (isLoggedIn()) {
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variantId, quantity: 1 }),
          });
          if (!res.ok) throw new Error("Failed to add to cart");
          setIsInCartState(true);
          await updateCartCount();
          toast.success(`Added "${name}" to cart!`);
        } else {
          addLocalCartItem(variantId, 1);
          setIsInCartState(true);
          await updateCartCount();
          toast.success(`Added "${name}" to cart (Local)!`);
        }
      } catch (error) {
        console.error("Failed to add to cart:", error);
        toast.error("Failed to add to cart. Please try again.");
      } finally {
        setIsCartLoading(false);
      }
    });
  };

  const handleGoToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push("/cart");
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/product/${id}`);
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!variantId) { toast.error("Variant is required"); return; }
    setIsWishlistLoading(true);
    startTransition(async () => {
      try {
        if (isInWishlist) {
          if (isLoggedIn()) { setIsInWishlistState(false); router.push("/wishlist"); }
          else { router.push("/login"); }
        } else {
          if (isLoggedIn()) {
            await addToWishlist({ variantId });
            setIsInWishlistState(true);
            await updateWishlistCount();
            toast.success(`Added "${name}" to wishlist!`);
          } else {
            setIsInWishlistState(false);
            router.push("/login");
          }
        }
      } catch (error) {
        console.error("Failed to update wishlist:", error);
        toast.error("Failed to update wishlist. Please try again.");
      } finally {
        setIsWishlistLoading(false);
      }
    });
  };

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setCurrentImageIndex(0);
      }}
    >
      <div
        onClick={() => router.push(`/product/${id}`)}
        className="cursor-pointer pt-1.5 px-1.5 pb-1 sm:pt-2 sm:px-2 sm:pb-2 rounded-[12px] hover:shadow-2xl hover:shadow-black/10 shadow-stone-200 transition-all duration-300 hover:-translate-y-1"
      >
        <div>
          
          {(badge || discountPercentage > 0) && (
            <div className="absolute z-10 inset-x-0 top-0 flex justify-between p-2 sm:p-4">
              <div>
                {badge && (
                  <span className="bg-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded text-[9px] sm:text-[11px] font-medium uppercase tracking-wide">
                    {badge}
                  </span>
                )}
              </div>
              {discountPercentage > 0 && (
                <span className="bg-green-600 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded text-[9px] sm:text-[11px] font-medium">
                  {discountPercentage}% OFF
                </span>
              )}
            </div>
          )}

          {/* Image Container with Slider */}
          <div className="relative w-full aspect-square overflow-hidden rounded-[12px] bg-gradient-to-br from-gray-50 to-gray-100">
            {allImages.map((img, idx) => (
              <Image
                key={idx}
                src={img}
                alt={name}
                fill
                className={`object-cover w-full h-full transition-opacity duration-700 ${idx === currentImageIndex ? "opacity-100" : "opacity-0"}`}
                onLoad={() => idx === 0 && setImageLoaded(true)}
                priority={idx === 0}
              />
            ))}
            
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gray-100 animate-pulse" />
            )}

            {/* Navigation Arrows for Multiple Images */}
            {allImages.length > 1 && (
              <div className={`absolute inset-0 flex items-center justify-between px-2 transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"}`}>
                <button 
                  onClick={prevImage}
                  className="p-1 rounded-full bg-white/80 text-gray-800 hover:bg-white shadow-sm transition-all"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={nextImage}
                  className="p-1 rounded-full bg-white/80 text-gray-800 hover:bg-white shadow-sm transition-all"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* Slider Dots */}
            {allImages.length > 1 && (
              <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                {allImages.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`h-1 rounded-full transition-all duration-300 ${idx === currentImageIndex ? "w-4 bg-white" : "w-1 bg-white/50"}`}
                  />
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="absolute bottom-2 sm:bottom-4 left-1/2 transform -translate-x-1/2 flex gap-1.5 sm:gap-2 md:gap-3 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {/* Cart Button */}
              {isInCartState ? (
                <button
                  onClick={handleGoToCart}
                  aria-label="Go to cart"
                  title="Go to cart"
                  className="group/btn flex items-center justify-center w-8 h-8 sm:w-auto sm:h-12 sm:px-4 rounded-full 
text-stone-500 cursor-pointer transition-all shadow-lg backdrop-blur-sm overflow-hidden bg-white hover:bg-gray-50"
                >
                  <ShoppingCart size={14} strokeWidth={2} fill="currentColor" className="flex-shrink-0 sm:w-5 sm:h-5" />
                  <span className="max-w-0 sm:group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-300 text-[10px] sm:text-sm font-medium">
                    In Cart
                  </span>
                </button>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={isPending || isCartLoading}
                  aria-label="Add to cart"
                  title="Add to cart"
                  className="group/btn flex items-center justify-center w-8 h-8 sm:w-auto sm:h-12 cursor-pointer sm:px-4 rounded-full 
bg-white hover:bg-gray-50 text-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg backdrop-blur-sm overflow-hidden"
                >
                  {isCartLoading ? (
                    <Loader2 size={14} strokeWidth={1.5} className="flex-shrink-0 animate-spin sm:w-5 sm:h-5" />
                  ) : (
                    <ShoppingCart size={14} strokeWidth={1.5} fill="none" className="flex-shrink-0 sm:w-5 sm:h-5" />
                  )}
                  <span className="max-w-0 sm:group-hover/btn:max-w-xs overflow-hidden cursor-pointer whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                    {isCartLoading ? "Adding..." : "Add to Cart"}
                  </span>
                </button>
              )}

              {/* Wishlist Button */}
              <button
                onClick={handleToggleWishlist}
                disabled={isPending || isWishlistLoading}
                aria-label={isInWishlistState ? "Go to wishlist" : "Add to wishlist"}
                title={isInWishlistState ? "Go to wishlist" : "Add to wishlist"}
                className="group/btn flex items-center justify-center w-8 h-8 sm:w-auto sm:h-12 cursor-pointer sm:px-4 rounded-full 
bg-white hover:bg-gray-50 text-gray-800 transition-all shadow-lg backdrop-blur-sm 
disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                {isWishlistLoading ? (
                  <Loader2 size={14} strokeWidth={1.5} className="flex-shrink-0 animate-spin sm:w-5 sm:h-5" />
                ) : (
                  <Heart
                    size={14}
                    strokeWidth={1.5}
                    fill={isInWishlistState ? "currentColor" : "none"}
                    className={`flex-shrink-0 transition-colors duration-300 sm:w-5 sm:h-5 ${
                      isInWishlistState ? "text-amber-600" : "text-gray-800"
                    }`}
                  />
                )}
                <span className="max-w-0 sm:group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                  {isWishlistLoading ? "Loading..." : isInWishlist ? "Go to wishlist" : "Wishlist"}
                </span>
              </button>

              {/* View Details Button */}
              <button
                onClick={handleViewDetails}
                aria-label="View details"
                title="View details"
                className="group/btn flex items-center justify-center w-8 h-8 sm:w-auto sm:h-12 cursor-pointer sm:px-4 rounded-full bg-white hover:bg-gray-50 text-gray-800 transition-all shadow-lg backdrop-blur-sm overflow-hidden"
              >
                <Eye size={14} strokeWidth={1.5} className="flex-shrink-0 sm:w-5 sm:h-5" />
                <span className="max-w-0 sm:group-hover/btn:max-w-xs overflow-hidden cursor-pointer whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                  View Details
                </span>
              </button>
            </div>
          </div>

          {/* Product Info */}
          <div className="p-2 sm:p-3 flex flex-col gap-0.0 sm:gap-0">
            <h3 className="font-medium text-xs sm:text-sm text-stone-500 line-clamp-2 min-h-[20px] sm:min-h-[25px] leading-tight">
              {name}
            </h3>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              {offerPrice ? (
                <>
                  <div className="font-bold text-sm sm:text-base" style={{ color: brandThemePrimary }}>
                    {rupee}{offerPrice}
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-400 line-through">
                    {rupee}{price}
                  </span>
                </>
              ) : (
                <div className="font-bold text-sm sm:text-base" style={{ color: brandThemePrimary }}>
                  {rupee}{price}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showCheckout && (
        <OrderCheckout
          products={[{ id: variantId as string, name, price: parseFloat(price), quantity: 1, image }]}
          total={parseFloat(price)}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
}