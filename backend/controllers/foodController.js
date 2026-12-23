import foodModel from "../models/foodModel.js";
import fs from "fs";

const addFood = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image file is required"
      });
    }

    const image_filename = req.file.filename;

    const food = new foodModel({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      veg: req.body.veg === "false" ? false : true,
      flavour: req.body.flavour || "",
      rating: Number(req.body.rating) || 4.5,
      image: image_filename
    });

    await food.save();
    res.json({ success: true, message: "Food Added", data: food });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error adding food item" });
  }
};

// All food list
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});
    res.json({ success: true, data: foods });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error loading food list" });
  }
};

// Update existing food item details (with optional new image)
const updateFood = async (req, res) => {
  try {
    const { id, name, description, price, category, veg, flavour } = req.body;
    if (!id) {
      return res.json({ success: false, message: "Food ID is required" });
    }

    const existing = await foodModel.findById(id);
    if (!existing) {
      return res.json({ success: false, message: "Dish not found" });
    }

    const updates = {};
    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof description === "string" && description.trim()) updates.description = description.trim();
    if (price !== undefined && Number(price) > 0) updates.price = Number(price);
    if (typeof category === "string" && category.trim()) updates.category = category.trim();
    if (veg !== undefined) updates.veg = veg === false || veg === "false" ? false : true;
    if (typeof flavour === "string") updates.flavour = flavour.trim();

    if (req.file) {
      if (existing.image) {
        fs.unlink(`uploads/${existing.image}`, () => {});
      }
      updates.image = req.file.filename;
    }

    const updated = await foodModel.findByIdAndUpdate(id, updates, { new: true });
    res.json({ success: true, message: "Dish updated successfully", data: updated });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error updating dish" });
  }
};

// Remove food item
const removeFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (!food) {
      return res.json({ success: false, message: "Dish not found" });
    }
    if (food.image) {
      fs.unlink(`uploads/${food.image}`, () => {});
    }

    await foodModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "Dish removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error removing dish" });
  }
};

export { addFood, listFood, updateFood, removeFood };
