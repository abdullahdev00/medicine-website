'use client'

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trash2, Minus, Plus, ShoppingCart } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { useToast } from "@/hooks/use-toast";
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/lib/providers";
import { useCart } from "@/hooks/use-cart";

export default function CartPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const { cartItems, isLoading, updateQuantity, removeItem, isUpdatingQuantity, isRemovingItem } = useCart();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.selectedPackage?.price || "0") * item.quantity,
    0
  );
  const deliveryCharges = 150;
  const total = subtotal + deliveryCharges;

  return (
    <div className="min-h-screen bg-background pb-80 md:pb-72">
      <div className="max-w-3xl mx-auto px-4 py-4 sm:py-6">
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-md pt-2 pb-4 mb-2 flex items-center gap-4">
          <button
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-card shadow-md border border-border/40 flex items-center justify-center hover:bg-accent active:scale-95 transition-all cursor-pointer flex-shrink-0"
            onClick={() => router.push("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </button>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold">Shopping Cart</h1>
            {cartItems.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
              </p>
            )}
          </div>
        </div>

        {/* Cart Items List */}
        <div className="space-y-4 pt-2">
          {cartItems.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Your Cart is Empty"
              description="Looks like you haven't added any items to your cart yet. Start shopping and discover our quality medicines and health products."
              actionLabel="Start Shopping"
              onAction={() => router.push("/")}
              testId="button-start-shopping"
            />
          ) : (
            <>
              {cartItems.map((item) => (
                <Card 
                  key={item.id} 
                  className="shadow-md hover:shadow-lg rounded-3xl border border-border/40 overflow-hidden bg-card transition-shadow"
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex gap-3 sm:gap-4">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-primary/10 to-accent/20 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <img
                          src={item.product?.images?.[0] || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400"}
                          alt={item.product?.name}
                          className="w-full h-full object-contain p-2"
                          data-testid={`img-cart-item-${item.id}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-2.5 sm:space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm sm:text-base truncate" data-testid={`text-cart-item-name-${item.id}`}>
                              {item.product?.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">{item.selectedPackage?.name}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full h-8 w-8 sm:h-9 sm:w-9 text-destructive hover:bg-destructive/10 active:scale-95 cursor-pointer flex-shrink-0"
                            onClick={() => removeItem(item.id)}
                            disabled={isRemovingItem}
                            data-testid={`button-remove-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2 sm:gap-3 bg-accent/50 rounded-full p-1 border border-border/30">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="rounded-full h-7 w-7 sm:h-8 sm:w-8 hover:bg-background active:scale-95 cursor-pointer"
                              onClick={() => updateQuantity(item.id, -1)}
                              disabled={isUpdatingQuantity || item.quantity <= 1}
                              data-testid={`button-decrease-${item.id}`}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-6 sm:w-8 text-center text-sm sm:text-base font-bold" data-testid={`text-quantity-${item.id}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="rounded-full h-7 w-7 sm:h-8 sm:w-8 hover:bg-background active:scale-95 cursor-pointer"
                              onClick={() => updateQuantity(item.id, 1)}
                              disabled={isUpdatingQuantity}
                              data-testid={`button-increase-${item.id}`}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="font-bold text-base sm:text-lg text-primary whitespace-nowrap" data-testid={`text-price-${item.id}`}>
                            Rs {(parseFloat(item.selectedPackage?.price || "0") * item.quantity).toFixed(0)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Floating Checkout Summary Box */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-24 sm:bottom-22 left-0 right-0 z-40 px-4 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <Card className="shadow-2xl rounded-3xl border border-border/50 bg-card/95 backdrop-blur-md">
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="space-y-2 text-sm sm:text-base">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold">Rs {subtotal.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Delivery Charges</span>
                    <span className="font-semibold">Rs {deliveryCharges}</span>
                  </div>
                  <div className="h-px bg-border/60" />
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-base sm:text-lg">Total</span>
                    <span className="font-bold text-lg sm:text-xl text-primary">Rs {total.toFixed(0)}</span>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="w-full rounded-full h-12 sm:h-14 text-base font-semibold shadow-lg hover:shadow-xl active:scale-[0.98] transition-all cursor-pointer"
                  onClick={() => router.push("/checkout")}
                  data-testid="button-checkout"
                >
                  Proceed to Checkout
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
