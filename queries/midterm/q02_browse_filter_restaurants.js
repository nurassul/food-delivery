// Q2 (operation 2). Which open restaurants in Astana serve Kazakh, Grill, or Uzbek
// food with delivery fee <= 700 KZT and rating above 4.2? Top 10 by rating.
printjson(
  db.restaurants.find(
    {
      $and: [
        { city: "Astana" },
        { isOpen: { $ne: false } },
        { cuisine: { $in: ["Kazakh", "Grill", "Uzbek"] } },
        { deliveryFee: { $lte: NumberDecimal("700.00") } },
        { ratingAvg: { $gt: 4.2 } }
      ]
    },
    { _id: 0, name: 1, cuisine: 1, deliveryFee: 1, ratingAvg: 1, ratingCount: 1 }
  ).sort({ ratingAvg: -1, ratingCount: -1 }).limit(10).toArray()
);
