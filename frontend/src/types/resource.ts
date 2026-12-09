export const RESOURCE_CATEGORIES = [
  "Computing",
  "Photography",
  "Presentation",
  "Audio",
  "Design",
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export type Resource = {
  id: string;
  name: string;
  category: ResourceCategory | string;
  description: string;
  image: string;
  location?: string;
  available: boolean;
  createdAt?: string;
  updatedAt?: string;
};
