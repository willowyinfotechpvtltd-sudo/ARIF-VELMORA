"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingCart, Heart, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { rupee } from "@/constants/values";
import { isLoggedIn } from "@/lib/utils";
import { addLocalCartItem } from "@/lib/local-cart";
import { useCart, useWishlist } from "@/context/cartContext";
import { addToWishlist } from "@/server/actions/wishlist-action";

type BestSellerCardProps = {
  id: string;
  name: string;
  price: string;
  image: string;
  variantId: string;
  badge?: string;
  isInCart?: boolean;
  isInWishlist?: boolean;
};

export default function BestSellerCard({
  id,
  name,
  price,
  image,
  variantId,
  badge,
  isInCart,
  isInWishlist,
}: BestSellerCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [isInCartState, setIsInCartState] = useState(isInCart);
  const [isInWishlistState, setIsInWishlistState] = useState(isInWishlist);

  const router = useRouter();
  const { updateCartCount } = useCart();
  const { updateWishlistCount } = useWishlist();

  const handleMouseDown = () => setIsDragging(false);
  const handleMouseMove = () => setIsDragging(true);
  const handleCardClick = () => {
    if (!isDragging) router.push(`/product/${id}`);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCartLoading(true);
    startTransition(async () => {
      try {
        if (isLoggedIn()) {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variantId, quantity: 1 }),
          });
        } else {
          addLocalCartItem(variantId, 1);
        }
        setIsInCartState(true);
        await updateCartCount();
        toast.success(`Added "${name}" to cart`);
      } catch {
        toast.error("Failed to add to cart");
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

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlistLoading(true);
    startTransition(async () => {
      try {
        if (!isLoggedIn()) {
          router.push("/login");
          return;
        }
        await addToWishlist({ variantId });
        setIsInWishlistState(true);
        await updateWishlistCount();
        toast.success(`Added "${name}" to wishlist`);
      } catch {
        toast.error("Failed to update wishlist");
      } finally {
        setIsWishlistLoading(false);
      }
    });
  };

  return (
    <div className="group relative flex-shrink-0 w-[160px] sm:w-[210px] md:w-[270px] lg:w-[320px] p-1">

      <div
        onClick={handleCardClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onDragStart={(e) => e.preventDefault()}
        className="cursor-pointer pt-1.5 px-1.5 pb-1 sm:pt-2 sm:px-2 sm:pb-2 rounded-2xl hover:shadow-xl hover:shadow-[#2D4A35]/20 shadow-stone-200 transition-all duration-300 hover:ring-1 hover:ring-[#2D4A35]/30"
      >
        {/* Image */}
        <div className="relative w-full h-[160px] sm:h-[210px] md:h-[270px] lg:h-[340px] overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100">

          {/* Badge */}
          {badge && (
            <div className="absolute z-10 inset-x-0 top-0 flex justify-between p-2 sm:p-4">
              <span className="bg-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded text-[9px] sm:text-[11px] font-medium uppercase tracking-wide">
                {badge}
              </span>
            </div>
          )}

          <Image
            src={image}
            alt={name}
            fill
            draggable={false}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            onLoad={() => setImageLoaded(true)}
          />
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-100 animate-pulse" />
          )}

          {/* Action buttons */}
          <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-3">
            {/* Cart */}
            {isInCartState ? (
              <button
                onClick={handleGoToCart}
                aria-label="Go to cart"
                className="group/btn flex items-center justify-center gap-1 sm:gap-2 h-8 sm:h-12 px-2 sm:px-4 rounded-full bg-white shadow-lg backdrop-blur-sm text-stone-500 transition-all overflow-hidden"
              >
                <ShoppingCart size={16} strokeWidth={2} fill="currentColor" className="flex-shrink-0 sm:w-5 sm:h-5" />
                <span className="max-w-0 group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-300 text-[10px] sm:text-sm font-medium">
                  In Cart
                </span>
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={isPending || isCartLoading}
                aria-label="Add to cart"
                className="group/btn flex items-center justify-center gap-1 sm:gap-2 h-8 sm:h-12 px-2 sm:px-4 rounded-full bg-white shadow-lg backdrop-blur-sm text-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                {isCartLoading ? (
                  <Loader2 size={16} strokeWidth={1.5} className="flex-shrink-0 animate-spin sm:w-5 sm:h-5" />
                ) : (
                  <ShoppingCart size={16} strokeWidth={1.5} className="flex-shrink-0 sm:w-5 sm:h-5" />
                )}
                <span className="max-w-0 group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                  {isCartLoading ? "Adding..." : "Add to Cart"}
                </span>
              </button>
            )}

            {/* Wishlist */}
            <button
              onClick={handleToggleWishlist}
              disabled={isPending || isWishlistLoading}
              aria-label={isInWishlistState ? "Go to wishlist" : "Add to wishlist"}
              className="group/btn flex items-center justify-center gap-1 sm:gap-2 h-8 sm:h-12 px-2 sm:px-4 rounded-full bg-white shadow-lg backdrop-blur-sm text-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              {isWishlistLoading ? (
                <Loader2 size={16} strokeWidth={1.5} className="flex-shrink-0 animate-spin sm:w-5 sm:h-5" />
              ) : (
                <Heart
                  size={16}
                  strokeWidth={1.5}
                  fill={isInWishlistState ? "currentColor" : "none"}
                  className={`flex-shrink-0 sm:w-5 sm:h-5 ${isInWishlistState ? "text-amber-600" : ""}`}
                />
              )}
              <span className="max-w-0 group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                {isWishlistLoading ? "Loading..." : "Wishlist"}
              </span>
            </button>

            {/* View */}
            <button
              onClick={(e) => { e.stopPropagation(); router.push(`/product/${id}`); }}
              aria-label="View details"
              className="group/btn flex items-center justify-center gap-1 sm:gap-2 h-8 sm:h-12 px-2 sm:px-4 rounded-full bg-white shadow-lg backdrop-blur-sm text-gray-800 transition-all overflow-hidden"
            >
              <Eye size={16} strokeWidth={1.5} className="flex-shrink-0 sm:w-5 sm:h-5" />
              <span className="max-w-0 group-hover/btn:max-w-xs overflow-hidden whitespace-nowrap transition-all duration-500 text-[10px] sm:text-sm font-medium">
                View Details
              </span>
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-2 sm:p-3 flex flex-col gap-0">
          <h3 className="font-medium text-xs sm:text-sm text-stone-500 line-clamp-2 min-h-[20px] sm:min-h-[25px] leading-tight">
            {name}
          </h3>
          <div className="font-bold text-sm sm:text-base">
            {rupee}{price}
          </div>
        </div>
      </div>
    </div>
  );
}