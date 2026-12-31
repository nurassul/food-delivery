// Q5 (operation 4). Which active Astana orders over 2,000 KZT currently involve
// customer Alisher Saparov or courier Arman Tolegen? Newest updates first, at most 10.
printjson(
  db.orders.find(
    {
      $or: [
        { "customer._id": ObjectId("6769a1b2c3d4e5f6a7b80101") },
        { "courier._id": ObjectId("6769a1b2c3d4e5f6a7b80201") }
      ],
      "deliveryAddress.city": "Astana",
      status: { $in: ["pending", "preparing", "on_the_way"] },
      totalPrice: { $gt: NumberDecimal("2000.00") }
    },
    {
      status: 1, "restaurant.name": 1, "courier.fullName": 1,
      "deliveryAddress.street": 1, totalPrice: 1, updatedAt: 1
    }
  ).sort({ updatedAt: -1 }).limit(10).toArray()
);
