import Delivery from "../models/delivery.model.js";

class DeliveriesRepository {
  async findAll({ page = 1, limit = 10, filter = {} } = {}) {
    const skip = (page - 1) * limit;

    const [deliveries, total] = await Promise.all([
      Delivery.find(filter)
        .select("-proofs -__v")
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .populate("order", "-__v")
        .populate("driver", "firstName lastName email role")
        .lean(),

      Delivery.countDocuments(filter)
    ]);

    return {
      deliveries,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findById(id) {
    return Delivery.findById(id)
      .populate("order")
      .populate("driver", "firstName lastName email role");
  }

  async findByOrder(orderId) {
    return Delivery.findOne({ order: orderId });
  }

  async create(deliveryData) {
    return Delivery.create(deliveryData);
  }

  async update(id, deliveryData) {
    return Delivery.findByIdAndUpdate(id, deliveryData, {
      new: true,
      runValidators: true
    });
  }

  // Agregar un comprobante mediante una actualización atómica.
  async addProof(id, proof) {
    return Delivery.findByIdAndUpdate(
      id,
      {
        $push: {
          proofs: proof
        }
      },
      {
        new: true,
        runValidators: true
      }
    );
  }

  async delete(id) {
    return Delivery.findByIdAndDelete(id);
  }
}

export default new DeliveriesRepository();