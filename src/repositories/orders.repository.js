import Order from "../models/order.model.js";
import "../models/delivery.model.js";

class OrdersRepository {
  async findAll(filter = {}, { page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select("-__v")
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .populate("customer", "firstName lastName email")
        .populate("delivery", "-proofs -__v")
        .lean(),

      Order.countDocuments(filter)
    ]);

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findById(id) {
    return Order.findById(id)
      .populate("customer", "firstName lastName email")
      .populate("delivery");
  }

  async create(orderData) {
    return Order.create(orderData);
  }

  async update(id, orderData) {
    return Order.findByIdAndUpdate(id, orderData, {
      new: true,
      runValidators: true
    });
  }

  async delete(id) {
    return Order.findByIdAndDelete(id);
  }
}

export default new OrdersRepository();