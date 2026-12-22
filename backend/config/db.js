
import mongoose from "mongoose";

function connectDB() {
  return mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("Database connected successfully :)");
    })
    .catch((err) => {
      console.error("Error connecting to database:", err);
      throw err;
    });
}

export default connectDB;
