// data/import_insertmany.js
// Loads customers and orders using insertMany().

const fs = require("fs");

const customers = EJSON.parse(fs.readFileSync("data/customers.json", "utf8"));
const orders = EJSON.parse(fs.readFileSync("data/orders.json", "utf8"));

db.customers.insertMany(customers);
db.orders.insertMany(orders);

printjson({
  restaurants: db.restaurants.countDocuments(),
  couriers: db.couriers.countDocuments(),
  customers: db.customers.countDocuments(),
  orders: db.orders.countDocuments()
});
