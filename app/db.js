// app/db.js
require("dotenv").config();
const { MongoClient } = require("mongodb");

function getClient() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env first.");
  }
  return new MongoClient(process.env.MONGODB_URI);
}

const DB_NAME = process.env.DB_NAME || "food_delivery_astana";

module.exports = { getClient, DB_NAME };
