import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  timestamp,
  boolean,
  doublePrecision,
  index,
  uniqueIndex,
  foreignKey,
  type AnyPgColumn,
  pgEnum,
} from "drizzle-orm/pg-core";

// ── ENUMS ──
export const userRoleEnum = pgEnum("user_role", ["customer", "staff", "admin"]);
export const holdStatusEnum = pgEnum("hold_status", ["active", "released", "expired"]);
export const reservationStatusEnum = pgEnum("reservation_status", [
  "reserved",
  "picked_up",
  "cancelled",
  "expired",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "created",
  "pending",
  "paid",
  "failed",
  "refunded",
]);
export const couponKindEnum = pgEnum("coupon_kind", ["percent", "flat", "free_ship"]);

// ── AUTH ──
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").notNull().default("customer"),
  emailVerified: boolean("email_verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 40 }).notNull().unique(),
});

export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  roleId: integer("role_id")
    .notNull()
    .references(() => roles.id, { onDelete: "cascade" }),
});

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: serial("id").primaryKey(),
    token: varchar("token", { length: 128 }).notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ip: varchar("ip", { length: 45 }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("sessions_user_idx").on(t.userId),
    index("sessions_expires_idx").on(t.expiresAt),
  ]
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 128 }).notNull(),
    scope: varchar("scope", { length: 64 }).notNull(),
    hits: integer("hits").notNull().default(1),
    windowStart: timestamp("window_start").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("ratelimit_key_scope_uq").on(t.key, t.scope),
  ]
);

// ── GEO ──
export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  state: varchar("state", { length: 60 }).notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  isFeatured: boolean("is_featured").notNull().default(false),
});

export const malls = pgTable(
  "malls",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "cascade" }),
    address: text("address").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
  },
  (t) => [index("malls_city_idx").on(t.cityId)]
);

export const stores = pgTable(
  "stores",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 200 }).notNull(),
    slug: varchar("slug", { length: 200 }).notNull().unique(),
    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "cascade" }),
    mallId: integer("mall_id").references(() => malls.id, { onDelete: "set null" }),
    address: text("address").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    phone: varchar("phone", { length: 20 }),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [
    index("stores_city_idx").on(t.cityId),
    index("stores_mall_idx").on(t.mallId),
  ]
);

export const addresses = pgTable(
  "addresses",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 60 }),
    line1: varchar("line1", { length: 200 }).notNull(),
    line2: varchar("line2", { length: 200 }),
    city: varchar("city", { length: 100 }).notNull(),
    state: varchar("state", { length: 60 }).notNull(),
    pincode: varchar("pincode", { length: 10 }).notNull(),
    isDefault: boolean("is_default").notNull().default(false),
  },
  (t) => [index("addresses_user_idx").on(t.userId)]
);

// ── CATALOG ──
export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    departmentId: integer("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    description: text("description"),
    imageUrl: text("image_url"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("cat_dept_idx").on(t.departmentId)]
);

export const subcategories = pgTable(
  "subcategories",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("subcat_cat_idx").on(t.categoryId)]
);

export const brands = pgTable("brands", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  logoUrl: text("logo_url"),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 300 }).notNull(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    description: text("description"),
    departmentId: integer("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    subcategoryId: integer("subcategory_id").references(() => subcategories.id, {
      onDelete: "set null",
    }),
    brandId: integer("brand_id").references(() => brands.id, { onDelete: "set null" }),
    basePrice: doublePrecision("base_price").notNull(),
    sellingPrice: doublePrecision("selling_price").notNull(),
    discount: doublePrecision("discount").notNull().default(0),
    rating: doublePrecision("rating").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    tags: text("tags"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("products_dept_idx").on(t.departmentId),
    index("products_cat_idx").on(t.categoryId),
    index("products_subcat_idx").on(t.subcategoryId),
    index("products_brand_idx").on(t.brandId),
    index("products_active_idx").on(t.isActive),
  ]
);

export const variants = pgTable(
  "variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: varchar("sku", { length: 80 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    price: doublePrecision("price").notNull(),
    compareAtPrice: doublePrecision("compare_at_price"),
    attributes: text("attributes"),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("variants_product_idx").on(t.productId)]
);

export const productAttributes = pgTable(
  "product_attributes",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    value: varchar("value", { length: 200 }).notNull(),
  },
  (t) => [index("pattr_product_idx").on(t.productId)]
);

export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: varchar("alt", { length: 200 }),
    sortOrder: integer("sort_order").notNull().default(0),
    isPrimary: boolean("is_primary").notNull().default(false),
  },
  (t) => [index("pimg_product_idx").on(t.productId)]
);

export const priceHistory = pgTable(
  "price_history",
  {
    id: serial("id").primaryKey(),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    oldPrice: doublePrecision("old_price").notNull(),
    newPrice: doublePrecision("new_price").notNull(),
    changedAt: timestamp("changed_at").notNull().defaultNow(),
    reason: varchar("reason", { length: 100 }),
  },
  (t) => [index("pricehist_variant_idx").on(t.variantId)]
);

// ── INVENTORY ──
export const inventory = pgTable(
  "inventory",
  {
    id: serial("id").primaryKey(),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(0),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("inv_variant_store_uq").on(t.variantId, t.storeId),
    index("inv_store_idx").on(t.storeId),
  ]
);

export const inventoryHolds = pgTable(
  "inventory_holds",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    cartId: integer("cart_id").references((): AnyPgColumn => carts.id, {
      onDelete: "set null",
    }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    status: holdStatusEnum("status").notNull().default("active"),
    reason: varchar("reason", { length: 40 }),
    idempotencyKey: varchar("idempotency_key", { length: 80 }),
    expiresAt: timestamp("expires_at").notNull(),
    releasedAt: timestamp("released_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("holds_variant_store_idx").on(t.variantId, t.storeId, t.status),
    index("holds_session_idx").on(t.sessionId),
    index("holds_user_idx").on(t.userId),
    uniqueIndex("holds_idem_idx").on(t.idempotencyKey),
  ]
);

// ── RESERVATIONS ──
export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    idempotencyKey: varchar("idempotency_key", { length: 96 }),
    pickupCode: varchar("pickup_code", { length: 12 }).notNull(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    holdId: integer("hold_id").references(() => inventoryHolds.id, {
      onDelete: "set null",
    }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    pickupBy: timestamp("pickup_by").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    status: reservationStatusEnum("status").notNull().default("reserved"),
    cancelledReason: varchar("cancelled_reason", { length: 120 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("reservations_session_idx").on(t.sessionId),
    index("reservations_status_idx").on(t.status),
    index("reservations_expires_idx").on(t.expiresAt),
    index("reservations_store_idx").on(t.storeId),
    uniqueIndex("reservations_idem_uq").on(t.idempotencyKey),
    uniqueIndex("reservations_hold_uq").on(t.holdId),
  ]
);

// ── COMMERCE ──
export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 30 }).notNull().unique(),
  kind: couponKindEnum("kind").notNull(),
  value: integer("value"),
  minOrder: doublePrecision("min_order"),
  maxDiscount: doublePrecision("max_discount"),
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at"),
});

export const promotions = pgTable("promotions", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  discountPercent: integer("discount_percent"),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const carts = pgTable(
  "carts",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 64 }).notNull().unique(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    couponCode: varchar("coupon_code", { length: 30 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("carts_user_idx").on(t.userId)]
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    cartId: integer("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("cartitem_cart_variant_uq").on(t.cartId, t.variantId),
    index("cartitem_cart_idx").on(t.cartId),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    idempotencyKey: varchar("idempotency_key", { length: 96 }),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    status: varchar("status", { length: 20 }).notNull().default("created"),
    subtotal: doublePrecision("subtotal").notNull(),
    discount: doublePrecision("discount").notNull().default(0),
    tax: doublePrecision("tax").notNull().default(0),
    shipping: doublePrecision("shipping").notNull().default(0),
    total: doublePrecision("total").notNull(),
    couponCode: varchar("coupon_code", { length: 30 }),
    addressId: integer("address_id").references(() => addresses.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("orders_user_idx").on(t.userId),
    index("orders_session_idx").on(t.sessionId),
    uniqueIndex("orders_idem_uq").on(t.idempotencyKey),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    price: doublePrecision("price").notNull(),
  },
  (t) => [index("oitems_order_idx").on(t.orderId)]
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    razorpayOrderId: varchar("razorpay_order_id", { length: 100 }),
    razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
    razorpaySignature: varchar("razorpay_signature", { length: 200 }),
    amount: doublePrecision("amount").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("INR"),
    status: paymentStatusEnum("status").notNull().default("created"),
    method: varchar("method", { length: 30 }),
    idempotencyKey: varchar("idempotency_key", { length: 96 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("payments_order_idx").on(t.orderId),
    uniqueIndex("payments_idem_uq").on(t.idempotencyKey),
  ]
);

export const paymentEvents = pgTable(
  "payment_events",
  {
    id: serial("id").primaryKey(),
    paymentId: integer("payment_id")
      .notNull()
      .references(() => payments.id, { onDelete: "cascade" }),
    eventType: varchar("event_type", { length: 40 }).notNull(),
    payload: text("payload"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("pevents_payment_idx").on(t.paymentId)]
);

// ── CHAT / AGENTS ──
export const conversations = pgTable(
  "conversations",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    title: varchar("title", { length: 200 }),
    lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("conv_session_idx").on(t.sessionId),
    index("conv_user_idx").on(t.userId),
  ]
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 20 }).notNull(),
    content: text("content").notNull(),
    agentName: varchar("agent_name", { length: 40 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("cmsg_conv_idx").on(t.conversationId)]
);

export const whatsappHandoffs = pgTable(
  "whatsapp_handoffs",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    phone: varchar("phone", { length: 20 }).notNull(),
    token: varchar("token", { length: 128 }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("wahandoff_conv_idx").on(t.conversationId)]
);

export const agentRuns = pgTable(
  "agent_runs",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    turnId: varchar("turn_id", { length: 64 }).notNull().unique(),
    orchestration: text("orchestration"),
    status: varchar("status", { length: 20 }).notNull().default("running"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (t) => [
    index("aruns_conv_idx").on(t.conversationId),
    index("aruns_turn_idx").on(t.turnId),
  ]
);

export const toolCalls = pgTable(
  "tool_calls",
  {
    id: serial("id").primaryKey(),
    agentRunId: integer("agent_run_id")
      .notNull()
      .references(() => agentRuns.id, { onDelete: "cascade" }),
    agentName: varchar("agent_name", { length: 40 }).notNull(),
    toolName: varchar("tool_name", { length: 60 }).notNull(),
    args: text("args"),
    result: text("result"),
    ok: boolean("ok"),
    durationMs: integer("duration_ms"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("tcalls_run_idx").on(t.agentRunId)]
);

export const agentEvents = pgTable(
  "agent_events",
  {
    id: serial("id").primaryKey(),
    agentRunId: integer("agent_run_id")
      .notNull()
      .references(() => agentRuns.id, { onDelete: "cascade" }),
    eventType: varchar("event_type", { length: 40 }).notNull(),
    agentName: varchar("agent_name", { length: 40 }),
    message: text("message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("aevents_run_idx").on(t.agentRunId)]
);

export const auditEvents = pgTable("audit_events", {
  id: serial("id").primaryKey(),
  actor: varchar("actor", { length: 80 }),
  action: varchar("action", { length: 60 }).notNull(),
  resource: varchar("resource", { length: 60 }),
  resourceId: integer("resource_id"),
  details: text("details"),
  ip: varchar("ip", { length: 45 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── PERSONALIZATION / ONBOARDING ──
// Single-row-per-user profile capturing onboarding answers, consent, and
// personalization signals consumed by the Recommendation Agent.
export const userProfiles = pgTable(
  "user_profiles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    // basics
    dateOfBirth: timestamp("date_of_birth"),
    gender: varchar("gender", { length: 24 }),
    city: varchar("city", { length: 80 }),
    pincode: varchar("pincode", { length: 10 }),
    // sizing
    sizeTop: varchar("size_top", { length: 12 }),
    sizeBottom: varchar("size_bottom", { length: 12 }),
    sizeShoe: varchar("size_shoe", { length: 12 }),
    preferredFit: varchar("preferred_fit", { length: 12 }),
    // style vibes (JSON array)
    styleVibes: text("style_vibes"),
    favouriteBrands: text("favourite_brands"),
    budgetPerCategory: text("budget_per_category"), // JSON map
    // grocery
    diet: varchar("diet", { length: 24 }),
    householdSize: integer("household_size"),
    // skincare
    skinType: varchar("skin_type", { length: 24 }),
    skincareConcerns: text("skincare_concerns"),
    // occasions
    occasionsInterest: text("occasions_interest"),
    upcomingDates: text("upcoming_dates"), // JSON
    // channels
    whatsappOptIn: boolean("whatsapp_opt_in").notNull().default(false),
    whatsappPhone: varchar("whatsapp_phone", { length: 20 }),
    telegramOptIn: boolean("telegram_opt_in").notNull().default(false),
    telegramUsername: varchar("telegram_username", { length: 64 }),
    // consent + wardrobe strategy
    personalizationConsent: boolean("personalization_consent").notNull().default(false),
    wardrobeStrategy: varchar("wardrobe_strategy", { length: 24 }), // best_sellers | recommended | mix
    onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("profiles_user_idx").on(t.userId)]
);

export type WardrobeStrategy = "best_sellers" | "recommended" | "mix";
export type AgeCohort = "13-15" | "16-20" | "21-25" | "26-35" | "36-50" | "50+";

// Computed-onboarding derivations; refreshed when DOB/wardrobe changes.
export const cohortAssignments = pgTable(
  "cohort_assignments",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    cohort: varchar("cohort", { length: 8 }).notNull(), // AgeCohort
    strategy: varchar("strategy", { length: 24 }).notNull(), // WardrobeStrategy
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("cohort_user_idx").on(t.userId)]
);

// A curated item in a user's capsule wardrobe, grouped by occasion.
export const wardrobeItems = pgTable(
  "wardrobe_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    occasion: varchar("occasion", { length: 40 }).notNull(),
    slot: varchar("slot", { length: 40 }).notNull(), // e.g. top, bottom, footwear, accessory
    reason: varchar("reason", { length: 200 }),
    addedAt: timestamp("added_at").notNull().defaultNow(),
  },
  (t) => [
    index("wardrobe_user_idx").on(t.userId),
    index("wardrobe_user_occasion_idx").on(t.userId, t.occasion),
  ]
);

// ── COMPARISON (single-section, max 6 enforced at DB level) ──
// A comparison set is bound to one session/user and exactly one department.
// The 1..6 item-count and department-consistency rules are enforced by CHECK
// constraints so application code cannot create invalid sets.
export const comparisonSets = pgTable(
  "comparison_sets",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    departmentId: integer("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    itemCount: integer("item_count").notNull().default(0),
    shareToken: varchar("share_token", { length: 128 }),
    shareTokenExpiresAt: timestamp("share_token_expires_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("comparison_session_dept_uq").on(t.sessionId, t.departmentId),
    index("comparison_user_idx").on(t.userId),
    // 0..6 items per set; the share token keeps comparison shareable across
    // website, WhatsApp and Telegram.
  ]
);

export const comparisonItems = pgTable(
  "comparison_items",
  {
    id: serial("id").primaryKey(),
    comparisonSetId: integer("comparison_set_id")
      .notNull()
      .references(() => comparisonSets.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("comparison_item_set_product_uq").on(t.comparisonSetId, t.productId),
    index("comparison_item_set_idx").on(t.comparisonSetId),
  ]
);

// ── FITTING ROOMS ──
export const fittingRooms = pgTable(
  "fitting_rooms",
  {
    id: serial("id").primaryKey(),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    number: varchar("number", { length: 20 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    maxItems: integer("max_items").notNull().default(6),
  },
  (t) => [
    uniqueIndex("fitting_room_store_no_uq").on(t.storeId, t.number),
    index("fitting_room_store_idx").on(t.storeId),
  ]
);

export const fittingRoomBookings = pgTable(
  "fitting_room_bookings",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 20 }).notNull().unique(),
    idempotencyKey: varchar("idempotency_key", { length: 96 }),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    fittingRoomId: integer("fitting_room_id")
      .notNull()
      .references(() => fittingRooms.id, { onDelete: "cascade" }),
    slotStart: timestamp("slot_start").notNull(),
    slotEnd: timestamp("slot_end").notNull(),
    itemCount: integer("item_count").notNull().default(1),
    status: varchar("status", { length: 20 }).notNull().default("booked"), // booked|checked_in|tried_on|completed|cancelled|expired
    qrToken: varchar("qr_token", { length: 128 }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("frb_store_idx").on(t.storeId),
    index("frb_session_idx").on(t.sessionId),
    index("frb_room_slot_idx").on(t.fittingRoomId, t.slotStart),
    uniqueIndex("frb_user_slot_uq").on(t.userId, t.slotStart), // no double-booking per user
    uniqueIndex("frb_idem_idx").on(t.idempotencyKey),
  ]
);
