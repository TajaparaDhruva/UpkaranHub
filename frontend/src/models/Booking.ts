import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from "mongoose";
import { BOOKING_STATUSES, type BookingStatus } from "@/types/booking";

export interface IBooking extends Document {
  user: Types.ObjectId;
  resource: Types.ObjectId;
  bookingDate: Date;
  returnDate: Date;
  purpose: string;
  status: BookingStatus;
  managerResponse: string;
  reviewedBy: Types.ObjectId | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    resource: {
      type: Schema.Types.ObjectId,
      ref: "Resource",
      required: [true, "Resource is required"],
    },
    bookingDate: {
      type: Date,
      required: [true, "Booking date is required"],
    },
    returnDate: {
      type: Date,
      required: [true, "Return date is required"],
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: 3,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "Pending",
      required: true,
    },
    managerResponse: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ resource: 1, status: 1, bookingDate: 1, returnDate: 1 });

export const Booking: Model<IBooking> =
  mongoose.models.Booking ||
  mongoose.model<IBooking>("Booking", bookingSchema);
