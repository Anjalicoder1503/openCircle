import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/opencircle",
      {
        serverSelectionTimeoutMS: 3000,
      },
    );

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    } else {
      console.warn("Running in development mode without database.");
    }
  }
};
