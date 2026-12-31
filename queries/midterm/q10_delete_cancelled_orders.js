// Q10 (operation 5). Delete stale cancelled orders created on or before 2026-10-01
// that were never assigned a courier (using deleteOne and deleteMany).
const filter = {
  status: "cancelled",
  courier: null,
  rating: null,
  createdAt: { $lte: new Date("2026-10-01T00:00:00Z") }
};

const firstDelete = db.orders.deleteOne(filter);
const restDelete = db.orders.deleteMany(filter);

printjson({ firstDelete, restDelete });
