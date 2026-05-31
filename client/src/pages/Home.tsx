import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import {
  ShoppingCart,
  Smartphone,
  Laptop,
  Headphones,
  Tv,
  Package,
  Star,
  Zap,
  Shield,
  Truck,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

export default function Home() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const addToCartMutation = trpc.cart.add.useMutation();

  const featuredProducts = products?.slice(0, 6) || [];

  const categoryIcons: Record<string, any> = {
    Phones: Smartphone,
    Laptops: Laptop,
    Audio: Headphones,
    TVs: Tv,
    Accessories: Package,
    Cameras: Package,
  };

  const handleAddToCart = async (productId: number) => {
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
    <div className="min-h-screen bg-white">
      {/* Premium Hero Section with Gradient Animation */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white py-32">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-300 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="mb-6 inline-block">
              <span className="text-sm font-semibold text-blue-100 bg-blue-500 bg-opacity-30 px-4 py-2 rounded-full backdrop-blur-sm">
                ✨ Premium Electronics Store
              </span>
            </div>
            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
              Welcome to <span className="bg-gradient-to-r from-blue-200 to-cyan-200 bg-clip-text text-transparent">Raghu Verse</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed">
              Discover cutting-edge electronics and premium gadgets at unbeatable prices. Experience the future today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                onClick={() => navigate("/products")}
              >
                <ShoppingCart className="w-6 h-6 mr-2" />
                Shop Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-blue-700 hover:border-blue-700 font-semibold text-lg px-8 py-6 rounded-lg transition-all duration-300"
                onClick={() => navigate("/products")}
              >
                Browse Categories
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Fast Shipping</h3>
                <p className="text-slate-300 text-sm">Delivery within 2-3 days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500 rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Secure Payment</h3>
                <p className="text-slate-300 text-sm">100% safe transactions</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500 rounded-lg">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Easy Returns</h3>
                <p className="text-slate-300 text-sm">30-day return policy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section with Enhanced Design */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">Shop by Category</h2>
            <p className="text-xl text-muted-foreground">Explore our wide range of premium electronics</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories?.map((cat: any) => {
              const Icon = categoryIcons[cat.name] || Package;
              return (
                <Card
                  key={cat.id}
                  className="overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 bg-gradient-to-br from-slate-50 to-slate-100 border-0"
                  onClick={() => navigate("/products")}
                >
                  <CardContent className="p-8 flex flex-col items-center justify-center h-40 bg-gradient-to-br from-blue-50 to-indigo-50">
                    <div className="p-4 bg-blue-100 rounded-full mb-4 transform transition-transform duration-300 group-hover:scale-110">
                      <Icon className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-center text-lg text-slate-900">{cat.name}</h3>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">Featured Products</h2>
            <p className="text-xl text-muted-foreground">Handpicked selections for you</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product: any) => (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-0 bg-white"
                >
                  <CardContent
                    className="p-0 bg-gradient-to-br from-slate-100 to-slate-200 h-56 cursor-pointer relative overflow-hidden group"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                        <ShoppingCart className="w-16 h-16 text-slate-400 opacity-50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-4 p-6">
                    <div
                      className="w-full cursor-pointer"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      <h3 className="font-bold text-lg line-clamp-2 hover:text-blue-600 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">{product.category}</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < (product.rating || 0)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                        <span className="text-xs text-muted-foreground ml-1">
                          ({product.rating || 0})
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center w-full pt-3 border-t">
                      <p className="font-bold text-blue-600 text-xl">
                        ${parseFloat(product.price).toFixed(2)}
                      </p>
                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 transform hover:scale-110"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product.id);
                        }}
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

          <div className="text-center mt-12">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              onClick={() => navigate("/products")}
            >
              View All Products
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-5xl font-bold mb-6">Ready to Upgrade Your Tech?</h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Join thousands of satisfied customers enjoying premium electronics at the best prices
          </p>
          <Button
            size="lg"
            className="bg-white text-blue-600 hover:bg-blue-50 font-semibold text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={() => navigate("/products")}
          >
            Start Shopping Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  );
}
