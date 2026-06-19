const { MongoClient } = require("mongodb");
const fs = require("fs");

try {
  const envText = fs.readFileSync(".env.local", "utf8");
  for (const line of envText.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx !== -1) {
      const key = trimmed.substring(0, idx).trim();
      const val = trimmed.substring(idx + 1).trim();
      process.env[key] = val;
    }
  }
} catch (e) {
  console.log("Could not read .env.local");
}


const uri = process.env.MONGODB_URI;
console.log("URI present:", !!uri);

async function run() {
  console.time("Total script run");
  console.time("Client creation");
  const client = new MongoClient(uri, {
    connectTimeoutMS: 5000,
    serverSelectionTimeoutMS: 5000,
  });
  console.timeEnd("Client creation");

  try {
    console.time("Connect method");
    await client.connect();
    console.timeEnd("Connect method");

    console.time("Ping database");
    await client.db("admin").command({ ping: 1 });
    console.timeEnd("Ping database");

    console.time("Query collection");
    const db = client.db("elitelobby");
    const doc = await db.collection("profiles").findOne({});
    console.timeEnd("Query collection");
    console.log("Sample profile found:", !!doc);

  } catch (err) {
    console.error("Error connecting/querying:", err);
  } finally {
    console.time("Close connection");
    await client.close();
    console.timeEnd("Close connection");
    console.timeEnd("Total script run");
  }
}

run();
