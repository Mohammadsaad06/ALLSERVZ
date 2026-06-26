import mongoose from "mongoose";
import passportLocalMongoose from "passport-local-mongoose";

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    landmark: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, match: /.+\@.+\..+/ },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      match: /^[0-9]{10}$/,
    },
    address: { type: addressSchema, required: true },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Plugins
userSchema.plugin(passportLocalMongoose, {
  usernameField: "email",
  saltlen: 32,
  iterations: 25000,
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ phoneNumber: 1 });

export default mongoose.model("User", userSchema);
