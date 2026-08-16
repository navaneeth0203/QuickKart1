import Category from "../models/Category.js";

export async function listCategories(req, res) {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
}

export async function getCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json(category);
}

export async function createCategory(req, res) {
  const { name, icon, group } = req.body;
  if (!name) return res.status(400).json({ message: "Name is required" });

  const slug = name.toLowerCase().trim().replace(/\s+/g, "-");
  const existing = await Category.findOne({ slug });
  if (existing) return res.status(409).json({ message: "Category already exists" });

  const category = await Category.create({ name, slug, icon, group });
  res.status(201).json(category);
}

export async function updateCategory(req, res) {
  const { name, icon, group } = req.body;
  const update = {};
  if (name) {
    update.name = name;
    update.slug = name.toLowerCase().trim().replace(/\s+/g, "-");
  }
  if (icon !== undefined) update.icon = icon;
  if (group !== undefined) update.group = group;

  const category = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json(category);
}

export async function deleteCategory(req, res) {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json({ message: "Category deleted" });
}
