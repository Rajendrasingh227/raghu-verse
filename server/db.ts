import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, categories, cartItems, orders, orderItems, wishlists, reviews, comparisons, type Product, type CartItem, type Order, type OrderItem, type Review, type Wishlist } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Products
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createProduct(data: {
  name: string;
  description?: string;
  price: string;
  category: string;
  specifications?: unknown;
  imageUrl?: string;
  rating?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(products).values({
    name: data.name,
    description: data.description,
    price: data.price,
    category: data.category,
    specifications: data.specifications ? JSON.stringify(data.specifications) : null,
    imageUrl: data.imageUrl,
    rating: data.rating || 0,
  });
  
  return { id: Number((result as any).insertId), ...data };
}

export async function updateProduct(id: number, data: Partial<{
  name: string;
  description: string;
  price: string;
  category: string;
  specifications: unknown;
  imageUrl: string;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = data.price;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.specifications !== undefined) updateData.specifications = JSON.stringify(data.specifications);
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
  
  await db.update(products).set(updateData).where(eq(products.id, id));
  return { id, ...data };
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(products).where(eq(products.id, id));
  return { success: true };
}

// Categories
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories);
}

// Cart
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const items = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  
  // Fetch product details for each cart item
  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const product = await getProductById(item.productId);
      return {
        ...item,
        product: product || { id: item.productId, name: "Unknown", price: "0" },
      };
    })
  );
  
  return itemsWithProducts;
}

export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if item already in cart
  const existing = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)))
    .limit(1);
  
  if (existing.length > 0) {
    // Update quantity
    await db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
    return existing[0];
  }
  
  // Add new item
  const result = await db.insert(cartItems).values({
    userId,
    productId,
    quantity,
  });
  
  return { id: Number((result as any).insertId), userId, productId, quantity };
}

export async function removeFromCart(cartId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cartItems).where(eq(cartItems.id, cartId));
  return { success: true };
}

export async function updateCartQuantity(cartId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (quantity <= 0) {
    return await removeFromCart(cartId);
  }
  
  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartId));
  return { success: true };
}

// Orders
export async function getOrders() {
  const db = await getDb();
  if (!db) return [];
  
  const allOrders = await db.select().from(orders);
  
  // Fetch related data
  const ordersWithDetails = await Promise.all(
    allOrders.map(async (order) => {
      const user = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const product = await getProductById(item.productId);
          return { ...item, product };
        })
      );
      
      return {
        ...order,
        user: user[0],
        orderItems: itemsWithProducts,
      };
    })
  );
  
  return ordersWithDetails;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!result.length) return null;
  
  const order = result[0];
  const user = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  
  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const product = await getProductById(item.productId);
      return { ...item, product };
    })
  );
  
  return {
    ...order,
    user: user[0],
    orderItems: itemsWithProducts,
  };
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const userOrders = await db.select().from(orders).where(eq(orders.userId, userId));
  
  const ordersWithDetails = await Promise.all(
    userOrders.map(async (order) => {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const product = await getProductById(item.productId);
          return { ...item, product };
        })
      );
      
      return {
        ...order,
        orderItems: itemsWithProducts,
      };
    })
  );
  
  return ordersWithDetails;
}

export async function createOrder(userId: number, shippingAddress: string, totalAmount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Create order
  const orderResult = await db.insert(orders).values({
    userId,
    shippingAddress,
    totalAmount: totalAmount.toString(),
    status: "pending",
  });
  
  const orderId = Number((orderResult as any).insertId);
  
  // Get user's cart items
  const userCartItems = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  
  // Create order items and clear cart
  for (const cartItem of userCartItems) {
    const product = await getProductById(cartItem.productId);
    if (product) {
      await db.insert(orderItems).values({
        orderId,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        price: product.price,
      });
    }
    await db.delete(cartItems).where(eq(cartItems.id, cartItem.id));
  }
  
  return await getOrderById(orderId);
}

// Wishlist
export async function addToWishlist(userId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(wishlists).where(
    and(eq(wishlists.userId, userId), eq(wishlists.productId, productId))
  ).limit(1);
  
  if (existing.length > 0) return existing[0];
  
  const result = await db.insert(wishlists).values({ userId, productId });
  return { id: Number((result as any).insertId), userId, productId };
}

export async function removeFromWishlist(userId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(wishlists).where(
    and(eq(wishlists.userId, userId), eq(wishlists.productId, productId))
  );
  return { success: true };
}

export async function getWishlist(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const items = await db.select().from(wishlists).where(eq(wishlists.userId, userId));
  const products = await Promise.all(
    items.map(async (item) => getProductById(item.productId))
  );
  return products.filter(Boolean);
}

// Reviews
export async function addReview(productId: number, userId: number, rating: number, title: string, comment?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(reviews).values({
    productId,
    userId,
    rating,
    title,
    comment,
    verified: 1,
  });
  
  return { id: Number((result as any).insertId), productId, userId, rating, title, comment };
}

export async function getProductReviews(productId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const productReviews = await db.select().from(reviews).where(eq(reviews.productId, productId));
  
  const reviewsWithUsers = await Promise.all(
    productReviews.map(async (review) => {
      const user = await db.select().from(users).where(eq(users.id, review.userId)).limit(1);
      return { ...review, user: user[0] };
    })
  );
  
  return reviewsWithUsers;
}

// Comparisons
export async function createComparison(userId: number, product1Id: number, product2Id: number, product3Id?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(comparisons).values({
    userId,
    product1Id,
    product2Id,
    product3Id,
  });
  
  return { id: Number((result as any).insertId), userId, product1Id, product2Id, product3Id };
}

export async function getComparison(comparisonId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const comparison = await db.select().from(comparisons).where(eq(comparisons.id, comparisonId)).limit(1);
  if (!comparison.length) return null;
  
  const comp = comparison[0];
  const products = await Promise.all([
    getProductById(comp.product1Id),
    getProductById(comp.product2Id),
    comp.product3Id ? getProductById(comp.product3Id) : null,
  ]);
  
  return { ...comp, products: products.filter(Boolean) };
}
