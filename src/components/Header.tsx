"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";

import { LogoutDialog } from "./auth/logout-modal";
import CartIcon from "@/components/common/CartIcon";
import WishlistIcon from "@/components/common/WishlistIcon";
import { brand } from "@/constants/values";
import { isLoggedIn } from "@/lib/utils";
import SearchComponent from "@/components/search";
import UserIcon from "./common/UserIcon";
import Image from "next/image";

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [userLoggedIn, setUserLoggedIn] = useState(false);

  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    []
  );

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    if (!isMenuOpen) {
      setIsProfileMenuOpen(false);
      setIsSearchOpen(false);
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setIsMenuOpen(false);
      setIsProfileMenuOpen(false);
    }
  };

  useEffect(() => {
    const checkLoginStatus = () => {
      if (typeof window !== "undefined") {
        const loggedIn = isLoggedIn();
        setUserLoggedIn(loggedIn);
      }
    };

    checkLoginStatus();
    const handleStorageChange = () => {
      checkLoginStatus();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userStatusChange", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userStatusChange", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/category");
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories", error);
      }
    }
    fetchCategories();
  }, []);

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (isMenuOpen || isProfileMenuOpen || isSearchOpen) {
        setIsHeaderVisible(true);
        return;
      }
      if (currentScrollY < 10) {
        setIsHeaderVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 200) {
        setIsHeaderVisible(false);
      } else if (currentScrollY < lastScrollY) {
        setIsHeaderVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    let ticking = false;
    const throttledHandleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    if (!isMenuOpen && !isProfileMenuOpen && !isSearchOpen) {
      window.addEventListener("scroll", throttledHandleScroll, {
        passive: true,
      });
    }
    return () => {
      window.removeEventListener("scroll", throttledHandleScroll);
    };
  }, [lastScrollY, isMenuOpen, isProfileMenuOpen, isSearchOpen]);

  useEffect(() => {
    if (isMenuOpen || isProfileMenuOpen || isSearchOpen)
      setIsHeaderVisible(true);
  }, [isMenuOpen, isProfileMenuOpen, isSearchOpen]);

  return (
    <>
      <header
        className="w-full sticky top-0 z-50 transition-transform duration-300 ease-in-out"
        style={{
          backgroundColor: "#304536",
          transform: isHeaderVisible ? "translateY(0)" : "translateY(-100%)",
        }}
      >
        {/* Main Header Bar */}
        <div
          className="flex items-center md:shadow-lg shadow-stone-100 justify-between md:justify-center px-4 sm:px-6 md:px-8 h-16 md:h-13"
          style={{ backgroundColor: "#304536" }}
        >
          {/* Left: Mobile Menu + Logo */}
          <div className="flex items-center gap-0 md:gap-4">
            {/* Logo */}
            {/* <Link href="/" className="flex items-center ml-[1px]">
              <Image
                src="/logo.svg"
                alt="Deco Moja"
                width={0}
                height={0}
                sizes="100vw"
                className="h-12 md:h-11 w-auto"
                priority
              />
            </Link> */}
            <h1 className="text-white text-2xl font-bold">VELMORA</h1>
          </div>

          {/* Center: Search Bar */}
          <div className="hidden md:block flex-1 max-w-md mx-8 search-compact">
            <SearchComponent brand={brand} />
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile Search Icon */}
            <button
              onClick={toggleSearch}
              className="md:hidden p-1 hover:opacity-70"
              aria-label="Toggle search"
              style={{ color: "#ffffff" }}
            >
              <svg
                className="h-5 w-5 sm:h-6 sm:w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>

            {/* User - Hidden on mobile, moved to sidebar */}
            <div className="hidden md:block scale-[0.8] origin-center">
              <UserIcon userLoggedIn={userLoggedIn} color="#ffffff" />
            </div>

            {/* Wishlist - Hidden on mobile, moved to sidebar */}
            <div className="hidden md:block scale-[0.8] origin-center">
              <WishlistIcon userLoggedIn={userLoggedIn} color="#ffffff" />
            </div>

            {/* Cart */}
            <div className="scale-[0.8] origin-center">
              <CartIcon color="#ffffff" />
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMenu}
              className="md:hidden p-1 rounded-full focus:outline-none hover:opacity-70"
              aria-label="Toggle menu"
              style={{ color: "#ffffff" }}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar - Expandable */}
        <div
          className={`md:hidden border-b transition-all duration-300 ease-in-out overflow-hidden ${
            isSearchOpen
              ? "max-h-20 opacity-100 py-3 px-4"
              : "max-h-0 opacity-0"
          }`}
          style={{ backgroundColor: "#304536", borderColor: "#F0E5E9" }}
        >
          <SearchComponent brand={brand} />
        </div>

        {/* Navigation Bar */}
        <div
          className="hidden md:block md:shadow-lg"
          style={{ backgroundColor: "#304536" }}
        >
          <div className="flex items-center justify-center px-8 lg:px-12 py-2 lg:py-2.5">
            <nav className="flex text-[12px] font-normal items-center gap-6 lg:gap-10 tracking-wider"
>
              <Link
                href="/"
                className="transition-opacity hover:opacity-70"
                style={{
                  color: "#ffffff",
                  borderBottom: isActive("/") ? "2px solid #ffffff" : "2px solid transparent",
                  paddingBottom: "2px",
                }}
              >
                HOME
              </Link>

              <div className="relative group">
                <Link
                  href="/shop"
                  className="transition-opacity hover:opacity-70"
                  style={{
                    color: "#ffffff",
                    borderBottom: isActive("/shop") ? "2px solid #ffffff" : "2px solid transparent",
                    paddingBottom: "2px",
                  }}
                >
                  SHOP
                </Link>

                {/* Dropdown — keeps dark-on-light for readability on white card */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 mt-3 bg-white shadow-2xl border rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden"
                  style={{ borderColor: "#E3D5CA", width: 360 }}
                >
                  <div className="grid grid-cols-2">
                    <div
                      className="col-span-2 flex justify-between items-center border-b px-4 py-3 text-[13px] font-semibold"
                      style={{ borderColor: "#E3D5CA" }}
                    >
                      <span style={{ color: brand.primary }}>
                        Shop Categories
                      </span>
                      <Link
                        href="/shop"
                        className="text-[12px] font-medium underline hover:opacity-70"
                        style={{ color: "#3f3f3f" }}
                      >
                        All
                      </Link>
                    </div>

                    {(() => {
                      const mid = Math.ceil(categories.length / 2);
                      const left = categories.slice(0, mid);
                      const right = categories.slice(mid);
                      const renderCol = (
                        items: { id: string; name: string }[]
                      ) => (
                        <div
                          className="px-4 py-3 first:border-r"
                          style={{ borderColor: "#E3D5CA" }}
                        >
                          <div
                            className="text-[12px] font-semibold mb-2"
                            style={{ color: brand.primary }}
                          >
                            Browse
                          </div>
                          <ul className="space-y-2">
                            {items.map((cat) => (
                              <li key={cat.id}>
                                <Link
                                  href={`/shop/category/${cat.id}`}
                                  className="block font-normal text-[13px] hover:underline"
                                  style={{ color: "#3f3f3f" }}
                                >
                                  {cat.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                      return (
                        <>
                          {renderCol(left)}
                          {renderCol(right)}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <Link
                href="/our-story"
                className="transition-opacity hover:opacity-70"
                style={{
                  color: "#ffffff",
                  borderBottom: isActive("/our-story") ? "2px solid #ffffff" : "2px solid transparent",
                  paddingBottom: "2px",
                }}
              >
                OUR STORY
              </Link>

              <Link
                href="/contact"
                className="transition-opacity hover:opacity-70"
                style={{
                  color: "#ffffff",
                  borderBottom: isActive("/contact") ? "2px solid #ffffff" : "2px solid transparent",
                  paddingBottom: "2px",
                }}
              >
                CONTACT
              </Link>
            </nav>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden border-t transition-all duration-300 ease-in-out overflow-hidden ${
            isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
          style={{ backgroundColor: "#304536", borderColor: "#F0E5E9" }}
        >
          <nav className="px-4 py-4 space-y-3">
            <Link
              href="/"
              className="block py-2 text-sm font-medium hover:opacity-70"
              style={{
                color: "#ffffff",
                borderLeft: isActive("/") ? "3px solid #ffffff" : "3px solid transparent",
                paddingLeft: isActive("/") ? "8px" : "0px",
              }}
              onClick={() => setIsMenuOpen(false)}
            >
              HOME
            </Link>
            <details className="group">
              <summary
                className="flex justify-between items-center py-2 text-sm font-medium cursor-pointer hover:opacity-70"
                style={{ color: "#ffffff" }}
              >
                SHOP
                <svg
                  className="w-4 h-4 transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </summary>
              <div className="pl-4 mt-2 space-y-2">
                <Link
                  href="/shop"
                  className="block font-medium py-1 hover:opacity-70"
                  style={{ color: "#ffffff" }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  All
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop/category/${cat.id}`}
                    className="block py-1 text-sm hover:opacity-70"
                    style={{ color: "rgba(255,255,255,0.8)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </details>
            <Link
              href="/our-story"
              className="block py-2 text-sm font-medium hover:opacity-70"
              style={{
                color: "#ffffff",
                borderLeft: isActive("/our-story") ? "3px solid #ffffff" : "3px solid transparent",
                paddingLeft: isActive("/our-story") ? "8px" : "0px",
              }}
              onClick={() => setIsMenuOpen(false)}
            >
              OUR STORY
            </Link>
            <Link
              href="/contact"
              className="block py-2 text-sm font-medium hover:opacity-70"
              style={{
                color: "#ffffff",
                borderLeft: isActive("/contact") ? "3px solid #ffffff" : "3px solid transparent",
                paddingLeft: isActive("/contact") ? "8px" : "0px",
              }}
              onClick={() => setIsMenuOpen(false)}
            >
              CONTACT
            </Link>

            <div className="pt-4 mt-4 border-t border-white/10 space-y-4">
              <Link
                href="/wishlist"
                className="flex items-center gap-3 py-2 text-sm font-medium hover:opacity-70"
                style={{ color: "#ffffff" }}
                onClick={() => setIsMenuOpen(false)}
              >
                <WishlistIcon userLoggedIn={userLoggedIn} color="#ffffff" isLink={false} />
                WISHLIST
              </Link>
              
              {!userLoggedIn ? (
                <Link
                  href="/login"
                  className="flex items-center gap-3 py-2 text-sm font-medium hover:opacity-70"
                  style={{ color: "#ffffff" }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <UserIcon userLoggedIn={userLoggedIn} color="#ffffff" showDropdown={false} />
                  LOGIN / REGISTER
                </Link>
              ) : (
                <Link
                  href="/user-profile"
                  className="flex items-center gap-3 py-2 text-sm font-medium hover:opacity-70"
                  style={{ color: "#ffffff" }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <UserIcon userLoggedIn={userLoggedIn} color="#ffffff" showDropdown={false} />
                  MY ACCOUNT
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>

      <LogoutDialog open={isLogoutModalOpen} setOpen={setIsLogoutModalOpen} />
    </>
  );
}