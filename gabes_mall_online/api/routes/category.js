const express = require("express");
const Category = require("../models/category");
const categoryRouter = express.Router();

// add category
categoryRouter.post("/add", async (req, res) => {
  try {
    let newCategory = new Category(req.body);
    let result = await newCategory.save();
    res.send({ category: result, msg: "category is added" });
  } catch (error) {
    console.log(error);
  }
});

// get all categories
categoryRouter.get("/", async (req, res) => {
  try {
    let result = await Category.find();
    res.send({ categories: result, msg: "all categories are listed" });
  } catch (error) {
    console.log(error);
  }
});

// find category by id
categoryRouter.get("/:id", async (req, res) => {
  try {
    let result = await Category.findById(req.params.id);
    res.send({ category: result, msg: "category found" });
  } catch (error) {
    console.log(error);
  }
});

// delete category
categoryRouter.delete("/all", async (req, res) => {
  try {
    await Category.deleteMany({});
    res.send({ msg: "all categories deleted" });
  } catch (error) {
    console.log(error);
  }
});
// delete one category
categoryRouter.delete("/:id", async (req, res) => {
  try {
    let result = await Category.findByIdAndDelete(req.params.id);
    res.send({ msg: "category deleted" });
  } catch (error) {
    console.log(error);
  }
});

// edit category
categoryRouter.put("/:id", async (req, res) => {
  try {
    let result = await Category.findByIdAndUpdate(
      { _id: req.params.id },
      { $set: { ...req.body } }
    );
    res.send({ msg: "category edited" });
  } catch (error) {
    console.log(error);
  }
});

module.exports = categoryRouter;