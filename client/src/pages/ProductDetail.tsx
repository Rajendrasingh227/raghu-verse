import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { ShoppingCart, Star, ArrowLeft, Zap, Check, Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const productId = params?.id ? parseInt(params.id) : null;
  const { data: product, isLoading } = trpc.products.getById.useQuery(productId || 0, {
    enabled: !!productId,
  });

  const { data: recommendations } = trpc.recommendations.getSuggestions.useQuery(
    { productIds: productId ? [productId] : [] },
    { enabled: !!productId }
  );

  const addToCartMutation = trpc.cart.add.useMutation();

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    try {
      await addToCartMutation.mutateAsync({
        productId: productId || 0,
        quantity,
      });
      toast.success("Added to cart!");
      setQuantity(1);
    } catch (error) {
      toast.error("Failed to add to cart");
    }
  };

  if (!match) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-96 mb-8 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white py-8">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">Product not found</p>
          </div>
        </div>
      </div>
    );
  }

  const specifications = product.specifications
    ? typeof product.specifications === "string"
      ? JSON.parse(product.specifications)
      : product.specifications
    : {};

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Breadcrumb */}
      <div className="bg-white py-4 border-b">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="text-muted-foreground hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </div>
      </div>

      {/* Product Details */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Image with Premium Design */}
          <div className="flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl h-96 relative overflow-hidden group">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <ShoppingCart className="w-24 h-24 text-slate-300 opacity-50" />
              </div>
            )}
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {product.category}
                </span>
                {product.rating === 5 && (
                  <span className="text-sm font-semibold text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    Best Seller
                  </span>
                )}
              </div>
              <h1 className="text-5xl font-bold mb-4 text-slate-900">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < (product.rating || 0)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-lg font-semibold text-slate-900">
                  {product.rating || 0} stars
                </span>
              </div>

              {/* Price */}
              <div className="mb-8 pb-8 border-b">
                <p className="text-5xl font-bold text-blue-600 mb-2">
                  ${parseFloat(product.price as any).toFixed(2)}
                </p>
                <p className="text-lg text-green-600 font-semibold flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  In Stock
                </p>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-3">Description</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Specifications */}
              {Object.keys(specifications).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4">Specifications</h3>
                  <div className="space-y-3 bg-slate-50 p-6 rounded-xl">
                    {Object.entries(specifications).map(([key, value]: any) => (
                      <div key={key} className="flex justify-between items-center">
                        <span className="text-muted-foreground font-semibold capitalize">
                          {key}:
                        </span>
                        <span className="font-bold text-slate-900">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Add to Cart Section */}
            <div className="border-t pt-6 space-y-4">
              <div className="flex gap-4">
                <div className="flex items-center border-2 border-slate-300 rounded-lg overflow-hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="rounded-none hover:bg-slate-100"
                  >
                    −
                  </Button>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-16 border-0 text-center font-bold text-lg"
                    min="1"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                    className="rounded-none hover:bg-slate-100"
                  >
                    +
                  </Button>
                </div>
                <Button
                  size="lg"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending}
                >
                  <ShoppingCart className="w-6 h-6 mr-2" />
                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-lg border-2 transition-all duration-300"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                >
                  <Heart
                    className={`w-6 h-6 ${
                      isWishlisted ? "fill-red-500 text-red-500" : "text-slate-400"
                    }`}
                  />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
        {recommendations && recommendations.length > 0 && (
          <div className="border-t pt-16">
            <h2 className="text-4xl font-bold mb-8">You may also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((rec: any) => (
                <Card
                  key={rec.id}
                  className="overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-0 bg-white cursor-pointer group"
                  onClick={() => navigate(`/product/${rec.id}`)}
                >
                  <CardContent className="p-0 bg-gradient-to-br from-slate-100 to-slate-200 h-40 relative overflow-hidden">
                    {rec.imageUrl ? (
                      <img
                        src={rec.imageUrl}
                        alt={rec.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                        <ShoppingCart className="w-8 h-8 text-slate-400 opacity-50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-2 p-3">
                    <h3 className="font-semibold line-clamp-2 text-sm">
                      {rec.name}
                    </h3>
                    <div className="flex justify-between items-center w-full">
                      <p className="font-bold text-blue-600">
                        ${parseFloat(rec.price as any).toFixed(2)}
                      </p>
                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 transform hover:scale-110"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!user) {
                            toast.error("Please login");
                            return;
                          }
                          addToCartMutation.mutate({
                            productId: rec.id,
                            quantity: 1,
                          });
                        }}
                      >
                        <ShoppingCart className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
