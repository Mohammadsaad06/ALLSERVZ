import mongoose from "mongoose";
import slugify from "slugify";
import dotenv from "dotenv";
import Service from "./models/servicesSchema.js";

dotenv.config();

async function updateSlugs() {
  try {
    console.log("🔌 Connecting to MongoDB:", process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);

    const services = await Service.find({});
    for (let service of services) {
      if (!service.slug) {
        service.slug = slugify(service.title, { lower: true, strict: true });
        await service.save();
        console.log(`✅ Updated slug for: ${service.title}`);
      }
    }

    await mongoose.disconnect();
    console.log("✅ Done and disconnected.");
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

updateSlugs();
