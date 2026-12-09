import mongoose, { Schema, type Document, type Model } from "mongoose";
import { RESOURCE_CATEGORIES } from "@/types/resource";

export interface IResource extends Document {
  name: string;
  category: string;
  description: string;
  image: string;
  location: string;
  available: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<IResource>(
  {
    name: {
      type: String,
      required: [true, "Equipment name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: RESOURCE_CATEGORIES,
      required: [true, "Category is required"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    image: {
      type: String,
      default: "/images/equipment/macbook.jpg",
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

resourceSchema.index({ category: 1, available: 1 });
resourceSchema.index({ name: 1 });

export const Resource: Model<IResource> =
  mongoose.models.Resource ||
  mongoose.model<IResource>("Resource", resourceSchema);
