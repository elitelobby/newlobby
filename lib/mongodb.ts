import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!process.env.MONGODB_URI) {
  // If no URI, we degrade gracefully in development and use mock data
  clientPromise = Promise.reject(new Error("Please add your MONGODB_URI to .env"));
} else {
  if (process.env.NODE_ENV === "development") {
    // In development mode, use a global variable so that the value
    // is preserved across module reloads caused by HMR.
    let globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };

    if (!globalWithMongo._mongoClientPromise) {
      console.log("[MongoDB] Creating NEW MongoClient and connecting...");
      client = new MongoClient(uri!, options);
      globalWithMongo._mongoClientPromise = client.connect().then(async (connectedClient) => {
        const db = connectedClient.db("elitelobby");
        console.log("[MongoDB] Connected. Checking and ensuring indexes...");
        Promise.all([
          db.collection("profiles").createIndex({ userId: 1 }, { unique: true }),
          db.collection("registrations").createIndex({ userId: 1, tournamentId: 1 }),
          db.collection("registrations").createIndex({ tournamentId: 1 }),
          db.collection("notifications").createIndex({ userId: 1, read: 1, created_at: -1 }),
          db.collection("transactions").createIndex({ userId: 1, created_at: -1 }),
          db.collection("payment_requests").createIndex({ userId: 1 }),
          db.collection("withdrawals").createIndex({ userId: 1 })
        ]).then(() => {
          console.log("[MongoDB] Background indexes verified successfully.");
        }).catch((err) => {
          console.error("[MongoDB] Failed to create background indexes:", err);
        });
        return connectedClient;
      });
    } else {
      console.log("[MongoDB] Reusing EXISTING MongoClient connection.");
    }
    clientPromise = globalWithMongo._mongoClientPromise;
  } else {
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri!, options);
    clientPromise = client.connect().then(async (connectedClient) => {
      const db = connectedClient.db("elitelobby");
      Promise.all([
        db.collection("profiles").createIndex({ userId: 1 }, { unique: true }),
        db.collection("registrations").createIndex({ userId: 1, tournamentId: 1 }),
        db.collection("registrations").createIndex({ tournamentId: 1 }),
        db.collection("notifications").createIndex({ userId: 1, read: 1, created_at: -1 }),
        db.collection("transactions").createIndex({ userId: 1, created_at: -1 }),
        db.collection("payment_requests").createIndex({ userId: 1 }),
        db.collection("withdrawals").createIndex({ userId: 1 })
      ]).catch((err) => {
        console.error("[MongoDB] Failed to create background indexes in prod:", err);
      });
      return connectedClient;
    });
  }
}

export default clientPromise;
