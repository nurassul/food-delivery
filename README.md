# Food Delivery Platform (Astana) — MongoDB Midterm Project

- **Course:** Advanced Databases (NoSQL), 2026–2027
- **Team:** Zhangabergen Nurassyl, Jambulatov Aidos
- **Group:** SE-2521
- **Repository:** https://github.com/nurassul/food-delivery

This repository implements the Assignment 3 data model in MongoDB with `$jsonSchema` validation, a deterministic synthetic dataset (40 restaurants with 657 menu items, 60 couriers, 250 customers with 512 addresses, and 600 orders over 6 months), 10 workload-based CRUD queries, and a Node.js driver script.

---

## Required Tools and Versions

| Tool | Tested Version | Used For |
|---|---|---|
| MongoDB Atlas (M0) or MongoDB Community Server | Atlas 8.x / Local 8.x–9.0 | Database server |
| MongoDB Shell (`mongosh`) | 2.14.4 (2.x) | Running schema, `insertMany`, verification, and CRUD scripts |
| MongoDB Database Tools (`mongoimport`) | 100.20.1 (100.x) | Importing Extended JSON arrays (`restaurants.json`, `couriers.json`) |
| Node.js & npm | Node v26.14.0 (20+) | Data generator (`data/generate_data.js`) and driver script (`app/`) |
| MongoDB Compass *(optional)* | 1.55.0 | Inspecting collections, validators, and indexes visually |

### Installing CLI tools on Windows (if not installed)

```powershell
winget install MongoDB.Shell
winget install MongoDB.DatabaseTools
```

On Windows, the `MongoDB.DatabaseTools` installer does not always add `mongoimport` to `PATH`. If PowerShell says `mongoimport` is not recognized, add its folder to your user `PATH` once and restart the terminal:

```powershell
$tools = "C:\Program Files\MongoDB\Tools\100\bin"
$env:PATH += ";$tools"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$tools", "User")
```

Verify both tools work:

```powershell
mongosh --version
mongoimport --version
node --version
```

---

## Repository Structure

```text
.
├── README.md                 rebuild instructions and query guide
├── .env.example              connection string template (never commit .env)
├── package.json              Node.js dependencies (mongodb, dotenv)
├── docs/a3/                  ERD and CRD from Assignment 3
├── docs/midterm/             report (PDF/DOCX), slides (PPTX), UML diagrams, final CRD
├── data/                     generator script, Extended JSON files, import/check scripts, samples/
├── schema/                   create_collections.js (validators) and test_validation.js
├── queries/midterm/          q01_...js through q10_...js
└── app/                      index.js (Node.js mongodb driver)
```

---

## Step 1. Set Up Connection String

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
   *(Linux/macOS: `cp .env.example .env`)*

2. Open `.env` and set `MONGODB_URI` to your MongoDB Atlas M0 URI (include `/food_delivery_astana` before `?`) or a local MongoDB URI:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/food_delivery_astana?retryWrites=true&w=majority
   DB_NAME=food_delivery_astana
   ```
   If you use MongoDB Atlas, make sure your current IP address is allowed under **Atlas -> Network Access** (or temporarily allow `0.0.0.0/0` during defense).

3. Export `MONGODB_URI` in your terminal session so `mongosh` and `mongoimport` can use it.

   **PowerShell (reads directly from `.env`):**
   ```powershell
   $env:MONGODB_URI = ((Get-Content .env | Where-Object { $_ -match '^MONGODB_URI=' } | Select-Object -First 1) -replace '^MONGODB_URI=', '').Trim()
   ```

   **Bash (Linux/macOS):**
   ```bash
   export $(grep -v '^#' .env | xargs)
   ```

   *(If Atlas M0 gives a temporary handshake timeout on a slow network, append `&connectTimeoutMS=30000&socketTimeoutMS=60000` to `MONGODB_URI`.)*

---

## Step 2. Empty Database vs. Rebuilding an Existing Database

- **If your database is empty:** skip straight to **Step 3**.
- **If `food_delivery_astana` already exists** (for example, you already imported data or already ran the mutating CRUD queries Q03, Q04, Q06, Q08, Q09, Q10 and want a clean reset), drop the database first:

```powershell
mongosh "$env:MONGODB_URI" --eval "db.dropDatabase()"
```

Expected output: `{ ok: 1, dropped: 'food_delivery_astana' }`.

> Do not run `schema/create_collections.js` or import commands a second time without dropping the database first, otherwise `createCollection` will report that collections already exist and imports will fail on duplicate `_id` / unique `email` and `phone` keys.

---

## Step 3. Create Collections and `$jsonSchema` Validators

```powershell
mongosh "$env:MONGODB_URI" --file schema/create_collections.js
```

This creates all 4 collections (`restaurants`, `customers`, `couriers`, `orders`) with `validationLevel: "strict"` and `validationAction: "error"`, enforcing required fields, BSON types, enums, email pattern, `oneOf` nullable fields (`courier`, `rating`), and all array bounds (`cuisine` 1–5, `menuItems` 1–150, `addresses` 0–10, `items` 1–15). It also creates unique indexes on `customers.email`, `customers.phone`, and `couriers.phone`.

### Test that the validator rejects invalid documents

```powershell
mongosh "$env:MONGODB_URI" --file schema/test_validation.js
```

This attempts to insert an order with `items: []` (breaks `minItems: 1`) and `rating: 7` (breaks `oneOf: null | 1..5`). MongoDB must reject it with `MongoServerError: Document failed validation` (error code `121`).

---

## Step 4. Generate and Import Data

The repository already includes the generated Extended JSON files in `data/`. To regenerate them from scratch (deterministic seed, produces identical `_id` values, dates, and distributions):

```powershell
node data/generate_data.js
```

Load the collections using **both** `mongoimport` and `insertMany`:

### 4a. Load `restaurants` (40 docs) and `couriers` (60 docs) with `mongoimport`

```powershell
mongoimport --uri "$env:MONGODB_URI" --db food_delivery_astana --collection restaurants --file data/restaurants.json --jsonArray
mongoimport --uri "$env:MONGODB_URI" --db food_delivery_astana --collection couriers    --file data/couriers.json    --jsonArray
```

Expected output:
- `40 document(s) imported successfully. 0 document(s) failed to import.`
- `60 document(s) imported successfully. 0 document(s) failed to import.`

### 4b. Load `customers` (250 docs) and `orders` (600 docs) with `insertMany()`

```powershell
mongosh "$env:MONGODB_URI" --file data/import_insertmany.js
```

Expected output:
```text
{ restaurants: 40, couriers: 60, customers: 250, orders: 600 }
```

---

## Step 5. Verify Referential Integrity (`$lookup`)

```powershell
mongosh "$env:MONGODB_URI" --file data/verify_references.js
```

Runs three `$lookup` aggregations checking `orders.customer._id`, `orders.restaurant._id`, and non-null `orders.courier._id` against their target collections.

Expected output:
```text
{
  orphanedCustomers: 0,
  orphanedRestaurants: 0,
  orphanedCouriers: 0
}
```

---

## Step 6. Run the 10 Midterm CRUD Queries

All 10 query scripts live in `queries/midterm/`. Each script starts with a comment naming the business question and the Assignment 3 workload operation it implements.

### Running individual queries

**Q01 — Operation 1 (Read):** Open Qazaq Gourmet Kitchen with its embedded `menuItems` (filters embedded field `"menuItems.isAvailable": true`, uses projection).
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q01_open_restaurant_menu.js
```
*Expected:* 1 restaurant document (`Qazaq Gourmet Kitchen`) with 18 embedded dishes.

**Q02 — Operation 2 (Read):** Browse open Astana restaurants serving Kazakh, Grill, or Uzbek cuisine with `deliveryFee <= 700` and `ratingAvg > 4.2` (`$and`, `$in`, `$ne`, `$lte`, `$gt`, projection, `sort`, `limit`).
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q02_browse_filter_restaurants.js
```
*Expected:* 8 matching venues sorted by `ratingAvg` descending (`5`, `4.67`, `4.57`, `4.47`, `4.36`, `4.36`, `4.27`, `4.25`).

**Q03 — Operation 3 (Write — mutates DB):** Place a new order using `insertOne` with `{ writeConcern: { w: "majority" } }` and increment `restaurants.totalOrders` with `$inc`.
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q03_place_order_insertone.js
```
*Expected:* `InsertOneResult { acknowledged: true, insertedId: ... }` and `UpdateResult { matchedCount: 1, modifiedCount: 1 }`.

**Q04 — Operation 3 (Write — mutates DB):** Place two split group lunch orders using `insertMany` and increment `totalOrders` on both restaurants with `updateMany` + `$in` + `$inc`.
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q04_batch_orders_insertmany.js
```
*Expected:* `InsertManyResult` with 2 `insertedIds`, `UpdateResult { matchedCount: 2, modifiedCount: 2 }`.

**Q05 — Operation 4 (Read):** Track active Astana orders (`pending`, `preparing`, `on_the_way`) over 2,000 KZT involving customer Alisher Saparov or courier Arman Tolegen (`$or`, `$in`, `$gt`, embedded filters on `customer._id`, `courier._id`, `deliveryAddress.city`, projection, `sort`, `limit`).
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q05_track_active_orders.js
```
*Expected:* up to 10 active orders sorted by `updatedAt` descending.

**Q06 — Operation 5 (Update — mutates DB):** Mark order `6769a1b2c3d4e5f6a7b80302` as `delivered` (`$set`) and update courier `6769a1b2c3d4e5f6a7b80201` (`$inc: { completedDeliveries: 1 }`, `$set: { status: "available" }`).
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q06_update_order_status.js
```
*Expected:* `orderUpd.modifiedCount: 1`, `courierUpd.modifiedCount: 1`.

**Q07 — Operation 6 (Read with `$lookup`):** Show Alisher Saparov's latest 10 orders that are neither `cancelled` nor `pending` (`$nor`) and not rated `< 3` (`$not`), joining live restaurant `isOpen` via `$lookup`.
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q07_customer_order_history_lookup.js
```
*Expected:* 10 recent orders with `restaurantName`, `restaurantIsOpen`, and `itemCount`.

**Q08 — Operation 7 (Update — mutates DB):** Submit a 5-star rating on delivered order `6769a1b2c3d4e5f6a7b8032b` (`$set`), increment `ratingSum` and `ratingCount` (`$inc`), and recalculate `ratingAvg` (`$set`).
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q08_submit_order_rating.js
```
*Expected:* `orderUpd.modifiedCount: 1`, `restUpd.modifiedCount: 1`, `newRatingAvg: 4.71`.

**Q09 — Operation 8 (Update + Extended Reference Sync — mutates DB):** Update embedded `menuItems.$.price` to `4500.00` KZT, rename `Qazaq Gourmet Kitchen` to `Qazaq Gourmet Kitchen - Astana` in `restaurants`, and propagate `"restaurant.name"` to all active orders (`updateMany`), leaving delivered receipts unchanged.
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q09_update_menu_and_extended_ref.js
```
*Expected:* `menuUpd.modifiedCount: 1`, `restUpd.modifiedCount: 1`, `ordersUpd.modifiedCount: 34` (on a fresh DB).

**Q10 — Operation 5 (Delete — mutates DB):** Delete stale unassigned cancelled orders (`courier: null`, `rating: null`, `createdAt <= 2026-10-01`) using both `deleteOne` and `deleteMany`.
```powershell
mongosh "$env:MONGODB_URI" --file queries/midterm/q10_delete_cancelled_orders.js
```
*Expected:* `firstDelete.deletedCount: 1`, `restDelete.deletedCount: 20` (on a fresh DB).

### Running all 10 queries in order

**PowerShell:**
```powershell
Get-ChildItem queries\midterm\q*.js | Sort-Object Name | ForEach-Object {
  Write-Host "`n--- $($_.Name) ---"
  mongosh "$env:MONGODB_URI" --quiet --file $_.FullName
}
```

**Bash:**
```bash
for f in queries/midterm/q*.js; do
  echo "--- $f ---"
  mongosh "$MONGODB_URI" --quiet --file "$f"
done
```

### Running queries inside MongoDB Compass (optional)

Connect Compass to your Atlas/local URI, open the built-in `_MONGOSH` tab at the bottom, and run:

```js
use food_delivery_astana
process.chdir("C:/Users/paind/OneDrive/Desktop/assignments/nosql/midka")
load("queries/midterm/q02_browse_filter_restaurants.js")
```

*(Replace the path with your local folder path. `mongoimport` and `app/index.js` still run from the terminal.)*

> **Note after running Q03–Q10:** Because Q03, Q04, Q06, Q08, Q09, and Q10 modify or delete documents, running them a second time will show `modifiedCount: 0` / `deletedCount: 0` (e.g., Q06 already marked order `...0302` as delivered, Q08 already rated order `...032b`, Q10 already deleted the old cancelled orders). To test them again with original counts, rebuild the DB using the quick reset block below.

---

## Step 7. Run the Node.js Driver Application (`app/`)

Install dependencies once (on Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`):

```powershell
npm.cmd install
```

Run the application (reads `.env` via `dotenv`, executes Operation 2 read + Operation 3 durable write):

```powershell
node app/index.js
```

*(Or `npm.cmd start`.)*

Expected output: prints the top 5 open Astana restaurants matching the Operation 2 filter, followed by `Inserted order: new ObjectId('...')`.

---

## Quick Full Rebuild (Copy-Paste Block)

Use this block anytime you want to drop the existing database and rebuild everything cleanly from scratch (PowerShell, assuming `.env` is configured):

```powershell
$env:MONGODB_URI = ((Get-Content .env | Where-Object { $_ -match '^MONGODB_URI=' } | Select-Object -First 1) -replace '^MONGODB_URI=', '').Trim()
mongosh "$env:MONGODB_URI" --eval "db.dropDatabase()"
mongosh "$env:MONGODB_URI" --file schema/create_collections.js
mongoimport --uri "$env:MONGODB_URI" --db food_delivery_astana --collection restaurants --file data/restaurants.json --jsonArray
mongoimport --uri "$env:MONGODB_URI" --db food_delivery_astana --collection couriers    --file data/couriers.json    --jsonArray
mongosh "$env:MONGODB_URI" --file data/import_insertmany.js
mongosh "$env:MONGODB_URI" --file data/verify_references.js
```
