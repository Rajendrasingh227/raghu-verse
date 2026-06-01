import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb, createProduct, updateProduct, deleteProduct, getUserOrders, createOrder, getOrderById, getOrders, getProductById, getProducts, getCategories, addToCart, removeFromCart, updateCartQuantity, getCartItems } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";
import { invokeLLM } from "./_core/llm";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Products Router
  products: router({
    list: publicProcedure.query(async () => {
      return await getProducts();
    }),
    getById: publicProcedure.input(z.number()).query(async ({ input }) => {
      return await getProductById(input);
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        price: z.number(),
        category: z.string(),
        specifications: z.unknown().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") throw new Error("Admin only");
        return await createProduct({
          name: input.name,
          description: input.description || "",
          price: input.price.toString(),
          category: input.category,
          specifications: input.specifications,
          imageUrl: input.imageUrl,
          rating: 0,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        category: z.string().optional(),
        specifications: z.unknown().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") throw new Error("Admin only");
        return await updateProduct(input.id, {
          name: input.name,
          description: input.description,
          price: input.price?.toString(),
          category: input.category,
          specifications: input.specifications,
          imageUrl: input.imageUrl,
        });
      }),
    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") throw new Error("Admin only");
        return await deleteProduct(input);
      }),
  }),

  // Categories Router
  categories: router({
    list: publicProcedure.query(async () => {
      return await getCategories();
    }),
  }),

  // Cart Router
  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getCartItems(ctx.user!.id);
    }),
    add: protectedProcedure
      .input(z.object({ productId: z.number(), quantity: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await addToCart(ctx.user!.id, input.productId, input.quantity);
      }),
    remove: protectedProcedure
      .input(z.number())
      .mutation(async ({ ctx, input }) => {
        return await removeFromCart(input);
      }),
    updateQuantity: protectedProcedure
      .input(z.object({ cartId: z.number(), quantity: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await updateCartQuantity(input.cartId, input.quantity);
      }),
  }),

  // Orders Router
  orders: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") throw new Error("Admin only");
      return await getOrders();
    }),
    getUserOrders: protectedProcedure.query(async ({ ctx }) => {
      return await getUserOrders(ctx.user!.id);
    }),
    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return await getOrderById(input);
      }),
    create: protectedProcedure
      .input(z.object({
        shippingAddress: z.string(),
        totalAmount: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const order = await createOrder(
          ctx.user!.id,
          input.shippingAddress,
          input.totalAmount
        );
        
        // Send notification to owner
        if (order && order.id) {
          await notifyOwner({
            title: "New Order Placed",
            content: `Order #${order.id} from ${ctx.user!.name} - Total: $${input.totalAmount.toFixed(2)}`,
          });
        }

        return order;
      }),
  }),

  // Recommendations Router
  recommendations: router({
    getSuggestions: publicProcedure
      .input(z.object({ productIds: z.array(z.number()) }))
      .query(async ({ input }) => {
        if (input.productIds.length === 0) return [];
        
        try {
          const products = await getProducts();
          const currentProducts = products.filter((p: any) => 
            input.productIds.includes(p.id)
          );

          if (currentProducts.length === 0) return [];

          const prompt = `Given these electronics products: ${currentProducts.map((p: any) => p.name).join(", ")}, suggest 3-4 complementary or similar electronic products that a customer might also want to buy. Return ONLY a JSON array with product names, no other text.`;

          const response = await invokeLLM({
            messages: [
              { role: "system", content: "You are a helpful shopping assistant." },
              { role: "user", content: prompt as string },
            ],
          });

          const content = response.choices[0].message.content;
          const suggestions = typeof content === 'string' ? JSON.parse(content) : [];
          
          // Find matching products from our database
          const recommended = products.filter((p: any) =>
            suggestions.some((s: string) => 
              p.name.toLowerCase().includes(s.toLowerCase()) ||
              s.toLowerCase().includes(p.name.toLowerCase())
            ) && !input.productIds.includes(p.id)
          ).slice(0, 4);

          return recommended.length > 0 ? recommended : products.slice(0, 4);
        } catch (error) {
          console.error("Recommendation error:", error);
          return (await getProducts()).slice(0, 4);
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
