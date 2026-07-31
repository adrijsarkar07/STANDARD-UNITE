/**
 * Department taxonomy for Unite Mart.
 * Each department has categories and subcategories used for SEO PLPs,
 * faceted filtering and the Recommendation Agent.
 */
export const DEPARTMENTS = [
  {
    slug: "grocery",
    name: "Grocery",
    icon: "🛒",
    description:
      "Daily staples, snacks, beverages, and household essentials — in stock at stores across your city.",
    categories: [
      {
        slug: "staples",
        name: "Rice, Flour & Staples",
        subcategories: [
          { slug: "basmati-rice", name: "Basmati Rice" },
          { slug: "atta-flour", name: "Atta & Other Flours" },
          { slug: "dals-pulses", name: "Dals & Pulses" },
          { slug: "edible-oils", name: "Edible Ghee & Oils" },
          { slug: "spices-masala", name: "Indian Spices & Masalas" }
        ]
      },
      {
        slug: "dairy",
        name: "Dairy & Eggs",
        subcategories: [
          { slug: "milk-curd", name: "Milk & Curd" },
          { slug: "paneer-cheese", name: "Paneer & Cheese" },
          { slug: "butter-ghee", name: "Butter & Pure Ghee" },
          { slug: "fresh-eggs", name: "Fresh Farm Eggs" }
        ]
      },
      {
        slug: "snacks",
        name: "Snacks & Beverages",
        subcategories: [
          { slug: "namkeen-chips", name: "Indian Namkeens & Chips" },
          { slug: "biscuits-cookies", name: "Chai Biscuits & Cookies" },
          { slug: "tea-coffee", name: "Assam Tea & Filter Coffee" },
          { slug: "cold-drinks", name: "Soft Drinks & Juices" }
        ]
      },
      {
        slug: "personal-care",
        name: "Personal Care & Skin",
        subcategories: [
          { slug: "soaps-showers", name: "Bath Soaps & Body Wash" },
          { slug: "hair-care", name: "Shampoo & Ayurvedic Hair Oils" },
          { slug: "oral-care", name: "Toothpaste & Mouthwash" },
          { slug: "creams-lotions", name: "Body Lotions & Cold Creams" }
        ]
      },
      {
        slug: "household",
        name: "Household Essentials",
        subcategories: [
          { slug: "detergents", name: "Laundry Detergents & Bars" },
          { slug: "cleaners", name: "Floor & Toilet Cleaners" },
          { slug: "dishwashing", name: "Dishwash Bars & Liquids" },
          { slug: "repellents", name: "Mosquito Nets & Repellents" }
        ]
      }
    ]
  },
  {
    slug: "clothes",
    name: "Clothes",
    icon: "👕",
    description: "Everyday wear, ethnic, and occasion-ready clothing with styles sized for you.",
    categories: [
      {
        slug: "ethnic",
        name: "Ethnic Wear",
        subcategories: [
          { slug: "kurtas-kurtis", name: "Kurtas & Kurti Sets" },
          { slug: "sarees", name: "Designer Sarees" },
          { slug: "sherwanis", name: "Sherwanis & Bandhgalas" },
          { slug: "lehengas", name: "Festive Lehengas" }
        ]
      },
      {
        slug: "casual",
        name: "Casual Wear",
        subcategories: [
          { slug: "printed-tshirts", name: "Printed & Graphic Tees" },
          { slug: "polo-shirts", name: "Classic Polo Shirts" },
          { slug: "casual-shirts", name: "Linen & Cotton Shirts" },
          { slug: "hoodies-sweats", name: "Hoodies & Sweatshirts" }
        ]
      },
      {
        slug: "western",
        name: "Western Tops & Tees",
        subcategories: [
          { slug: "tops-tunics", name: "Casual Tops & Tunics" },
          { slug: "party-dresses", name: "Evening & Party Dresses" },
          { slug: "shrugs-jackets", name: "Shrugs & Light Jackets" }
        ]
      },
      {
        slug: "bottomswear",
        name: "Jeans & Trousers",
        subcategories: [
          { slug: "denim-jeans", name: "Slim & Relaxed Fit Jeans" },
          { slug: "cotton-chinos", name: "Cotton Stretch Chinos" },
          { slug: "formal-trousers", name: "Formal Pleated Trousers" },
          { slug: "shorts-joggers", name: "Comfort Shorts & Joggers" }
        ]
      },
      {
        slug: "innerwear",
        name: "Innerwear & Loungewear",
        subcategories: [
          { slug: "briefs-boxers", name: "Briefs & Cotton Boxers" },
          { slug: "sleepwear", name: "Pyjama Sets & Loungewear" },
          { slug: "thermalwear", name: "Winter Thermal wear" }
        ]
      }
    ]
  },
  {
    slug: "sports-accessories",
    name: "Sports Accessories",
    icon: "⚽",
    description: "Gear for cricket, football, gym, yoga, and the great outdoors.",
    categories: [
      {
        slug: "cricket",
        name: "Cricket Gear",
        subcategories: [
          { slug: "english-willow", name: "English Willow Bats" },
          { slug: "kashmir-willow", name: "Kashmir Willow Bats" },
          { slug: "cricket-leather-balls", name: "Leather & Tennis Balls" },
          { slug: "pads-gloves", name: "Leg Guards & Batting Gloves" },
          { slug: "cricket-kits", name: "Complete Cricket Kits" }
        ]
      },
      {
        slug: "football",
        name: "Football & Team Sports",
        subcategories: [
          { slug: "footballs", name: "Training & Match Footballs" },
          { slug: "shin-guards", name: "Shin Guards & Socks" },
          { slug: "goalie-gloves", name: "Goalkeeper Gloves" },
          { slug: "basketball-gear", name: "Basketballs & Nets" }
        ]
      },
      {
        slug: "fitness",
        name: "Fitness & Gym",
        subcategories: [
          { slug: "hex-dumbbells", name: "Rubber Hex Dumbbells" },
          { slug: "kettlebells", name: "Cast Iron Kettlebells" },
          { slug: "resistance-bands", name: "Elastic Resistance Bands" },
          { slug: "gym-gloves-belts", name: "Weightlifting Belts & Gloves" }
        ]
      },
      {
        slug: "yoga",
        name: "Yoga & Home Workout",
        subcategories: [
          { slug: "yoga-mats", name: "Anti-Slip Yoga Mats" },
          { slug: "yoga-blocks", name: "Foam Yoga Blocks & Straps" },
          { slug: "exercise-balls", name: "Gym & Stability Balls" }
        ]
      },
      {
        slug: "outdoor",
        name: "Outdoor & Trekking",
        subcategories: [
          { slug: "backpacks", name: "Rucksacks & Trekking Bags" },
          { slug: "tents-sleeping-bags", name: "Camping Tents & Sleeping Bags" },
          { slug: "trekking-poles", name: "Aluminium Trekking Poles" }
        ]
      }
    ]
  },
  {
    slug: "shoes",
    name: "Shoes",
    icon: "👟",
    description: "Sneakers, formals, sportswear and slides — fit-tested for Indian feet.",
    categories: [
      {
        slug: "sneakers",
        name: "Sneakers",
        subcategories: [
          { slug: "canvas-shoes", name: "Classic Canvas Sneakers" },
          { slug: "retro-leather", name: "Retro Leather Sneakers" },
          { slug: "chunky-sneakers", name: "Chunky & Platform Shoes" }
        ]
      },
      {
        slug: "sports-shoes",
        name: "Running & Sports Shoes",
        subcategories: [
          { slug: "road-running", name: "Road Running Shoes" },
          { slug: "trail-running", name: "Trail & Hiking Shoes" },
          { slug: "training-shoes", name: "Gym & CrossFit Training Shoes" }
        ]
      },
      {
        slug: "formals",
        name: "Formal & Work Shoes",
        subcategories: [
          { slug: "oxfords-derbys", name: "Oxfords & Derby Shoes" },
          { slug: "loafers-slipons", name: "Leather Loafers & Slip-ons" },
          { slug: "formal-boots", name: "Chelsea & Chukka Boots" }
        ]
      },
      {
        slug: "sandals",
        name: "Sandals, Slides & Slippers",
        subcategories: [
          { slug: "leather-sandals", name: "Strappy Leather Sandals" },
          { slug: "sporty-slides", name: "Cushioned Slides & Crocs" },
          { slug: "daily-flipflops", name: "Lightweight Daily Flip-flops" }
        ]
      },
      {
        slug: "workwear",
        name: "Boots & Workwear",
        subcategories: [
          { slug: "rugged-boots", name: "Rugged Outdoor Boots" },
          { slug: "safety-shoes", name: "Steel-Toe Safety Shoes" }
        ]
      }
    ]
  },
  {
    slug: "fashion",
    name: "Fashion",
    icon: "✨",
    description: "Trend accessories, watches, bags, and skincare to complete the look.",
    categories: [
      {
        slug: "accessories",
        name: "Accessories",
        subcategories: [
          { slug: "leather-belts", name: "Genuine Leather Belts" },
          { slug: "wallets-cardholders", name: "Bi-fold Wallets & Cardholders" },
          { slug: "perfumes-colognes", name: "Luxury Perfumes & Deodorants" }
        ]
      },
      {
        slug: "watches",
        name: "Watches",
        subcategories: [
          { slug: "analog-chronograph", name: "Analog Chronograph Watches" },
          { slug: "smartwatches", name: "Smart Fitness Watches" },
          { slug: "unisex-digital", name: "Minimalist Digital Watches" }
        ]
      },
      {
        slug: "bags",
        name: "Bags & Wallets",
        subcategories: [
          { slug: "office-laptops", name: "Laptop Bags & Briefcases" },
          { slug: "womens-handbags", name: "Sling Bags & Tote Handbags" },
          { slug: "travel-duffels", name: "Canvas Travel Duffel Bags" }
        ]
      },
      {
        slug: "skincare",
        name: "Skincare & Grooming",
        subcategories: [
          { slug: "face-washes", name: "Organic Face Wash & Cleansers" },
          { slug: "serums-creams", name: "Vitamin C Serums & Night Creams" },
          { slug: "hair-clay-wax", name: "Styling Hair Clays & Pomades" },
          { slug: "shaving-kits", name: "Beard Oils & Shaving Kits" }
        ]
      },
      {
        slug: "jewellery",
        name: "Jewellery & Sunglasses",
        subcategories: [
          { slug: "polarized-shades", name: "Polarized Aviators & Clubmasters" },
          { slug: "pendant-necklaces", name: "Silver Pendants & Chain Sets" },
          { slug: "bracelets-bands", name: "Leather & Metal Bracelets" }
        ]
      }
    ]
  }
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export function getDepartment(slug: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.slug === slug) as Department | undefined;
}

/** Brand-name seeded companies -- Indian retail context used by seed script. */
export const INDIAN_BRANDS = [
  "Zudio",
  "Reliance Trends",
  "Decathlon",
  "Nike",
  "Puma",
  "Campus",
  "Bata",
  "Aero",
  "Woodland",
  "Sparx",
  "Nykaa",
  "Mamaearth",
  "Amul",
  "Tata Swach",
  "Britannia",
] as const;

export type IndianBrand = (typeof INDIAN_BRANDS)[number];
