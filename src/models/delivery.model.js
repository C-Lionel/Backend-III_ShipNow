import mongoose from "mongoose";
import {
  DELIVERY_STATUS,
  DELIVERY_PRIORITY
} from "../constants/index.js";

const proofSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    path: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    documentType: {
      type: String,
      required: true,
      default: "delivery_proof"
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const deliverySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "El pedido es obligatorio"]
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.PENDING
    },
    priority: {
      type: String,
      enum: Object.values(DELIVERY_PRIORITY),
      default: DELIVERY_PRIORITY.NORMAL
    },
    assignedAt: {
      type: Date,
      default: null
    },
    deliveredAt: {
      type: Date,
      default: null
    },
    proofs: {
      type: [proofSchema],
      default: []
    }
  },
  { timestamps: true }
);

// Índice único para garantizar una sola entrega por pedido.
deliverySchema.index({ order: 1 }, { unique: true });

// Índices compuestos para optimizar los filtros y el ordenamiento.
deliverySchema.index({ driver: 1, _id: 1 });
deliverySchema.index({ status: 1, _id: 1 });

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;