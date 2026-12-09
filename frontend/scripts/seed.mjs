import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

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

const supabaseUrl =
  process.env.SUPABASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required."
  );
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

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function seed() {
  const { count, error: countError } = await supabase
    .from("resources")
    .select("id", { count: "exact", head: true });

  if (countError) {
    throw new Error(countError.message);
  }

  if ((count ?? 0) > 0) {
    console.log(
      `Seed skipped: ${count} resource(s) already exist in Supabase.`
    );
    return;
  }

  const { error: insertError } = await supabase
    .from("resources")
    .insert(defaultEquipment);

  if (insertError) {
    throw new Error(insertError.message);
  }

  console.log(`Seeded ${defaultEquipment.length} default equipment items.`);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
