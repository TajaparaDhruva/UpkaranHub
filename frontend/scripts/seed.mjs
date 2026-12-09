import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("Error: MONGODB_URI environment variable is required.");
  process.exit(1);
}

const defaultEquipment = [
  {
    name: "MacBook Pro",
    category: "Computing",
    description: "High-performance laptop for development and projects.",
    image: "/images/equipment/macbook.jpg",
    location: "Innovation Lab",
    available: true,
  },
  {
    name: "DSLR Camera",
    category: "Photography",
    description: "Professional camera for photography and video.",
    image: "/images/equipment/camera.jpg",
    location: "Media Studio",
    available: true,
  },
  {
    name: "4K Monitor",
    category: "Computing",
    description: "High-resolution monitor for daily work.",
    image: "/images/equipment/monitor.jpg",
    location: "Design Lab",
    available: false,
  },
  {
    name: "Projector",
    category: "Presentation",
    description: "Projector for classroom presentations and meetings.",
    image: "/images/equipment/projector.jpg",
    location: "AV Storage Room",
    available: true,
  },
  {
    name: "Wireless Microphone",
    category: "Audio",
    description: "Wireless microphone for events and presentations.",
    image: "/images/equipment/microphone.jpg",
    location: "AV Storage Room",
    available: true,
  },
  {
    name: "Graphics Tablet",
    category: "Design",
    description: "Digital drawing tablet for creative projects.",
    image: "/images/equipment/tablet.jpg",
    location: "Design Lab",
    available: false,
  },
];

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    description: { type: String, required: true, trim: true },
    image: { type: String, default: "/images/equipment/macbook.jpg" },
    location: { type: String, default: "" },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Resource =
  mongoose.models.Resource || mongoose.model("Resource", resourceSchema);

async function seed() {
  try {
    await mongoose.connect(mongoUri);
    const existingCount = await Resource.countDocuments();

    if (existingCount > 0) {
      console.log(
        `Seed skipped: ${existingCount} resource(s) already exist in MongoDB.`
      );
      return;
    }

    await Resource.insertMany(defaultEquipment);
    console.log(`Seeded ${defaultEquipment.length} default equipment items.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
