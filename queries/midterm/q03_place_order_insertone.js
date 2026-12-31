// Q3 (operation 3). Place a new order for Alisher Saparov with majority write concern
// and increment Qazaq Gourmet Kitchen's totalOrders counter.
const res = db.orders.insertOne(
  {
    schemaVersion: 1,
    customer: {
      _id: ObjectId("6769a1b2c3d4e5f6a7b80101"),
      fullName: "Alisher Saparov",
      phone: "+77072223344"
    },
    restaurant: {
      _id: ObjectId("6769a1b2c3d4e5f6a7b80001"),
      name: "Qazaq Gourmet Kitchen",
      address: "Kabanbay Batyr Ave 42, Astana"
    },
    courier: null,
    deliveryAddress: {
      street: "Mangilik El Ave 55/11",
      apartment: "Apt 48",
      city: "Astana"
    },
    items: [
      {
        itemId: ObjectId("6769a1b2c3d4e5f6a7b81001"),
        name: "Beshbarmak Classic",
        unitPrice: NumberDecimal("4200.00"),
        quantity: 1
      },
      {
        itemId: ObjectId("6769a1b2c3d4e5f6a7b81003"),
        name: "Tashkent Tea Pot",
        unitPrice: NumberDecimal("1100.00"),
        quantity: 1
      }
    ],
    deliveryFee: NumberDecimal("600.00"),
    totalPrice: NumberDecimal("5900.00"),
    status: "pending",
    rating: null,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  { writeConcern: { w: "majority" } }
);

const upd = db.restaurants.updateOne(
  { _id: ObjectId("6769a1b2c3d4e5f6a7b80001") },
  { $inc: { totalOrders: 1 } }
);

printjson({ res, upd });
