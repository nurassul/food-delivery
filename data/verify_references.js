// data/verify_references.js
// Uses $lookup to check that orders have no orphaned customer, restaurant, or courier references.

const badCustomers = db.orders.aggregate([
  { $lookup: { from: "customers", localField: "customer._id", foreignField: "_id", as: "c" } },
  { $match: { c: { $size: 0 } } },
  { $count: "orphans" }
]).toArray();

const badRestaurants = db.orders.aggregate([
  { $lookup: { from: "restaurants", localField: "restaurant._id", foreignField: "_id", as: "r" } },
  { $match: { r: { $size: 0 } } },
  { $count: "orphans" }
]).toArray();

const badCouriers = db.orders.aggregate([
  { $match: { courier: { $ne: null } } },
  { $lookup: { from: "couriers", localField: "courier._id", foreignField: "_id", as: "k" } },
  { $match: { k: { $size: 0 } } },
  { $count: "orphans" }
]).toArray();

printjson({
  orphanedCustomers: badCustomers[0]?.orphans || 0,
  orphanedRestaurants: badRestaurants[0]?.orphans || 0,
  orphanedCouriers: badCouriers[0]?.orphans || 0
});
