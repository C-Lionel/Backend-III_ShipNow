import deliveriesService from "../services/deliveries.service.js";

class DeliveriesController {
  async findAll(req, res, next) {
    try {
      const {
        deliveries,
        total,
        page,
        limit,
        totalPages
      } = await deliveriesService.findAll(req.query);

      res.status(200).json({
        status: "success",
        payload: deliveries,
        pagination: {
          total,
          page,
          limit,
          totalPages
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const delivery = await deliveriesService.findById(req.params.id);

      res.status(200).json({
        status: "success",
        payload: delivery
      });
    } catch (error) {
      next(error);
    }
  }

  // Consultar el seguimiento de una entrega
  async getTracking(req, res, next) {
    try {
      const tracking = await deliveriesService.getTracking(
        req.params.id
      );

      res.status(200).json({
        status: "success",
        payload: tracking
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const delivery = await deliveriesService.create(req.body);

      res.status(201).json({
        status: "success",
        payload: delivery
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const delivery = await deliveriesService.update(
        req.params.id,
        req.body
      );

      res.status(200).json({
        status: "success",
        payload: delivery
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const delivery = await deliveriesService.delete(req.params.id);

      res.status(200).json({
        status: "success",
        payload: delivery
      });
    } catch (error) {
      next(error);
    }
  }

  // Cargar comprobante de entrega
  async uploadProof(req, res, next) {
    try {
      const updatedDelivery = await deliveriesService.addProof(
        req.params.id,
        req.file
      );

      res.status(200).json({
        status: "success",
        payload: updatedDelivery
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveriesController();