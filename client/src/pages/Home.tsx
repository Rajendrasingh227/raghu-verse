import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, ShoppingCart, ChevronRight, Zap, TrendingUp, Heart, Eye } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: products } = trpc.products.list.useQuery();
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % 5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const banners = [
    { title: "Up to 40% OFF on Laptops", subtitle: "Premium computing devices at unbeatable prices", color: "from-amber-600 to-amber-800" },
    { title: "New Arrivals in Audio", subtitle: "Experience premium sound quality", color: "from-orange-600 to-orange-800" },
    { title: "Smart Home Deals", subtitle: "Transform your living space", color: "from-yellow-600 to-yellow-800" },
    { title: "Camera Essentials", subtitle: "Capture every moment in stunning detail", color: "from-amber-700 to-amber-900" },
    { title: "Tablet & Accessories", subtitle: "Productivity meets portability", color: "from-orange-700 to-orange-900" },
  ];

  const categories = [
    { name: "Phones", icon: "📱", color: "bg-amber-100" },
    { name: "Laptops", icon: "💻", color: "bg-orange-100" },
    { name: "TVs", icon: "📺", color: "bg-yellow-100" },
    { name: "Audio", icon: "🎧", color: "bg-amber-50" },
    { name: "Tablets", icon: "📲", color: "bg-orange-50" },
    { name: "Accessories", icon: "⌚", color: "bg-yellow-50" },
    { name: "Cameras", icon: "📷", color: "bg-amber-200" },
  ];

  const deals = products?.slice(0, 8).map((p) => ({
    ...p,
    rating: p.rating || 0,
    discount: Math.floor(Math.random() * 30) + 10,
  })) || [];

  const topRated = products?.filter((p) => (p.rating || 0) >= 4.7).slice(0, 6) || [];
  const trending = products?.slice(0, 12) || [];

  return (
    <div className="bg-white">
      {/* Hero Banner Carousel */}
      <div className="relative h-96 overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800">
        {banners.map((banner, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 bg-gradient-to-r ${banner.color} transition-opacity duration-1000 ${
              idx === currentBannerIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="h-full flex flex-col justify-center items-start px-12">
              <div className="max-w-2xl">
                <div className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
                  <span className="text-white text-sm font-semibold flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Limited Time Offer
                  </span>
                </div>
                <h1 className="text-5xl font-bold text-white mb-3">{banner.title}</h1>
                <p className="text-xl text-white/90 mb-8">{banner.subtitle}</p>
                <Button
                  onClick={() => navigate("/products")}
                  className="bg-white text-amber-700 hover:bg-amber-50 font-bold px-8 py-6 text-lg rounded-lg"
                >
                  Shop Now <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {/* Banner Indicators */}
        <div className="absolute bottom-6 left-12 flex gap-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentBannerIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentBannerIndex ? "w-8 bg-white" : "w-2 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Categories Section */}
      <div className="bg-gradient-to-b from-amber-50 to-white py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-slate-900">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => navigate(`/products?category=${cat.name}`)}
                className={`${cat.color} p-6 rounded-xl hover:shadow-lg transition-all hover:scale-105 cursor-pointer border border-amber-200`}
              >
                <div className="text-4xl mb-2">{cat.icon}</div>
                <p className="font-semibold text-slate-900 text-sm">{cat.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Flash Deals Section */}
      <div className="bg-white py-12 border-t border-amber-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-amber-600" />
              <h2 className="text-3xl font-bold text-slate-900">Flash Deals</h2>
            </div>
            <Button variant="outline" onClick={() => navigate("/products")} className="border-amber-300 text-amber-700 hover:bg-amber-50">
              View All <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {deals.map((product) => (
              <Card
                key={product.id}
                className="hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer overflow-hidden group border-amber-100"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <CardContent className="p-0">
                  {/* Product Image */}
                  <div className="relative bg-slate-100 h-48 overflow-hidden">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    )}
                    {/* Discount Badge */}
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm">
                      -{product.discount}%
                    </div>
                    {/* Action Buttons */}
                    <div className="absolute top-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="bg-white/90 p-2 rounded-full hover:bg-white">
                        <Heart className="w-5 h-5 text-amber-600" />
                      </button>
                      <button className="bg-white/90 p-2 rounded-full hover:bg-white">
                        <Eye className="w-5 h-5 text-amber-600" />
                      </button>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2">{product.name}</h3>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < Math.floor(product.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                        />
                      ))}
                      <span className="text-xs text-slate-600 ml-1">({product.rating || 0})</span>
                    </div>

                    {/* Price */}
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900">
                          ${(parseFloat(product.price as any || '0') * (1 - product.discount / 100)).toFixed(2)}
                        </span>
                        <span className="text-sm text-slate-500 line-through">
                          ${parseFloat(product.price as any || '0').toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                      <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Top Rated Products */}
      <div className="bg-gradient-to-b from-white to-amber-50 py-12 border-t border-amber-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
              <h2 className="text-3xl font-bold text-slate-900">Top Rated</h2>
            </div>
            <Button variant="outline" onClick={() => navigate("/products")} className="border-amber-300 text-amber-700 hover:bg-amber-50">
              View All <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topRated.map((product) => (
              <Card
                key={product.id}
                className="hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer border-amber-100"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <CardContent className="p-0">
                  <div className="relative bg-slate-100 h-56 overflow-hidden group">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                    )}
                    <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button className="bg-white/90 p-2 rounded-full hover:bg-white">
                        <Heart className="w-5 h-5 text-amber-600" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2">{product.name}</h3>
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < Math.floor(product.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                        />
                      ))}
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mb-4">
                      ${parseFloat(product.price as any || '0').toFixed(2)}
                    </p>
                    <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                      <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Trending Products */}
      <div className="bg-white py-12 border-t border-amber-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-amber-600" />
              <h2 className="text-3xl font-bold text-slate-900">Trending Now</h2>
            </div>
            <Button variant="outline" onClick={() => navigate("/products")} className="border-amber-300 text-amber-700 hover:bg-amber-50">
              View All <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {trending.map((product) => (
              <Card
                key={product.id}
                className="hover:shadow-lg transition-all cursor-pointer border-amber-100 group"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <CardContent className="p-3">
                  <div className="bg-slate-100 h-32 mb-3 rounded-lg overflow-hidden relative">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 mb-2">{product.name}</h3>
                  <p className="text-lg font-bold text-amber-700">${parseFloat(product.price as any || '0').toFixed(2)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-gradient-to-r from-amber-900 to-orange-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="text-4xl">🚚</div>
              <div>
                <h3 className="font-bold text-lg">Fast Shipping</h3>
                <p className="text-amber-100">Delivery within 2-3 days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-4xl">🔒</div>
              <div>
                <h3 className="font-bold text-lg">Secure Payment</h3>
                <p className="text-amber-100">100% safe transactions</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-4xl">↩️</div>
              <div>
                <h3 className="font-bold text-lg">Easy Returns</h3>
                <p className="text-amber-100">30-day return policy</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
