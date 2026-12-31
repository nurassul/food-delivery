// Q7 (operation 6). Show Alisher Saparov's latest 10 non-cancelled, non-pending
// orders without low ratings (< 3), and join the live restaurant status via $lookup.
printjson(
  db.orders.aggregate([
    {
      $match: {
        "customer._id": ObjectId("6769a1b2c3d4e5f6a7b80101"),
        $nor: [{ status: "cancelled" }, { status: "pending" }],
        rating: { $not: { $lt: 3 } }
      }
    },
    { $sort: { createdAt: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "restaurants",
        localField: "restaurant._id",
        foreignField: "_id",
        as: "liveRestaurant"
      }
    },
    { $unwind: "$liveRestaurant" },
    {
      $project: {
        status: 1,
        totalPrice: 1,
        rating: 1,
        createdAt: 1,
        restaurantName: "$restaurant.name",
        restaurantIsOpen: "$liveRestaurant.isOpen",
        itemCount: { $size: "$items" }
      }
    }
  ]).toArray()
);
