// Q1 (operation 1). Open Qazaq Gourmet Kitchen's page with its full menu
// when at least one menu item is available.
printjson(
  db.restaurants.findOne(
    {
      _id: ObjectId("6769a1b2c3d4e5f6a7b80001"),
      "menuItems.isAvailable": true
    },
    {
      name: 1, cuisine: 1, address: 1, isOpen: 1,
      deliveryFee: 1, ratingAvg: 1, menuItems: 1
    }
  )
);
