import { Button } from "@/components/ui/button";
import { ShoppingCart, Menu, X, LogOut, User } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Navigation() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/raghu-verse-logo-2ADZkwy5Vc8FyJ46xJXHkD.webp"
              alt="Raghu Verse"
              className="h-10 w-auto"
            />
            <span className="hidden sm:inline font-bold text-lg text-blue-600">Raghu Verse</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => navigate("/")}
              className="text-slate-700 hover:text-blue-600 font-medium transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => navigate("/products")}
              className="text-slate-700 hover:text-blue-600 font-medium transition-colors"
            >
              Shop
            </button>
            <button
              onClick={() => navigate("/products")}
              className="text-slate-700 hover:text-blue-600 font-medium transition-colors"
            >
              Categories
            </button>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Cart Icon */}
            <button
              onClick={() => navigate("/cart")}
              className="relative p-2 text-slate-700 hover:text-blue-600 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                0
              </span>
            </button>

            {/* User Menu */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {user.role === "admin" && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg transition-colors font-medium text-sm"
                  >
                    Admin
                  </button>
                )}
                <button
                  onClick={() => navigate("/account")}
                  className="flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm">{user.name || "Account"}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">Logout</span>
                </button>
              </div>
            ) : (
              <Button
                size="sm"
                className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Login
              </Button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <button
              onClick={() => {
                navigate("/");
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Home
            </button>
            <button
              onClick={() => {
                navigate("/products");
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Shop
            </button>
            <button
              onClick={() => {
                navigate("/products");
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Categories
            </button>
            {user && (
              <>
                <button
                  onClick={() => {
                    navigate("/account");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Account
                </button>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Logout
                </button>
              </>
            )}
            {!user && (
              <Button
                size="sm"
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => {
                  window.location.href = getLoginUrl();
                  setMobileMenuOpen(false);
                }}
              >
                Login
              </Button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
