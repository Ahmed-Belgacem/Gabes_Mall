const express = require("express");
const product = require("../models/product");
const productRouter = express.Router();
const { cloudinary, upload } = require("../config/cloudinary");

// ── POST /product/add ─────────────────────────────────────────────────────────
// For electronics and food: single image upload via field "img"
// For clothes: multiple images via fields "img" (main) + "variantImg_0", "variantImg_1", etc.
productRouter.post("/add", upload.any(), async (req, res) => {
  try {
    const body = { ...req.body };

    // Parse colorVariants if sent as JSON string (multipart forms stringify objects)
    if (body.colorVariants && typeof body.colorVariants === "string") {
      body.colorVariants = JSON.parse(body.colorVariants);
    }

    // Attach uploaded files to the right fields
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        if (file.fieldname === "img") {
          // Main product image
          body.img = file.path; // Cloudinary returns the URL in file.path
        } else if (file.fieldname.startsWith("variantImg_")) {
          // Color variant image — fieldname is "variantImg_0", "variantImg_1", etc.
          const idx = parseInt(file.fieldname.split("_")[1]);
          if (body.colorVariants && body.colorVariants[idx]) {
            body.colorVariants[idx].img = file.path;
          }
        }
      }
    }

    let newproduct = new product(body);
    let result = await newproduct.save();
    res.send({ product: result, msg: "product is added" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /product/ ─────────────────────────────────────────────────────────────
productRouter.get("/", async (req, res) => {
  try {
    let result = await product.find();
    res.send({ products: result, msg: "all products are listed" });
  } catch (error) {
    console.log(error);
  }
});

// ── GET /product/company/:companyName ─────────────────────────────────────────
productRouter.get("/company/:companyName", async (req, res) => {
  try {
    let result = await product.find({ company_name: req.params.companyName });
    res.send({ products: result, msg: "products by company" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /product/company/:companyName/type/:typeName ──────────────────────────
productRouter.get("/company/:companyName/type/:typeName", async (req, res) => {
  try {
    let result = await product.find({
      company_name: req.params.companyName,
      type: req.params.typeName,
    });
    res.send({ products: result, msg: "products by type" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /product/:id ──────────────────────────────────────────────────────────
productRouter.get("/:id", async (req, res) => {
  try {
    let result = await product.findById(req.params.id);
    res.send({ products: result, msg: "product found" });
  } catch (error) {
    console.log(error);
  }
});

// ── DELETE /product/:id ───────────────────────────────────────────────────────
productRouter.delete("/:id", async (req, res) => {
  try {
    // Also delete image from Cloudinary when product is deleted
    const found = await product.findById(req.params.id);
    if (found?.img) {
      const publicId = found.img.split("/").slice(-1)[0].split(".")[0];
      await cloudinary.uploader.destroy(`products/${publicId}`).catch(() => {});
    }
    await product.findByIdAndDelete(req.params.id);
    res.send({ msg: "product deleted" });
  } catch (error) {
    console.log(error);
  }
});

// ── PUT /product/:id ──────────────────────────────────────────────────────────
productRouter.put("/:id", upload.any(), async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Parse colorVariants if sent as JSON string
    if (updateData.colorVariants && typeof updateData.colorVariants === "string") {
      updateData.colorVariants = JSON.parse(updateData.colorVariants);
    }

    // Attach uploaded files
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        if (file.fieldname === "img") {
          updateData.img = file.path;
        } else if (file.fieldname.startsWith("variantImg_")) {
          const idx = parseInt(file.fieldname.split("_")[1]);
          if (updateData.colorVariants && updateData.colorVariants[idx]) {
            updateData.colorVariants[idx].img = file.path;
          }
        }
      }
    }

    // ── Electronics: auto-restore availability from quantity_stock ──
    if (
      updateData.quantity_stock !== undefined &&
      updateData.colorVariants === undefined
    ) {
      const qty = parseInt(updateData.quantity_stock) || 0;
      updateData.availability = qty > 0;
    }

    // ── Clothes: derive availability from colorVariants stock ──
    if (updateData.colorVariants && updateData.colorVariants.length > 0) {
      const hasAnyStock = updateData.colorVariants.some((v) =>
        v.sizes?.some((s) => s.stock > 0)
      );
      updateData.availability = hasAnyStock;
    }

    await product.findByIdAndUpdate(
      { _id: req.params.id },
      { $set: updateData }
    );

    res.send({ msg: "product edited" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

module.exports = productRouter;