import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, ShoppingCart } from "lucide-react";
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
      <div className="min-h-screen bg-white flex flex-col">
        <div className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Please login to view your cart</p>
            <Button onClick={() => navigate("/")}>Go Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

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
                  <Card key={item.id} className="overflow-hidden">
                    <CardContent className="p-4 flex gap-4">
                      <div className="w-24 h-24 bg-slate-100 rounded-lg flex-shrink-0">
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center rounded-lg">
                            <span className="text-slate-400 text-xs">No image</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{item.product.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {item.product.category}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-blue-600">
                            ${parseFloat(item.product.price as any).toFixed(2)}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                handleUpdateQuantity(item.id, item.quantity - 1)
                              }
                              className="px-2 py-1 border rounded hover:bg-slate-100"
                              disabled={updateQuantityMutation.isPending}
                            >
                              −
                            </button>
                            <span className="px-3 font-medium">{item.quantity}</span>
                            <button
                              onClick={() =>
                                handleUpdateQuantity(item.id, item.quantity + 1)
                              }
                              className="px-2 py-1 border rounded hover:bg-slate-100"
                              disabled={updateQuantityMutation.isPending}
                            >
                              +
                            </button>
                            <button
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded"
                              disabled={removeFromCartMutation.isPending}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <p className="text-muted-foreground mb-4">Your cart is empty</p>
                <Button onClick={() => navigate("/products")}>Continue Shopping</Button>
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

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-6">Order Summary</h2>
                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">
                      ${totals.subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span className="font-medium">${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-blue-600">${totals.total.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="w-full mb-3"
                  onClick={() => navigate("/checkout")}
                  disabled={!cartItems || cartItems.length === 0}
                >
                  Proceed to Checkout
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/products")}
                >
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
