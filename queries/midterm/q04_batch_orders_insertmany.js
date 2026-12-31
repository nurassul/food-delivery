// Q4 (operation 3). Place two group lunch orders at once using insertMany
// and increment totalOrders on both restaurants.
const r1 = db.restaurants.findOne({ _id: ObjectId("6769a1b2c3d4e5f6a7b80002") });
const r2 = db.restaurants.findOne({ _id: ObjectId("6769a1b2c3d4e5f6a7b80003") });
const now = new Date();

const customer = {
  _id: ObjectId("6769a1b2c3d4e5f6a7b80101"),
  fullName: "Alisher Saparov",
  phone: "+77072223344"
};
const address = { street: "Mangilik El Ave C1", apartment: "Block C1 Entrance", city: "Astana" };

const res = db.orders.insertMany([
  {
    schemaVersion: 1,
    customer,
    restaurant: { _id: r1._id, name: r1.name, address: r1.address },
    courier: null,
    deliveryAddress: address,
    items: [{ itemId: r1.menuItems[0].itemId, name: r1.menuItems[0].name, unitPrice: r1.menuItems[0].price, quantity: 1 }],
    deliveryFee: r1.deliveryFee,
    totalPrice: NumberDecimal("4750.00"),
    status: "pending",
    rating: null,
    createdAt: now,
    updatedAt: now
  },
  {
    schemaVersion: 1,
    customer,
    restaurant: { _id: r2._id, name: r2.name, address: r2.address },
    courier: null,
    deliveryAddress: address,
    items: [{ itemId: r2.menuItems[0].itemId, name: r2.menuItems[0].name, unitPrice: r2.menuItems[0].price, quantity: 1 }],
    deliveryFee: r2.deliveryFee,
    totalPrice: NumberDecimal("4700.00"),
    status: "pending",
    rating: null,
    createdAt: now,
    updatedAt: now
  }
]);

const upd = db.restaurants.updateMany(
  { _id: { $in: [r1._id, r2._id] } },
  { $inc: { totalOrders: 1 } }
);

printjson({ res, upd });
