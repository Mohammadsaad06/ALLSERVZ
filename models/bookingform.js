import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customerName: String,
  customerPhone: String,
  customerEmail: String,
  address: String,
  scheduledDate: Date,
  scheduledTimeSlot: String,
  paymentMode: String,      
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service" }
});


export default mongoose.model("Booking", bookingSchema);
