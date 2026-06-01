import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ShoppingCart, Star, Search, Filter, ArrowLeft, Zap, Heart, Eye } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Products() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [minRating, setMinRating] = useState(0);

  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const addToCartMutation = trpc.cart.add.useMutation();

  // Filter and sort products
  let filteredProducts = products || [];

  if (searchTerm) {
    filteredProducts = filteredProducts.filter((p: any) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  if (selectedCategory) {
    filteredProducts = filteredProducts.filter(
      (p: any) => {
        const catName = categories?.find((c: any) => c.id === p.categoryId)?.name;
        return catName === selectedCategory;
      }
    );
  }

  // Price filter
  filteredProducts = filteredProducts.filter((p: any) => {
    const price = parseFloat(p.price || '0');
    return price >= priceRange.min && price <= priceRange.max;
  });

  // Rating filter
  filteredProducts = filteredProducts.filter((p: any) => (p.rating || 0) >= minRating);

  // Sort
  if (sortBy === "price-low") {
    filteredProducts = [...filteredProducts].sort(
      (a: any, b: any) => parseFloat(a.price) - parseFloat(b.price)
    );
  } else if (sortBy === "price-high") {
    filteredProducts = [...filteredProducts].sort(
      (a: any, b: any) => parseFloat(b.price) - parseFloat(a.price)
    );
  } else if (sortBy === "rating") {
    filteredProducts = [...filteredProducts].sort(
      (a: any, b: any) => (b.rating || 0) - (a.rating || 0)
    );
  } else if (sortBy === "newest") {
    filteredProducts = [...filteredProducts].sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const handleAddToCart = async (productId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    try {
      await addToCartMutation.mutateAsync({ productId, quantity: 1 });
      toast.success("Added to cart!");
    } catch (error) {
      toast.error("Failed to add to cart");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white py-12 border-b-4 border-amber-600">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="text-white hover:bg-amber-600 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back Home
          </Button>
          <h1 className="text-4xl font-bold mb-2">Electronics Catalog</h1>
          <p className="text-amber-100">
            Discover {filteredProducts.length} premium products
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-white to-amber-50 p-6 rounded-xl sticky top-4 space-y-6 shadow-lg border-2 border-amber-200">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-900">
                <Filter className="w-5 h-5 text-amber-600" />
                Filters
              </h2>

              {/* Search */}
              <div>
                <label className="text-sm font-semibold mb-2 block text-slate-900">
                  Search Products
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 rounded-lg border-amber-300 focus:border-amber-600 focus:ring-amber-600"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="text-sm font-semibold mb-3 block text-slate-900">
                  Category
                </label>
                <div className="space-y-2">
                  <Button
                    variant={!selectedCategory ? "default" : "outline"}
                    className={`w-full justify-start rounded-lg transition-all duration-200 ${
                      !selectedCategory
                        ? "bg-amber-600 hover:bg-amber-700 text-white"
                        : "border-amber-300 text-slate-700 hover:bg-amber-100"
                    }`}
                    onClick={() => setSelectedCategory("")}
                  >
                    All Categories
                  </Button>
                  {categories?.map((cat: any) => (
                    <Button
                      key={cat.id}
                      variant={selectedCategory === cat.name ? "default" : "outline"}
                      className={`w-full justify-start rounded-lg transition-all duration-200 ${
                        selectedCategory === cat.name
                          ? "bg-amber-600 hover:bg-amber-700 text-white"
                          : "border-amber-300 text-slate-700 hover:bg-amber-100"
                      }`}
                      onClick={() => setSelectedCategory(cat.name)}
                    >
                      {cat.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <label className="text-sm font-semibold mb-3 block text-slate-900">
                  Price Range
                </label>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Min: ${priceRange.min}</p>
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({ ...priceRange, min: parseInt(e.target.value) })}
                      className="w-full accent-amber-600"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Max: ${priceRange.max}</p>
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) })}
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <label className="text-sm font-semibold mb-3 block text-slate-900">
                  Minimum Rating
                </label>
                <div className="space-y-2">
                  {[0, 3, 3.5, 4, 4.5].map((rating) => (
                    <Button
                      key={rating}
                      variant={minRating === rating ? "default" : "outline"}
                      className={`w-full justify-start rounded-lg transition-all duration-200 text-sm ${
                        minRating === rating
                          ? "bg-amber-600 hover:bg-amber-700 text-white"
                          : "border-amber-300 text-slate-700 hover:bg-amber-100"
                      }`}
                      onClick={() => setMinRating(rating)}
                    >
                      {rating === 0 ? "All Ratings" : `${rating}★ & Up`}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-sm font-semibold mb-2 block text-slate-900">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-2 border-2 border-amber-300 rounded-lg bg-white focus:border-amber-600 focus:ring-amber-600 text-slate-900"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              {/* Clear Filters */}
              {(searchTerm || selectedCategory || priceRange.min > 0 || priceRange.max < 10000 || minRating > 0) && (
                <Button
                  className="w-full rounded-lg transition-all duration-200 bg-slate-200 text-slate-900 hover:bg-slate-300"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                    setPriceRange({ min: 0, max: 10000 });
                    setMinRating(0);
                  }}
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-80 rounded-xl" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-amber-300 mx-auto mb-4" />
                <p className="text-xl text-slate-600 mb-4">
                  No products found matching your filters
                </p>
                <Button
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                    setPriceRange({ min: 0, max: 10000 });
                    setMinRating(0);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product: any) => (
                  <Card
                    key={product.id}
                    className="overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-amber-100 bg-white cursor-pointer group"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <CardContent className="p-0 bg-gradient-to-br from-amber-100 to-orange-100 h-48 relative overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center">
                          <ShoppingCart className="w-12 h-12 text-amber-600 opacity-50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                      
                      {/* Action Buttons */}
                      <div className="absolute top-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="bg-white/90 p-2 rounded-full hover:bg-white">
                          <Heart className="w-5 h-5 text-amber-600" />
                        </button>
                        <button className="bg-white/90 p-2 rounded-full hover:bg-white">
                          <Eye className="w-5 h-5 text-amber-600" />
                        </button>
                      </div>

                      {product.rating === 5 && (
                        <div className="absolute top-3 right-3 bg-amber-400 text-slate-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          Best Seller
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex flex-col gap-3 p-4">
                      <div>
                        <h3 className="font-semibold line-clamp-2 hover:text-amber-700 transition-colors text-slate-900">
                          {product.name}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {categories?.find((c: any) => c.id === product.categoryId)?.name}
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < (product.rating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300"
                              }`}
                            />
                          ))}
                          <span className="text-xs text-slate-600 ml-1">
                            ({product.rating || 0})
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center w-full pt-2 border-t border-amber-200">
                        <p className="font-bold text-amber-700 text-lg">
                          ${parseFloat(product.price).toFixed(2)}
                        </p>
                        <Button
                          size="sm"
                          className="bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-all duration-200 transform hover:scale-110"
                          onClick={(e) => handleAddToCart(product.id, e)}
                          disabled={addToCartMutation.isPending}
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
