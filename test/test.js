import mongoose from "mongoose";
import { Service } from "./models/servicesSchema.js";

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  const services = await Service.find().lean({ virtuals: true });
  console.log("Test discountedPrice:", services[0]?.discountedPrice);
  await mongoose.disconnect();
}

test();
