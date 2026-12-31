// Q8 (operation 7). Save a 5-star rating on delivered order 6769a1b2c3d4e5f6a7b8032b
// and update the restaurant's ratingSum, ratingCount, and ratingAvg.
const orderId = ObjectId("6769a1b2c3d4e5f6a7b8032b");
const order = db.orders.findOne({ _id: orderId });

const orderUpd = db.orders.updateOne(
  { _id: orderId, status: "delivered", rating: null },
  { $set: { rating: 5, updatedAt: new Date() } }
);

db.restaurants.updateOne(
  { _id: order.restaurant._id },
  { $inc: { ratingSum: 5, ratingCount: 1 } }
);

const rest = db.restaurants.findOne({ _id: order.restaurant._id });
const newAvg = Number((rest.ratingSum / rest.ratingCount).toFixed(2));

const restUpd = db.restaurants.updateOne(
  { _id: rest._id },
  { $set: { ratingAvg: newAvg } }
);

printjson({ orderUpd, restUpd, newRatingAvg: newAvg });
