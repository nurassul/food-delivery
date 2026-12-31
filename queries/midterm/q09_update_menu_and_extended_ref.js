// Q9 (operation 8). Update Beshbarmak Classic's price to 4,500 KZT and rename
// Qazaq Gourmet Kitchen in both restaurants and all active orders (Extended Reference sync).
const restId = ObjectId("6769a1b2c3d4e5f6a7b80001");
const itemId = ObjectId("6769a1b2c3d4e5f6a7b81001");
const newName = "Qazaq Gourmet Kitchen - Astana";

const menuUpd = db.restaurants.updateOne(
  { _id: restId, "menuItems.itemId": itemId },
  { $set: { "menuItems.$.price": NumberDecimal("4500.00"), "menuItems.$.isAvailable": true } }
);

const restUpd = db.restaurants.updateOne(
  { _id: restId },
  { $set: { name: newName } }
);

const ordersUpd = db.orders.updateMany(
  { "restaurant._id": restId, status: { $in: ["pending", "preparing", "on_the_way"] } },
  { $set: { "restaurant.name": newName, updatedAt: new Date() } }
);

printjson({ menuUpd, restUpd, ordersUpd });
