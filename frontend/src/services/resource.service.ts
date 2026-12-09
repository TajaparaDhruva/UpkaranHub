import { getSupabaseAdmin } from "@/lib/supabase";
import { isValidUuid } from "@/lib/validation";
import type { ResourceRow } from "@/types/database";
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

export function serializeResource(resource: ResourceRow): ResourceDTO {
  return {
    id: resource.id,
    name: resource.name,
    category: resource.category,
    description: resource.description,
    image: resource.image || getDefaultImageForCategory(resource.category),
    location: resource.location || "",
    available: Boolean(resource.available),
    createdAt: resource.created_at,
    updatedAt: resource.updated_at,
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
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("resources")
    .select("*")
    .order("created_at", { ascending: false });

  if (filters.category && filters.category !== "All") {
    query = query.eq("category", filters.category);
  }

  if (filters.available === "true") {
    query = query.eq("available", true);
  } else if (filters.available === "false") {
    query = query.eq("available", false);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch resources: ${error.message}`);
  }

  let serialized = ((data || []) as ResourceRow[]).map(serializeResource);

  const search = filters.search?.trim().toLowerCase();
  if (search) {
    serialized = serialized.filter((item) => {
      return (
        item.name.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search) ||
        (item.location?.toLowerCase().includes(search) ?? false)
      );
    });
  }

  return serialized;
}

export async function getResourceById(
  id: string
): Promise<ResourceDTO | null> {
  if (!isValidUuid(id)) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("resources")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch resource: ${error.message}`);
  }

  return data ? serializeResource(data as ResourceRow) : null;
}

export async function createResource(input: {
  name: string;
  category: string;
  description: string;
  image?: string;
  location?: string;
  available?: boolean;
}): Promise<ResourceDTO> {
  const supabase = getSupabaseAdmin();

  const image =
    input.image && input.image.trim().length > 0
      ? input.image.trim()
      : getDefaultImageForCategory(input.category);

  const { data, error } = await supabase
    .from("resources")
    .insert({
      name: input.name.trim(),
      category: input.category,
      description: input.description.trim(),
      image,
      location: input.location?.trim() || "",
      available: input.available ?? true,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create resource: ${error?.message || "Unknown error"}`);
  }

  return serializeResource(data as ResourceRow);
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
  if (!isValidUuid(id)) {
    return null;
  }

  const supabase = getSupabaseAdmin();

  const updates: Record<string, unknown> = {};
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.category !== undefined) updates.category = input.category;
  if (input.description !== undefined)
    updates.description = input.description.trim();
  if (input.image !== undefined && input.image.trim())
    updates.image = input.image.trim();
  if (input.location !== undefined) updates.location = input.location.trim();
  if (input.available !== undefined) updates.available = input.available;

  const { data, error } = await supabase
    .from("resources")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update resource: ${error.message}`);
  }

  return data ? serializeResource(data as ResourceRow) : null;
}

export async function deleteResource(id: string): Promise<boolean> {
  if (!isValidUuid(id)) {
    return false;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("resources")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to delete resource: ${error.message}`);
  }

  return Boolean(data);
}
