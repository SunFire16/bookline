import "dotenv/config";
import mongoose from "mongoose";

const uri = process.env.MONGO_URI || "mongodb://localhost:27017/bookline_logs";

mongoose.connect(uri)
  .then(() => console.log("✅ Conectado a MongoDB (Bookline)"))
  .catch(err => console.error("❌ Error MongoDB:", err.message));

export default mongoose;
