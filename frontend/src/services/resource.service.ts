import { connectToDatabase } from "@/lib/mongodb";
import { isValidObjectId } from "@/lib/validation";
import { Resource, type IResource } from "@/models/Resource";
import type { Resource as ResourceDTO } from "@/types/resource";

const CATEGORY_IMAGES: Record<string, string> = {
  Computing: "/images/equipment/macbook.jpg",
  Photography: "/images/equipment/camera.jpg",
  Presentation: "/images/equipment/projector.jpg",
  Audio: "/images/equipment/microphone.jpg",
  Design: "/images/equipment/tablet.jpg",
};

export function getDefaultImageForCategory(category: string): string {
  return CATEGORY_IMAGES[category] || "/images/equipment/macbook.jpg";
}

export function serializeResource(resource: IResource): ResourceDTO {
  return {
    id: resource._id.toString(),
    name: resource.name,
    category: resource.category,
    description: resource.description,
    image: resource.image || getDefaultImageForCategory(resource.category),
    location: resource.location || "",
    available: Boolean(resource.available),
    createdAt: resource.createdAt?.toISOString(),
    updatedAt: resource.updatedAt?.toISOString(),
  };
}

export type ListResourcesFilter = {
  search?: string;
  category?: string;
  available?: string | null;
};

export async function listResources(
  filters: ListResourcesFilter = {}
): Promise<ResourceDTO[]> {
  await connectToDatabase();

  const query: Record<string, unknown> = {};

  if (filters.category && filters.category !== "All") {
    query.category = filters.category;
  }

  if (filters.available === "true") {
    query.available = true;
  } else if (filters.available === "false") {
    query.available = false;
  }

  const search = filters.search?.trim();
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { name: regex },
      { description: regex },
      { category: regex },
      { location: regex },
    ];
  }

  const resources = await Resource.find(query).sort({ createdAt: -1 });
  return resources.map(serializeResource);
}

export async function getResourceById(
  id: string
): Promise<ResourceDTO | null> {
  if (!isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();
  const resource = await Resource.findById(id);
  return resource ? serializeResource(resource) : null;
}

export async function createResource(input: {
  name: string;
  category: string;
  description: string;
  image?: string;
  location?: string;
  available?: boolean;
}): Promise<ResourceDTO> {
  await connectToDatabase();

  const image =
    input.image && input.image.trim().length > 0
      ? input.image.trim()
      : getDefaultImageForCategory(input.category);

  const resource = await Resource.create({
    name: input.name.trim(),
    category: input.category,
    description: input.description.trim(),
    image,
    location: input.location?.trim() || "",
    available: input.available ?? true,
  });

  return serializeResource(resource);
}

export async function updateResource(
  id: string,
  input: {
    name?: string;
    category?: string;
    description?: string;
    image?: string;
    location?: string;
    available?: boolean;
  }
): Promise<ResourceDTO | null> {
  if (!isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();

  const updates: Record<string, unknown> = {};
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.category !== undefined) updates.category = input.category;
  if (input.description !== undefined)
    updates.description = input.description.trim();
  if (input.image !== undefined && input.image.trim())
    updates.image = input.image.trim();
  if (input.location !== undefined) updates.location = input.location.trim();
  if (input.available !== undefined) updates.available = input.available;

  const updated = await Resource.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true,
  });

  return updated ? serializeResource(updated) : null;
}

export async function deleteResource(id: string): Promise<boolean> {
  if (!isValidObjectId(id)) {
    return false;
  }

  await connectToDatabase();
  const deleted = await Resource.findByIdAndDelete(id);
  return Boolean(deleted);
}
