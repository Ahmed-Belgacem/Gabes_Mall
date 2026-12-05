const express = require("express");
const Type = require("../models/type");
const typeRouter = express.Router();
const Product = require("../models/product"); // add this import at the top





// get all types by partner id
typeRouter.get("/company/:partnerId", async (req, res) => {
  try {
    let result = await Type.find({ partner_id: req.params.partnerId });
    res.send({ types: result, msg: "types found" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// add type
typeRouter.post("/add", async (req, res) => {
  try {
    let newType = new Type(req.body);
    let result = await newType.save();
    res.send({ type: result, msg: "type added" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// edit type
typeRouter.put("/:id", async (req, res) => {
  try {
    let result = await Type.findByIdAndUpdate(
      { _id: req.params.id },
      { $set: { ...req.body } }
    );
    res.send({ msg: "type edited" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// delete type
typeRouter.delete("/all", async (req, res) => {
  try {
    await Type.deleteMany({});
    res.send({ msg: "all types deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});
// delete type by id - also deletes all its products
typeRouter.delete("/:id", async (req, res) => {
  try {
    const deletedType = await Type.findByIdAndDelete(req.params.id);
    if (deletedType) {
      await Product.deleteMany({
        company_name: deletedType.name_company,
        type: deletedType.type_name,
      });
    }
    res.send({ msg: "type and its products deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});
module.exports = typeRouter;