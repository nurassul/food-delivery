// app/index.js
require("dotenv").config();
const { MongoClient, ObjectId, Decimal128 } = require("mongodb");

async function main() {
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    const db = client.db(process.env.DB_NAME || "food_delivery_astana");
    const restaurants = db.collection("restaurants");
    const customers = db.collection("customers");
    const orders = db.collection("orders");

    // Read (operation 2): top 5 open Kazakh/Grill/Uzbek restaurants in Astana
    const top = await restaurants.find(
      {
        city: "Astana",
        isOpen: true,
        cuisine: { $in: ["Kazakh", "Grill", "Uzbek"] },
        deliveryFee: { $lte: Decimal128.fromString("700.00") },
        ratingAvg: { $gt: 4.2 }
      },
      { projection: { _id: 0, name: 1, cuisine: 1, deliveryFee: 1, ratingAvg: 1 } }
    ).sort({ ratingAvg: -1 }).limit(5).toArray();

    console.log("Top restaurants:", top);

    // Write (operation 3): place a new order and increment restaurant totalOrders
    const customer = await customers.findOne({ _id: new ObjectId("6769a1b2c3d4e5f6a7b80101") });
    const restaurant = await restaurants.findOne({ _id: new ObjectId("6769a1b2c3d4e5f6a7b80001") });
    const dish = restaurant.menuItems[0];
    const now = new Date();

    const result = await orders.insertOne(
      {
        schemaVersion: 1,
        customer: { _id: customer._id, fullName: customer.fullName, phone: customer.phone },
        restaurant: { _id: restaurant._id, name: restaurant.name, address: restaurant.address },
        courier: null,
        deliveryAddress: {
          street: customer.addresses[0].street,
          apartment: customer.addresses[0].apartment,
          city: customer.addresses[0].city
        },
        items: [{ itemId: dish.itemId, name: dish.name, unitPrice: dish.price, quantity: 1 }],
        deliveryFee: restaurant.deliveryFee,
        totalPrice: Decimal128.fromString("4800.00"),
        status: "pending",
        rating: null,
        createdAt: now,
        updatedAt: now
      },
      { writeConcern: { w: "majority" } }
    );

    await restaurants.updateOne({ _id: restaurant._id }, { $inc: { totalOrders: 1 } });
    console.log("Inserted order:", result.insertedId);
  } finally {
    await client.close();
  }
}

main();
