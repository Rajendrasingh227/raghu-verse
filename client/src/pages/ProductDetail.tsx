import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { ShoppingCart, Star, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);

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
      await addToCartMutation.mutateAsync({ productId: productId || 0, quantity });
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
          <Skeleton className="h-96 mb-8" />
          <Skeleton className="h-32" />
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
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="bg-slate-50 py-4 border-b">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="text-muted-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </div>
      </div>

      {/* Product Details */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Image */}
          <div className="flex items-center justify-center bg-slate-100 rounded-lg h-96">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <ShoppingCart className="w-24 h-24 text-slate-300" />
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-4">
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {product.category}
                </span>
              </div>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-6">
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
                <span className="text-sm text-muted-foreground">
                  ({product.rating || 0} stars)
                </span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <p className="text-5xl font-bold text-blue-600 mb-2">
                  ${parseFloat(product.price as any).toFixed(2)}
                </p>
                <p className="text-muted-foreground">In Stock</p>
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{product.description}</p>
                </div>
              )}

              {/* Specifications */}
              {Object.keys(specifications).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                  <div className="space-y-2">
                    {Object.entries(specifications).map(([key, value]: any) => (
                      <div key={key} className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground capitalize">
                          {key}:
                        </span>
                        <span className="font-semibold">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Add to Cart Section */}
            <div className="border-t pt-6 space-y-4">
              <div className="flex gap-4">
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </Button>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-16 border-0 text-center"
                    min="1"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
        {recommendations && recommendations.length > 0 && (
          <div className="border-t pt-16">
            <h2 className="text-3xl font-bold mb-8">You may also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((rec: any) => (
                <Card
                  key={rec.id}
                  className="overflow-hidden hover:shadow-xl transition-all cursor-pointer"
                  onClick={() => navigate(`/product/${rec.id}`)}
                >
                  <CardContent className="p-0 bg-slate-100 h-40">
                    {rec.imageUrl ? (
                      <img
                        src={rec.imageUrl}
                        alt={rec.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                        <ShoppingCart className="w-8 h-8 text-slate-400" />
                      </div>
                    )}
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
