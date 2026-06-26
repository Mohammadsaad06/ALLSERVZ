import mongoose from "mongoose";
import mongooseLeanVirtuals from "mongoose-lean-virtuals";
import slugify from "slugify";

// ✅ Central config for allowed service types
export const validServiceTypes = {
  ac: [
    "cleaning", "cleaning (dry)", "cleaning (wet)", "deep cleaning (jet spray)",
    "installation", "uninstallation", "repair", "gas refill", "capacitor replacement",
    "fan motor replacement", "compressor replacement", "coil cleaning",
    "condensate drain repair", "amc"
  ],
  plumbing: [
    "leak detection", "drain cleaning", "toilet repair", "installation",
    "water heater service", "bath fittings", "leakage repair",
    "bath accessory fittings", "basin & sink", "grouting", "drainage"
  ],
  "water-tank": ["tank repair", "tank installation", "tank cleaning"],
  "pipeline-service": ["leakage repair"],
  "water-supply": ["meter installation"],
  "washing-machine": ["installation", "uninstallation", "repair", "cleaning", "amc"],
  "kitchen-appliance": [
    "mixer repair", "blender repair", "microwave repair", "oven repair", "stove repair",
    "chimney cleaning", "chimney deep cleaning", "chimney repair", "chimney installation",
    "chimney uninstallation", "fridge inspection/repair", "fridge service",
    "fridge gas filling", "fridge compressor replacement"
  ],
  carpentry: [
  "visit & inspection", "drill & hang", "shelf installation", "door works",
  "wardrobe assembly", "furniture assembly", "tv unit", "modular kitchen",
  "wood finishing", "deck building"
],

electrical: [
  "light point", "plug point", "fan fitting", "tube light fitting", "bulb installation",
  "chandelier installation", "decorative light installation", "switch replacement",
  "plug replacement", "switchbox installation", "switchboard replacement",
  "mcb replacement", "mcb fuse replacement", "wiring point", "ac/geyser point",
  "inspection", "tv mounting", "tv uninstallation", "tv repair"
],

  "pest-control": [
    "general pest control", "cockroach control", "bed bug control", "mosquito control",
    "rodent control", "ant control", "termite control", "bird netting", "amc"
  ],
  painting: [
    "interior basic paint", "interior premium paint", "interior designer finish",
    "exterior painting", "enamel painting", "prep work", "waterproofing",
    "decorative painting", "wallpaper installation", "painting amc"
  ],
  "home modernization & security": [
    "cctv installation", "dvr setup", "smart doorbell install", "biometric lock install",
    "electronic lock install", "alarm system install", "sensor install",
    "smart lighting install", "motorized curtain install", "security amc",
    "home automation kit", "automation inspection"
  ],

  // <-- Add these new categories here:
  "house-cleaning": [
    "regular home cleaning",
    "deep cleaning (full home)",
    "kitchen deep cleaning",
    "bathroom cleaning",
    "washroom cleaning",
    "sofa & upholstery cleaning",
    "carpet cleaning (per room)",
    "window cleaning (interior)",
    "move-in/move-out cleaning"
  ],

  handyman: [
    "general repairs (1 hour)",
    "curtain rod installation",
    "shelf installation",
    "picture/frame hanging (per item)",
    "furniture assembly (per item)",
    "door lock replacement",
    "minor plumbing fix",
    "minor electrical fix"
  ]
};


const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  image: {
    type: String,
    required: true,
    validate: {
      validator: (value) => /\.(jpg|jpeg|png|webp)$/i.test(value),
      message: (props) => `"${props.value}" is not a valid image format`,
    },
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: "{VALUE} is not an integer",
    },
  },
  discount: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  duration: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: (v) =>
        /^(\d+(\.\d+)?(\s?[\u2013\-]\s?\d+(\.\d+)?)?)[\s\u202F]*((min(ute)?s?)|(hr|hour|hours))$/i.test(v.trim()),
      message: (props) =>
        `"${props.value}" is not a valid duration format (e.g., '45 min', '1.5 hr')`,
    },
  },
  provider: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  serviceType: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    unique: true,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// 💰 Virtual for discounted price
serviceSchema.virtual("discountedPrice").get(function () {
  return Math.round(this.price - (this.price * this.discount) / 100);
});

// 🔌 Plugins
serviceSchema.plugin(mongooseLeanVirtuals);

// Include virtuals in output
serviceSchema.set("toJSON", { virtuals: true });
serviceSchema.set("toObject", { virtuals: true });

// 🔍 Full text index
serviceSchema.index(
  { title: "text", description: "text", category: "text" },
  { weights: { title: 5, description: 2, category: 1 } }
);

// 🧠 Validation & slug creation
serviceSchema.pre("validate", function (next) {
  if (this.category && validServiceTypes[this.category]) {
    const validTypes = validServiceTypes[this.category].map(t => t.toLowerCase());
    if (!validTypes.includes(this.serviceType.toLowerCase())) {
      this.invalidate(
        "serviceType",
        `"${this.serviceType}" is not valid for category "${this.category}"`
      );
    }
  }

  if (!this.slug && this.title) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }

  next();
});
const Service = mongoose.model("Service", serviceSchema);
export default Service;
