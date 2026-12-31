// schema/create_collections.js
// Creates all 4 collections with strict $jsonSchema validators.

db.createCollection("restaurants", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: [
      "schemaVersion", "name", "cuisine", "city", "address", "phone",
      "isOpen", "deliveryFee", "ratingSum", "ratingCount", "ratingAvg",
      "totalOrders", "menuItems", "createdAt"
    ],
    properties: {
      schemaVersion: { bsonType: "number", minimum: 1 },
      name: { bsonType: "string", minLength: 1, maxLength: 120 },
      cuisine: {
        bsonType: "array",
        minItems: 1,
        maxItems: 5,
        items: { bsonType: "string", minLength: 1 }
      },
      city: { bsonType: "string", minLength: 1 },
      address: { bsonType: "string", minLength: 1 },
      phone: { bsonType: "string", minLength: 5 },
      isOpen: { bsonType: "bool" },
      deliveryFee: { bsonType: "number", minimum: 0 },
      ratingSum: { bsonType: "number", minimum: 0 },
      ratingCount: { bsonType: "number", minimum: 0 },
      ratingAvg: { bsonType: "number", minimum: 0, maximum: 5 },
      totalOrders: { bsonType: "number", minimum: 0 },
      menuItems: {
        bsonType: "array",
        minItems: 1,
        maxItems: 150,
        items: {
          bsonType: "object",
          required: ["itemId", "name", "category", "price", "isAvailable"],
          properties: {
            itemId: { bsonType: "objectId" },
            name: { bsonType: "string", minLength: 1 },
            category: { bsonType: "string", minLength: 1 },
            price: { bsonType: "number", minimum: 0 },
            isAvailable: { bsonType: "bool" }
          }
        }
      },
      createdAt: { bsonType: "date" }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("customers", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["schemaVersion", "fullName", "email", "phone", "addresses", "createdAt"],
    properties: {
      schemaVersion: { bsonType: "number", minimum: 1 },
      fullName: { bsonType: "string", minLength: 2 },
      email: { bsonType: "string", pattern: "^.+@.+\\..+$" },
      phone: { bsonType: "string", minLength: 5 },
      addresses: {
        bsonType: "array",
        maxItems: 10,
        items: {
          bsonType: "object",
          required: ["label", "street", "apartment", "city", "isDefault"],
          properties: {
            label: { bsonType: "string", minLength: 1 },
            street: { bsonType: "string", minLength: 1 },
            apartment: { bsonType: "string" },
            city: { bsonType: "string", minLength: 1 },
            isDefault: { bsonType: "bool" }
          }
        }
      },
      createdAt: { bsonType: "date" }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("couriers", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: [
      "schemaVersion", "fullName", "phone", "vehicleType", "status",
      "ratingSum", "ratingCount", "ratingAvg", "completedDeliveries", "createdAt"
    ],
    properties: {
      schemaVersion: { bsonType: "number", minimum: 1 },
      fullName: { bsonType: "string", minLength: 2 },
      phone: { bsonType: "string", minLength: 5 },
      vehicleType: { enum: ["walk", "bike", "scooter", "car"] },
      status: { enum: ["offline", "available", "busy"] },
      ratingSum: { bsonType: "number", minimum: 0 },
      ratingCount: { bsonType: "number", minimum: 0 },
      ratingAvg: { bsonType: "number", minimum: 0, maximum: 5 },
      completedDeliveries: { bsonType: "number", minimum: 0 },
      createdAt: { bsonType: "date" }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("orders", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: [
      "schemaVersion", "customer", "restaurant", "deliveryAddress",
      "items", "deliveryFee", "totalPrice", "status", "createdAt", "updatedAt"
    ],
    properties: {
      schemaVersion: { bsonType: "number", minimum: 1 },
      customer: {
        bsonType: "object",
        required: ["_id", "fullName", "phone"],
        properties: {
          _id: { bsonType: "objectId" },
          fullName: { bsonType: "string", minLength: 2 },
          phone: { bsonType: "string", minLength: 5 }
        }
      },
      restaurant: {
        bsonType: "object",
        required: ["_id", "name", "address"],
        properties: {
          _id: { bsonType: "objectId" },
          name: { bsonType: "string", minLength: 1 },
          address: { bsonType: "string", minLength: 1 }
        }
      },
      courier: {
        oneOf: [
          { bsonType: "null" },
          {
            bsonType: "object",
            required: ["_id", "fullName", "phone"],
            properties: {
              _id: { bsonType: "objectId" },
              fullName: { bsonType: "string", minLength: 2 },
              phone: { bsonType: "string", minLength: 5 }
            }
          }
        ]
      },
      deliveryAddress: {
        bsonType: "object",
        required: ["street", "apartment", "city"],
        properties: {
          street: { bsonType: "string", minLength: 1 },
          apartment: { bsonType: "string" },
          city: { bsonType: "string", minLength: 1 }
        }
      },
      items: {
        bsonType: "array",
        minItems: 1,
        maxItems: 15,
        items: {
          bsonType: "object",
          required: ["itemId", "name", "unitPrice", "quantity"],
          properties: {
            itemId: { bsonType: "objectId" },
            name: { bsonType: "string", minLength: 1 },
            unitPrice: { bsonType: "number", minimum: 0 },
            quantity: { bsonType: "number", minimum: 1 }
          }
        }
      },
      deliveryFee: { bsonType: "number", minimum: 0 },
      totalPrice: { bsonType: "number", minimum: 0 },
      status: { enum: ["pending", "preparing", "on_the_way", "delivered", "cancelled"] },
      rating: {
        oneOf: [
          { bsonType: "null" },
          { bsonType: "number", minimum: 1, maximum: 5 }
        ]
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.customers.createIndex({ email: 1 }, { unique: true });
db.customers.createIndex({ phone: 1 }, { unique: true });
db.couriers.createIndex({ phone: 1 }, { unique: true });
