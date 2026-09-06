import mongoose from "mongoose";

let connectionPromise;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not set in the environment");
  }
  if (mongoose.connection.readyState === 1) return;
  if (connectionPromise) return connectionPromise;

  connectionPromise = mongoose.connect(uri).catch((err) => {
    connectionPromise = null;
    throw err;
  });
  return connectionPromise;
}
