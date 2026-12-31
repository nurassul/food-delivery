// Q6 (operation 5). Mark order 6769a1b2c3d4e5f6a7b80302 as delivered,
// increment the courier's completedDeliveries, and set the courier back to available.
const orderUpd = db.orders.updateOne(
  { _id: ObjectId("6769a1b2c3d4e5f6a7b80302"), status: { $ne: "delivered" } },
  { $set: { status: "delivered", updatedAt: new Date() } }
);

const courierUpd = db.couriers.updateOne(
  { _id: ObjectId("6769a1b2c3d4e5f6a7b80201") },
  {
    $inc: { completedDeliveries: 1 },
    $set: { status: "available" }
  }
);

printjson({ orderUpd, courierUpd });
