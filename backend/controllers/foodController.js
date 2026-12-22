import foodModel from "../models/foodModel.js";
import fs from "fs";

const addFood = async (req, res) => {
  try {
    // ✅ Safety check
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

    res.json({ success: true, message: "Food Added" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

// all food list
const listFood = async (req, res) => {
    try {
      const foods = await foodModel.find({});
      res.json({success: true, data: foods})
    } catch (error) {
      console.log(error)
      res.json({success: false, message: "Error"})
    }
}

// remove food item
const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        fs.unlink(`uploads/${food.image}`, ()=>{})

        await foodModel.findByIdAndDelete(req.body.id);
        res.json({success: true, message: "Food Removes"})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: "Error"})
    }
}

export { addFood, listFood, removeFood };
