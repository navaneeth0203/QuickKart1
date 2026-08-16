import Order from "../models/Order.js";
import Product from "../models/Product.js";

export async function createOrder(req, res) {
  if (req.user.role === "admin") {
    return res.status(403).json({ message: "Admin accounts cannot place orders" });
  }

  const { items, address } = req.body;
  if (!items || !items.length) {
    return res.status(400).json({ message: "Order must contain at least one item" });
  }
  if (!address || !address.line1 || !address.city || !address.state || !address.pincode) {
    return res.status(400).json({ message: "A complete delivery address is required" });
  }

  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  let total = 0;
  const orderItems = items.map((item) => {
    const product = productMap.get(item.product);
    if (!product) throw Object.assign(new Error("Invalid product in order"), { statusCode: 400 });
    const quantity = Math.max(1, Number(item.quantity) || 1);
    total += product.price * quantity;
    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      unit: product.unit,
    };
  });

  const order = await Order.create({
    user: req.user._id,
    customer: { name: req.user.name, email: req.user.email },
    items: orderItems,
    address,
    total,
  });

  res.status(201).json(order);
}

export async function myOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to view this order" });
  }
  res.json(order);
}

export async function updateOrderAddress(req, res) {
  const { address } = req.body;
  if (!address || !address.line1 || !address.city || !address.state || !address.pincode) {
    return res.status(400).json({ message: "A complete delivery address is required" });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to update this order" });
  }
  if (order.status !== "placed") {
    return res.status(400).json({ message: "Address can only be changed while the order is still placed" });
  }

  order.address = {
    label: address.label,
    line1: address.line1,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
  };
  await order.save();
  res.json(order);
}

export async function listAllOrders(req, res) {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
}

export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
}
