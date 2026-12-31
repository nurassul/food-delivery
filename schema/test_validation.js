// schema/test_validation.js
// Invalid order insert: empty items array (minItems: 1) and rating 7 (max 5).

db.orders.insertOne({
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
  items: [],
  deliveryFee: NumberDecimal("600.00"),
  totalPrice: NumberDecimal("600.00"),
  status: "pending",
  rating: 7,
  createdAt: new Date(),
  updatedAt: new Date()
});
