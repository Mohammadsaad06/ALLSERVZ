import fs from 'fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Service from './models/servicesSchema.js';

dotenv.config();

async function seedServices() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const data = JSON.parse(fs.readFileSync('./data/data.json', 'utf-8'));

    const validServices = [];
    let skipped = 0;

    for (const service of data) {
      // Normalize strings
      if (service.serviceType) service.serviceType = service.serviceType.toLowerCase().trim();
      if (service.category) service.category = service.category.toLowerCase().trim();

      // Basic checks
      if (!service.title || !service.description || !service.image || !service.price || !service.duration || !service.provider || !service.category || !service.serviceType) {
        console.warn(`⚠️ Skipping incomplete service "${service.title || 'unknown'}"`);
        skipped++;
        continue;
      }

      // Check if category is valid
      const { validServiceTypes } = await import('./models/servicesSchema.js');
      if (!validServiceTypes[service.category]) {
        console.warn(`⚠️ Skipping "${service.title}" — Invalid category: "${service.category}"`);
        skipped++;
        continue;
      }

      // Check if serviceType is allowed under this category
      const allowedTypes = validServiceTypes[service.category].map(t => t.toLowerCase());
      if (!allowedTypes.includes(service.serviceType)) {
        console.warn(`⚠️ Skipping "${service.title}" — Invalid serviceType "${service.serviceType}" for category "${service.category}"`);
        skipped++;
        continue;
      }

      validServices.push(service);
    }

    await Service.deleteMany({});
    console.log('🧹 Cleared old services');

    await Service.insertMany(validServices);
    console.log(`✅ Inserted ${validServices.length} services. Skipped ${skipped} invalid entries.`);

    process.exit();
  } catch (err) {
    console.error('❌ Error seeding services:', err);
    process.exit(1);
  }
}


async function seedCareers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const applications = [
      {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "9876543210",
        applyingFor: "Frontend Developer",
        reason: "I love working with modern UI frameworks.",
      },
      {
        fullName: "Jane Smith",
        email: "jane@example.com",
        phone: "9123456780",
        applyingFor: "Backend Developer",
        reason: "Passionate about server-side architecture.",
      },
    ];

    await Career.deleteMany({});
    await Career.insertMany(applications);

    console.log("✅ Sample applications added!");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding careers:", err);
    process.exit(1);
  }
}

seedServices();
