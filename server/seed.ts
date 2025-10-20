// Seed script to populate initial categories
import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  try {
    // Check if categories already exist
    const existingCategories = await storage.getAllCategories();
    if (existingCategories.length > 0) {
      console.log("Categories already exist, skipping seed");
      return;
    }

    // Create initial categories
    const categories = [
      {
        name: "Gaming",
        slug: "gaming",
        description: "Optimize your PC for better gaming performance",
        icon: "gamepad",
      },
      {
        name: "Performance",
        slug: "performance",
        description: "General system performance improvements",
        icon: "zap",
      },
      {
        name: "Privacy",
        slug: "privacy",
        description: "Enhance your privacy and security",
        icon: "shield",
      },
      {
        name: "System",
        slug: "system",
        description: "System-level tweaks and optimizations",
        icon: "settings",
      },
    ];

    for (const category of categories) {
      await storage.createCategory(category);
      console.log(`Created category: ${category.name}`);
    }

    console.log("Seed completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
