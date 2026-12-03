import User from "../models/user.model.js";

class UsersRepository {
  async findAll({ page = 1, limit = 10, filter = {} } = {}) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -documents -__v")
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter)
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findById(id) {
    return User.findById(id).select("-password");
  }

  async findByEmail(email) {
    return User.findOne({ email });
  }

  async create(user) {
    const newUser = await User.create(user);

    const userWithoutPassword = newUser.toObject();

    delete userWithoutPassword.password;

    return userWithoutPassword;
  }

  async update(id, updatedUser) {
    return User.findByIdAndUpdate(
      id,
      updatedUser,
      {
        new: true,
        runValidators: true
      }
    ).select("-password");
  }

  // Agregar un documento mediante una actualización atómica.
  async addDocument(id, document) {
    return User.findByIdAndUpdate(
      id,
      {
        $push: {
          documents: document
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");
  }

  async delete(id) {
    return User.findByIdAndDelete(id).select("-password");
  }
}

export default new UsersRepository();