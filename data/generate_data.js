// data/generate_data.js
// Generates synthetic Extended JSON files for restaurants, customers, couriers, and orders.
// Run: node data/generate_data.js

const fs = require("fs");

// Simple seeded random generator so the dataset is reproducible
let seed = 2521;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
function randInt(min, max) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(rand() * arr.length)];
}
// Skewed picker: first items are much more popular than later items
function pickPopular(arr) {
  const idx = Math.floor(Math.pow(rand(), 2.2) * arr.length);
  return arr[idx];
}
function oid(num) {
  return { $oid: "6769a1b2c3d4e5f6a7b8" + num.toString(16).padStart(4, "0") };
}
function dec(n) {
  return { $numberDecimal: n.toFixed(2) };
}
function dt(ms) {
  return { $date: new Date(ms).toISOString() };
}

const streets = [
  "Mangilik El Ave", "Kabanbay Batyr Ave", "Turan Ave", "Dostyk St",
  "Syganak St", "Kunayev St", "Saraishyk St", "Uly Dala Ave",
  "Respublika Ave", "Abay Ave", "Kenesary St", "Saryarka Ave"
];

const firstNames = [
  "Alisher", "Madina", "Timur", "Aigerim", "Daniyar", "Aruzhan", "Nurlan", "Dinara",
  "Baurzhan", "Kamila", "Yerlan", "Malika", "Olzhas", "Dana", "Ruslan", "Zarina",
  "Azamat", "Asel", "Sanzhar", "Amina", "Dias", "Tomyris", "Bekzat", "Sabina"
];

const lastNames = [
  "Saparov", "Tolegen", "Kassymov", "Nurpeisov", "Akhmetov", "Suleimenov",
  "Bekturov", "Omarov", "Iskakov", "Rakhimov", "Sadykov", "Serikbayev",
  "Alimov", "Dauletov", "Yessenov", "Kaliyev", "Muratov", "Ospanov"
];

const restList = [
  ["Qazaq Gourmet Kitchen", ["Kazakh", "Grill"], 600],
  ["Steppe Fire Tandoor", ["Kazakh", "Uzbek", "Grill"], 550],
  ["Astana Plov House", ["Uzbek", "Kazakh"], 500],
  ["Saryarka Burgers", ["Burgers", "Fast Food"], 650],
  ["Mangilik Pizza Lab", ["Pizza", "Italian"], 700],
  ["Nomad Ramen Bar", ["Japanese", "Asian"], 750],
  ["Turan Sushi Express", ["Japanese", "Sushi"], 600],
  ["Tbilisi Khinkali Yard", ["Georgian", "Grill"], 800],
  ["Silk Road Lagman", ["Uyghur", "Asian"], 500],
  ["Left Bank Bistro", ["European", "Breakfast"], 850],
  ["Khan Shatyr Wok", ["Chinese", "Asian"], 550],
  ["Esil Coffee & Bakery", ["Bakery", "Desserts"], 450],
  ["Baiterek Doner Club", ["Turkish", "Fast Food"], 400],
  ["Alatau Shashlik Grill", ["Grill", "Kazakh"], 650],
  ["Napoli Stone Oven", ["Pizza", "Italian"], 750],
  ["Seoul Street Kitchen", ["Korean", "Asian"], 700],
  ["Samarkand Chaihana", ["Uzbek", "Soups"], 500],
  ["Green Bowl Healthy", ["Healthy", "Salads"], 650],
  ["Besh & Baursak Express", ["Kazakh", "Home Food"], 500],
  ["Uly Dala Steakhouse", ["Grill", "European"], 1100],
  ["Peking Dumpling Room", ["Chinese", "Asian"], 600],
  ["Bosphorus Kebab House", ["Turkish", "Grill"], 550],
  ["Milano Pasta Bar", ["Italian", "Pasta"], 800],
  ["Tokyo Maki Studio", ["Japanese", "Sushi"], 700],
  ["Astana Shawarma Hub", ["Fast Food", "Turkish"], 400],
  ["Sulu Sweets", ["Desserts", "Bakery"], 550],
  ["Kabanbay Craft Burgers", ["Burgers", "Fast Food"], 650],
  ["Caucasus Mangal", ["Georgian", "Grill"], 750],
  ["Qymyz & Qazy Corner", ["Kazakh"], 600],
  ["Tashkent Samsa Oven", ["Uzbek", "Bakery"], 450],
  ["Bombay Spice Kitchen", ["Indian", "Asian"], 900],
  ["Oaxaca Taco Bar", ["Mexican", "Fast Food"], 700],
  ["Dostyk Breakfast Club", ["Breakfast", "European"], 600],
  ["Koreana BBQ Box", ["Korean", "Grill"], 750],
  ["Syganak Poke & Bowls", ["Healthy", "Japanese"], 650],
  ["Abay Pelmeni House", ["Home Food", "Soups"], 450],
  ["Roma Trattoria", ["Italian", "Pizza"], 850],
  ["Saryarka Fried Chicken", ["Fast Food", "Burgers"], 500],
  ["Hanoi Pho Kitchen", ["Vietnamese", "Soups"], 700],
  ["Respublika Pastry House", ["Bakery", "Desserts"], 500]
];

const sampleDishes = [
  ["Beshbarmak Classic", "Main", 4200],
  ["Baursak Portion (8 pcs)", "Sides", 950],
  ["Tashkent Tea Pot", "Drinks", 1100],
  ["Kuyrdak Lamb", "Main", 3600],
  ["Manty Beef (5 pcs)", "Main", 2600],
  ["Sorpa Lamb Broth", "Soups", 1600],
  ["Lamb Shashlik Skewer", "Main", 2400],
  ["Beef Lula Kebab", "Main", 2200],
  ["Plov Tashkent Style", "Main", 2800],
  ["Lagman Hand-Pulled", "Main", 2700],
  ["Margherita Pizza 30cm", "Main", 3200],
  ["Pepperoni Pizza 30cm", "Main", 3800],
  ["Double Cheeseburger", "Main", 2750],
  ["Chicken Shawarma", "Main", 1650],
  ["Philadelphia Roll (8 pcs)", "Main", 3400],
  ["Beef Ramen Bowl", "Soups", 3200],
  ["Greek Salad", "Salads", 1950],
  ["Caesar Salad", "Salads", 2300],
  ["French Fries", "Sides", 950],
  ["Cheesecake Slice", "Desserts", 1850],
  ["Chak-Chak Honey", "Desserts", 1150],
  ["Ayran 500 ml", "Drinks", 750],
  ["Cola Zero 500 ml", "Drinks", 650],
  ["Berry Compote 500 ml", "Drinks", 850]
];

// 1. Restaurants (40 docs, 15-18 embedded menuItems each)
const restaurants = [];
let itemSeq = 0x1001;

for (let i = 0; i < restList.length; i++) {
  const [name, cuisine, fee] = restList[i];
  const menuItems = [];
  const count = i === 0 ? 18 : randInt(15, 18);

  for (let j = 0; j < count; j++) {
    const [dishName, category, basePrice] = sampleDishes[j];
    const price = i === 0 ? basePrice : basePrice + randInt(-2, 3) * 100;
    menuItems.push({
      itemId: oid(itemSeq++),
      name: dishName,
      category,
      price: dec(Math.max(400, price)),
      isAvailable: i === 0 ? true : rand() > 0.1
    });
  }

  restaurants.push({
    _id: oid(i + 1),
    schemaVersion: 1,
    name,
    cuisine,
    city: "Astana",
    address: i === 0 ? "Kabanbay Batyr Ave 42, Astana" : `${streets[i % streets.length]} ${randInt(5, 110)}, Astana`,
    phone: i === 0 ? "+77015551234" : `+7701${String(5550000 + i * 111)}`,
    isOpen: i < 6 ? true : rand() > 0.15,
    deliveryFee: dec(fee),
    ratingSum: 0,
    ratingCount: 0,
    ratingAvg: 0,
    totalOrders: 0,
    menuItems,
    createdAt: dt(Date.parse("2026-01-15T09:00:00Z") + i * 86400000)
  });
}

// 2. Customers (250 docs, 1-3 embedded addresses each)
const customers = [];
for (let i = 0; i < 250; i++) {
  if (i === 0) {
    customers.push({
      _id: oid(0x0101),
      schemaVersion: 1,
      fullName: "Alisher Saparov",
      email: "a.saparov@example.kz",
      phone: "+77072223344",
      addresses: [
        { label: "Home", street: "Mangilik El Ave 55/11", apartment: "Apt 48", city: "Astana", isDefault: true },
        { label: "University", street: "Mangilik El Ave C1", apartment: "Block C1 Entrance", city: "Astana", isDefault: false }
      ],
      createdAt: dt(Date.parse("2026-02-10T12:30:00Z"))
    });
    continue;
  }

  const fn = firstNames[i % firstNames.length];
  const ln = lastNames[Math.floor(i / 5) % lastNames.length];
  const addrCount = randInt(1, 3);
  const labels = ["Home", "Work", "University"];
  const addresses = [];
  for (let a = 0; a < addrCount; a++) {
    addresses.push({
      label: labels[a],
      street: `${pick(streets)} ${randInt(1, 120)}`,
      apartment: `Apt ${randInt(1, 200)}`,
      city: "Astana",
      isDefault: a === 0
    });
  }

  customers.push({
    _id: oid(0x0101 + i),
    schemaVersion: 1,
    fullName: `${fn} ${ln}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.kz`,
    phone: `+7707${String(2000000 + i * 123)}`,
    addresses,
    createdAt: dt(Date.parse("2026-01-10T09:00:00Z") + randInt(0, 160) * 86400000)
  });
}

// 3. Couriers (60 docs)
const couriers = [];
const vehicles = ["walk", "bike", "scooter", "car"];
const courierStatuses = ["available", "available", "busy", "offline"];

for (let i = 0; i < 60; i++) {
  if (i === 0) {
    couriers.push({
      _id: oid(0x0201),
      schemaVersion: 1,
      fullName: "Arman Tolegen",
      phone: "+77028889900",
      vehicleType: "bike",
      status: "busy",
      ratingSum: 0,
      ratingCount: 0,
      ratingAvg: 0,
      completedDeliveries: 0,
      createdAt: dt(Date.parse("2026-01-20T08:15:00Z"))
    });
    continue;
  }

  const fn = firstNames[(i + 3) % firstNames.length];
  const ln = lastNames[(i + 5) % lastNames.length];
  couriers.push({
    _id: oid(0x0201 + i),
    schemaVersion: 1,
    fullName: `${fn} ${ln}`,
    phone: `+7702${String(8000000 + i * 321)}`,
    vehicleType: pick(vehicles),
    status: pick(courierStatuses),
    ratingSum: 0,
    ratingCount: 0,
    ratingAvg: 0,
    completedDeliveries: 0,
    createdAt: dt(Date.parse("2026-01-12T08:00:00Z") + randInt(0, 100) * 86400000)
  });
}

// 4. Orders (600 docs across Jul-Dec 2026)
const orders = [];
const startMs = Date.parse("2026-07-01T08:00:00Z");
const endMs = Date.parse("2026-12-25T20:00:00Z");

for (let i = 0; i < 600; i++) {
  // Pin order #0 (A3 sample), order #1 (preparing for Q6), order #42 (delivered unrated for Q8)
  const cust = i <= 15 || i === 42 ? customers[0] : pickPopular(customers);
  const rest = i <= 6 ? restaurants[0] : i === 42 ? restaurants[5] : pickPopular(restaurants);

  let status;
  if (i === 0) status = "on_the_way";
  else if (i >= 1 && i <= 4) status = "preparing";
  else if (i >= 5 && i <= 8) status = "on_the_way";
  else if (i >= 9 && i <= 12) status = "pending";
  else if (i >= 13 && i <= 18) status = "cancelled";
  else if (i === 42) status = "delivered";
  else {
    const r = rand();
    if (r < 0.74) status = "delivered";
    else if (r < 0.82) status = "on_the_way";
    else if (r < 0.88) status = "preparing";
    else if (r < 0.93) status = "pending";
    else status = "cancelled";
  }

  let courierObj = null;
  if (status === "preparing" || status === "on_the_way" || status === "delivered") {
    courierObj = i <= 3 ? couriers[0] : pickPopular(couriers);
  }
  const courierRef = courierObj
    ? { _id: courierObj._id, fullName: courierObj.fullName, phone: courierObj.phone }
    : null;

  // Pick 1-4 dishes from the chosen restaurant
  const items = [];
  let subtotal = 0;
  const itemCount = i === 0 ? 2 : randInt(1, 4);
  for (let k = 0; k < itemCount; k++) {
    const m = i === 0 ? rest.menuItems[k] : rest.menuItems[(k + randInt(0, 10)) % rest.menuItems.length];
    const qty = i === 0 ? (k === 0 ? 1 : 2) : randInt(1, 2);
    const priceNum = Number(m.price.$numberDecimal);
    subtotal += priceNum * qty;
    items.push({ itemId: m.itemId, name: m.name, unitPrice: m.price, quantity: qty });
  }

  const feeNum = Number(rest.deliveryFee.$numberDecimal);
  const addr = cust.addresses[0];
  const isActive = status === "pending" || status === "preparing" || status === "on_the_way";
  const createdMs = i === 0
    ? Date.parse("2026-12-23T13:10:00Z")
    : isActive
      ? Date.parse("2026-12-24T12:00:00Z") + randInt(0, 36) * 3600000
      : startMs + Math.floor(rand() * (endMs - startMs));

  let rating = null;
  if (status === "delivered" && i !== 42 && rand() < 0.78) {
    rating = rand() < 0.55 ? 5 : rand() < 0.85 ? 4 : rand() < 0.95 ? 3 : 2;
  }

  orders.push({
    _id: oid(0x0301 + i),
    schemaVersion: 1,
    customer: { _id: cust._id, fullName: cust.fullName, phone: cust.phone },
    restaurant: { _id: rest._id, name: rest.name, address: rest.address },
    courier: courierRef,
    deliveryAddress: { street: addr.street, apartment: addr.apartment, city: addr.city },
    items,
    deliveryFee: rest.deliveryFee,
    totalPrice: dec(subtotal + feeNum),
    status,
    rating,
    createdAt: dt(createdMs),
    updatedAt: dt(createdMs + randInt(10, 45) * 60000)
  });

  // Update Computed Pattern counters
  rest.totalOrders += 1;
  if (rating !== null) {
    rest.ratingSum += rating;
    rest.ratingCount += 1;
  }
  if (courierObj && status === "delivered") {
    courierObj.completedDeliveries += 1;
    if (rating !== null) {
      courierObj.ratingSum += rating;
      courierObj.ratingCount += 1;
    }
  }
}

for (const r of restaurants) {
  r.ratingAvg = r.ratingCount > 0 ? Number((r.ratingSum / r.ratingCount).toFixed(2)) : 0;
}
for (const c of couriers) {
  c.ratingAvg = c.ratingCount > 0 ? Number((c.ratingSum / c.ratingCount).toFixed(2)) : 0;
}

fs.writeFileSync("data/restaurants.json", JSON.stringify(restaurants, null, 2));
fs.writeFileSync("data/couriers.json", JSON.stringify(couriers, null, 2));
fs.writeFileSync("data/customers.json", JSON.stringify(customers, null, 2));
fs.writeFileSync("data/orders.json", JSON.stringify(orders, null, 2));

console.log("Generated:", {
  restaurants: restaurants.length,
  couriers: couriers.length,
  customers: customers.length,
  orders: orders.length
});
