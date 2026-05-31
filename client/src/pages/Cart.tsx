import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, ShoppingCart, ArrowLeft, Plus, Minus, Package, Truck, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useMemo } from "react";

export default function Cart() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: cartItems, isLoading } = trpc.cart.list.useQuery(undefined, {
    enabled: !!user,
  });

  const { data: recommendations } = trpc.recommendations.getSuggestions.useQuery(
    { productIds: cartItems?.map((item: any) => item.productId) || [] },
    { enabled: !!cartItems && cartItems.length > 0 }
  );

  const updateQuantityMutation = trpc.cart.updateQuantity.useMutation();
  const removeFromCartMutation = trpc.cart.remove.useMutation();

  const totals = useMemo(() => {
    if (!cartItems) return { subtotal: 0, tax: 0, total: 0 };
    const subtotal = cartItems.reduce(
      (sum: number, item: any) => sum + parseFloat(item.product.price as any) * item.quantity,
      0
    );
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cartItems]);

  const handleUpdateQuantity = async (cartId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveFromCart(cartId);
      return;
    }
    try {
      await updateQuantityMutation.mutateAsync({ cartId, quantity: newQuantity });
      toast.success("Quantity updated");
    } catch (error) {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemoveFromCart = async (cartId: number) => {
    try {
      await removeFromCartMutation.mutateAsync(cartId);
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center py-16">
            <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-4">Please Login</h1>
            <p className="text-muted-foreground mb-8">You need to be logged in to view your cart</p>
            <Button onClick={() => navigate("/")} className="bg-blue-600 hover:bg-blue-700">Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-12 border-b">
        <div className="container mx-auto px-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="text-white hover:bg-blue-700 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Button>
          <h1 className="text-4xl font-bold">Shopping Cart</h1>
          <p className="text-blue-100 mt-2">{cartItems?.length || 0} items in your cart</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : cartItems && cartItems.length > 0 ? (
              <div className="space-y-4">
                {cartItems.map((item: any) => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border-0 bg-white">
                    <CardContent className="p-6 flex gap-6">
                      {/* Product Image */}
                      <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {item.product.imageUrl ? (
                          <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-8 h-8 text-slate-400" />
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1">{item.product.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{item.product.category}</p>
                        <p className="font-bold text-blue-600 text-lg">${parseFloat(item.product.price as any).toFixed(2)}</p>
                      </div>

                      {/* Quantity & Remove */}
                      <div className="flex flex-col items-end justify-between">
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveFromCart(item.id)} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="flex items-center border border-slate-300 rounded-lg">
                          <Button variant="ghost" size="sm" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className="rounded-none">
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-3 font-bold min-w-8 text-center">{item.quantity}</span>
                          <Button variant="ghost" size="sm" onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className="rounded-none">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
                <p className="text-muted-foreground mb-8">Add some amazing electronics to get started!</p>
                <Button onClick={() => navigate("/products")} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-6 rounded-lg">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Continue Shopping
                </Button>
              </div>
            )}

            {recommendations && recommendations.length > 0 && (
              <div className="mt-12">
                <h2 className="text-2xl font-bold mb-6">You may also like</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recommendations.map((rec: any) => (
                    <Card
                      key={rec.id}
                      className="overflow-hidden hover:shadow-lg transition-all cursor-pointer"
                      onClick={() => navigate(`/product/${rec.id}`)}
                    >
                      <CardContent className="p-0 bg-slate-100">
                        {rec.imageUrl ? (
                          <img
                            src={rec.imageUrl}
                            alt={rec.name}
                            className="w-full h-40 object-cover"
                          />
                        ) : (
                          <div className="w-full h-40 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                            <span className="text-slate-400 text-sm">No image</span>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex flex-col gap-2 p-4">
                        <h3 className="font-semibold text-sm line-clamp-2">{rec.name}</h3>
                        <p className="font-bold text-blue-600">
                          ${parseFloat(rec.price as any).toFixed(2)}
                        </p>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4 border-0 bg-gradient-to-br from-white to-slate-50 shadow-lg">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-xl font-bold">Order Summary</h3>
                <div className="space-y-3 py-4 border-y">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold">${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span className="font-semibold">${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-blue-600">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-semibold">FREE</span>
                  </div>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-blue-600 text-2xl">${totals.total.toFixed(2)}</span>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-6 rounded-lg transition-all duration-300 transform hover:scale-105" onClick={() => navigate("/checkout")} disabled={!cartItems || cartItems.length === 0}>
                  Proceed to Checkout
                </Button>
                <Button variant="outline" className="w-full rounded-lg" onClick={() => navigate("/products")}>
                  Continue Shopping
                </Button>
              </CardContent>
              {/* Trust Badges */}
              <CardFooter className="flex flex-col gap-3 p-6 border-t bg-slate-50 rounded-b-lg">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Truck className="w-4 h-4 text-blue-600" />
                  Free shipping on orders over $50
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-green-600" />
                  Secure checkout
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
