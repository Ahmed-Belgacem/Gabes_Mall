const express = require("express");
const commandRouter = express.Router();
const Command = require("../models/command");
const Product = require("../models/product");
const User = require("../models/User");
const Category = require("../models/category");
const Notification = require("../models/notification");
const isAuth = require("../middleware/passport");

// ── GET /command  (admin — all orders) ────────────────────────────────────────
commandRouter.get("/", isAuth(), async (req, res) => {
  try {
    const commands = await Command.find().sort({ createdAt: -1 });
    res.status(200).send({ orders: commands, msg: "all orders" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── POST /command/add ──────────────────────────────────────────────────────────
commandRouter.post("/add", isAuth(), async (req, res) => {
  try {
    const { items, delivery_info, payment_method } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).send({ msg: "user not found" });

    const productIds = items.map((i) => i.product_id);
    const products = await Product.find({ _id: { $in: productIds } });

    const partnerMap = {};
    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.product_id);
      if (!product) return res.status(404).send({ msg: `product not found: ${item.product_id}` });

      const partner = await User.findOne({ name: product.company_name });
      if (!partner) return res.status(404).send({ msg: `partner not found for: ${product.product_name}` });

      const partnerKey = partner._id.toString();

      if (!partnerMap[partnerKey]) {
        const category = await Category.findOne({ name: product.category });
        const commission_rate = category?.commission_rate || 3;

        partnerMap[partnerKey] = {
          partner_id: partner._id,
          company_name: partner.name,
          category: product.category,
          commission_rate,
          items: [],
          rejected_items: [],
          company_subtotal: 0,
          commission_total: 0,
          partner_receives: 0,
          delivery_fee: 3,
          platform_delivery_cut: 1,
          delivery_company_cut: 2,
          platform_total_revenue: 0,
          status: "pending",
        };
      }

      const subtotal = product.price * item.quantity;
      const commission_amount = parseFloat(
        (subtotal * (partnerMap[partnerKey].commission_rate / 100)).toFixed(3)
      );

      partnerMap[partnerKey].items.push({
        product_id:            product._id,
        product_name:          product.product_name,
        price:                 product.price,
        quantity:              item.quantity,
        img:                   product.img,
        color:                 item.color || null,
        size:                  item.size  || null,
        description:           item.description || "",
        subtotal,
        commission_amount,
        item_status:           "pending",
        item_rejection_reason: "",
      });

      partnerMap[partnerKey].company_subtotal += subtotal;
      partnerMap[partnerKey].commission_total += commission_amount;
    }

    const companies = [];
    let grand_total = 0;
    let total_commission = 0;
    let total_delivery_fees = 0;
    let platform_delivery_total = 0;

    for (const key of Object.keys(partnerMap)) {
      const block = partnerMap[key];
      block.partner_receives = parseFloat(
        (block.company_subtotal - block.commission_total).toFixed(3)
      );
      block.platform_total_revenue = parseFloat(
        (block.commission_total + block.platform_delivery_cut).toFixed(3)
      );
      grand_total             += block.company_subtotal + block.delivery_fee;
      total_commission        += block.commission_total;
      total_delivery_fees     += block.delivery_fee;
      platform_delivery_total += block.platform_delivery_cut;
      companies.push(block);
    }

    const platform_total_revenue = parseFloat(
      (total_commission + platform_delivery_total).toFixed(3)
    );

    const newCommand = new Command({
      user_id: req.user._id,
      delivery_info: {
        name:         delivery_info?.name         || user.name,
        phone_number: delivery_info?.phone_number || user.phone_number,
        adresse:      delivery_info?.adresse      || user.adresse,
        city:         delivery_info?.city         || user.city,
        code_postal:  delivery_info?.code_postal  || user.code_postal,
      },
      payment_method:          payment_method || "cash_on_delivery",
      companies,
      grand_total:             parseFloat(grand_total.toFixed(3)),
      total_commission:        parseFloat(total_commission.toFixed(3)),
      total_delivery_fees:     parseFloat(total_delivery_fees.toFixed(3)),
      platform_delivery_total: parseFloat(platform_delivery_total.toFixed(3)),
      platform_total_revenue,
    });

    const saved = await newCommand.save();

    await Notification.create({
      recipient_id: req.user._id,
      message: "Your order has been placed and is waiting for confirmation.",
      command_id: saved._id,
    });

    for (const block of companies) {
      await Notification.create({
        recipient_id: block.partner_id,
        message: "You have a new order waiting for your confirmation.",
        command_id: saved._id,
      });
    }

    res.status(200).send({ command: saved, msg: "command created" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── helper: enrich a command with partner + client locations ──────────────────
async function enrichWithLocations(commands) {
  const partnerIds = new Set();
  const userIds    = new Set();

  for (const cmd of commands) {
    userIds.add(cmd.user_id.toString());
    for (const c of cmd.companies) {
      if (c.status === "accepted") partnerIds.add(c.partner_id.toString());
    }
  }

  const [partners, users] = await Promise.all([
    User.find({ _id: { $in: [...partnerIds] } }).select("_id location"),
    User.find({ _id: { $in: [...userIds]    } }).select("_id location"),
  ]);

  const partnerLocationMap = {};
  for (const p of partners) partnerLocationMap[p._id.toString()] = p.location || null;

  const userLocationMap = {};
  for (const u of users) userLocationMap[u._id.toString()] = u.location || null;

  return commands.map((cmd) => {
    const cmdObj = cmd.toObject ? cmd.toObject() : { ...cmd };
    cmdObj.client_location = userLocationMap[cmd.user_id.toString()] || null;
    cmdObj.companies = cmdObj.companies.map((company) => ({
      ...company,
      partner_location: partnerLocationMap[company.partner_id.toString()] || null,
    }));
    return cmdObj;
  });
}

// ── GET /command/delivery  — shared pending pool ───────────────────────────────
commandRouter.get("/delivery", isAuth(), async (req, res) => {
  try {
    const commands = await Command.find({
      assigned_driver_id: null,
      delivery_status:    "pending",
      companies: { $elemMatch: { status: "accepted" } },
    }).sort({ createdAt: -1 });

    const enriched = await enrichWithLocations(commands);
    res.status(200).send({ orders: enriched, msg: "pending delivery pool" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /command/delivery/mine  — this driver's personal orders ───────────────
commandRouter.get("/delivery/mine", isAuth(), async (req, res) => {
  try {
    const driverId = req.user._id;

    const commands = await Command.find({
      assigned_driver_id: driverId,
      delivery_status:    { $in: ["on_the_way", "picked_up", "delivered"] },
    }).sort({ createdAt: -1 });

    const enriched = await enrichWithLocations(commands);
    res.status(200).send({ orders: enriched, msg: "my deliveries" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /command/user-location/:commandId ─────────────────────────────────────
commandRouter.get("/user-location/:commandId", isAuth(), async (req, res) => {
  try {
    const command = await Command.findById(req.params.commandId);
    if (!command) return res.status(404).send({ msg: "command not found" });

    const user = await User.findById(command.user_id).select("location");
    if (!user) return res.status(404).send({ msg: "user not found" });

    res.status(200).send({ location: user.location, msg: "user location" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /command/user/:userId ─────────────────────────────────────────────────
commandRouter.get("/user/:userId", isAuth(), async (req, res) => {
  try {
    const commands = await Command.find({ user_id: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).send({ orders: commands, msg: "user orders" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /command/partner/:partnerId ───────────────────────────────────────────
commandRouter.get("/partner/:partnerId", isAuth(), async (req, res) => {
  try {
    const commands = await Command.find({
      "companies.partner_id": req.params.partnerId,
    });

    const result = commands.map((cmd) => {
      const companyBlock = cmd.companies.find(
        (c) => c.partner_id.toString() === req.params.partnerId
      );
      return {
        command_id:     cmd._id,
        user_id:        cmd.user_id,
        createdAt:      cmd.createdAt,
        payment_method: cmd.payment_method,
        delivery_city:  cmd.delivery_info.city,
        delivery_info:  cmd.delivery_info,
        company:        companyBlock,
      };
    });

    res.status(200).send({ orders: result, msg: "partner orders" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── GET /command/driver/:driverId ─────────────────────────────────────────────
commandRouter.get("/driver/:driverId", isAuth(), async (req, res) => {
  try {
    const commands = await Command.find({ assigned_driver_id: req.params.driverId });
    res.status(200).send({ orders: commands, msg: "driver orders" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /command/accept/:commandId/:partnerId ─────────────────────────────────
commandRouter.put("/accept/:commandId/:partnerId", isAuth(), async (req, res) => {
  try {
    const { itemDecisions } = req.body;

    const command = await Command.findById(req.params.commandId);
    if (!command) return res.status(404).send({ msg: "command not found" });

    const companyBlock = command.companies.find(
      (c) => c.partner_id.toString() === req.params.partnerId
    );
    if (!companyBlock) return res.status(404).send({ msg: "company block not found" });

    if (companyBlock.status === "accepted") {
      return res.status(200).send({ msg: "order already accepted", driversNotified: 0 });
    }

    const decisionsMap = {};
    if (itemDecisions && itemDecisions.length > 0) {
      for (const d of itemDecisions) {
        decisionsMap[d.itemId] = d;
      }
    }

    const rejectedItems = [];
    let newSubtotal = 0;
    let newCommissionTotal = 0;

    for (const item of companyBlock.items) {
      const decision = decisionsMap[item._id.toString()];

      if (decision && decision.status === "rejected") {
        item.item_status = "rejected";
        item.item_rejection_reason = decision.reason || "";
        rejectedItems.push({
          name:   item.product_name,
          reason: decision.reason || "No reason provided",
        });
      } else {
        item.item_status = "accepted";
        newSubtotal        += item.subtotal;
        newCommissionTotal += item.commission_amount;
      }
    }

    const allRejected = companyBlock.items.every(
      (i) => i.item_status === "rejected"
    );

    if (allRejected) {
      companyBlock.status = "rejected";
      await command.save();

      await Notification.create({
        recipient_id: command.user_id,
        message: `Your order from ${companyBlock.company_name} has been fully rejected by the partner.`,
        command_id: command._id,
      });

      return res.status(200).send({
        msg: "all items rejected — order block rejected",
        driversNotified: 0,
      });
    }

    companyBlock.company_subtotal = parseFloat(newSubtotal.toFixed(3));
    companyBlock.commission_total = parseFloat(newCommissionTotal.toFixed(3));
    companyBlock.partner_receives = parseFloat(
      (newSubtotal - newCommissionTotal).toFixed(3)
    );
    companyBlock.platform_total_revenue = parseFloat(
      (newCommissionTotal + companyBlock.platform_delivery_cut).toFixed(3)
    );

    let newGrandTotal = 0;
    for (const company of command.companies) {
      if (company.partner_id.toString() === req.params.partnerId) {
        newGrandTotal += companyBlock.company_subtotal + companyBlock.delivery_fee;
      } else {
        newGrandTotal += company.company_subtotal + company.delivery_fee;
      }
    }
    command.grand_total = parseFloat(newGrandTotal.toFixed(3));

    companyBlock.rejected_items = companyBlock.items
      .filter((i) => i.item_status === "rejected")
      .map((i) => ({
        product_id:            i.product_id,
        product_name:          i.product_name,
        price:                 i.price,
        quantity:              i.quantity,
        img:                   i.img,
        color:                 i.color,
        size:                  i.size,
        description:           i.description,
        subtotal:              i.subtotal,
        commission_amount:     i.commission_amount,
        item_rejection_reason: i.item_rejection_reason,
      }));

    companyBlock.items = companyBlock.items.filter(
      (i) => i.item_status !== "rejected"
    );

    companyBlock.status = "accepted";
    await command.save();

    let notifMessage = `Your order from ${companyBlock.company_name} has been accepted.`;
    if (rejectedItems.length > 0) {
      const rejectedList = rejectedItems
        .map((r) => `• ${r.name}: ${r.reason}`)
        .join("\n");
      notifMessage += `\n\nHowever, the following items were rejected:\n${rejectedList}`;
    }

    await Notification.create({
      recipient_id: command.user_id,
      message:      notifMessage,
      command_id:   command._id,
    });

    const availableDrivers = await User.find({
      user_category:  "delivery",
      driver_status:  "available",
      account_status: "approved",
    });

    let notifiedCount = 0;
    for (const driver of availableDrivers) {
      const alreadyNotified = await Notification.findOne({
        recipient_id: driver._id,
        command_id:   command._id,
        message:      "A new delivery order is available. Be the first to claim it!",
      });
      if (!alreadyNotified) {
        await Notification.create({
          recipient_id: driver._id,
          message:      "A new delivery order is available. Be the first to claim it!",
          command_id:   command._id,
        });
        notifiedCount++;
      }
    }

    res.status(200).send({ msg: "order accepted", driversNotified: notifiedCount });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /command/reject/:commandId/:partnerId ─────────────────────────────────
commandRouter.put("/reject/:commandId/:partnerId", isAuth(), async (req, res) => {
  try {
    const { reason } = req.body;
    const command = await Command.findById(req.params.commandId);
    if (!command) return res.status(404).send({ msg: "command not found" });

    await Command.updateOne(
      { _id: req.params.commandId, "companies.partner_id": req.params.partnerId },
      { $set: { "companies.$.status": "rejected" } }
    );

    await Notification.create({
      recipient_id: command.user_id,
      message: `Your order has been rejected. Reason: ${reason || "No reason provided"}`,
      command_id: command._id,
    });

    res.status(200).send({ msg: "order rejected" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /command/ontheway/:commandId ──────────────────────────────────────────
commandRouter.put("/ontheway/:commandId", isAuth(), async (req, res) => {
  try {
    const driverId = req.user._id;

    const command = await Command.findOneAndUpdate(
      {
        _id:                req.params.commandId,
        assigned_driver_id: null,
        delivery_status:    "pending",
      },
      {
        $set: {
          assigned_driver_id:              driverId,
          delivery_status:                 "on_the_way",
          "companies.$[].delivery_status": "on_the_way",
        },
      },
      { new: true }
    );

    if (!command) {
      return res.status(409).send({ msg: "Order already claimed by another driver" });
    }

    await User.findByIdAndUpdate(driverId, { $set: { driver_status: "busy" } });

    for (const company of command.companies) {
      if (company.status === "accepted") {
        await Notification.create({
          recipient_id: company.partner_id,
          message:      "A delivery driver is on the way to pick up the order from you.",
          command_id:   command._id,
        });
      }
    }

    await Notification.create({
      recipient_id: command.user_id,
      message:      "A driver has claimed your order and is on the way to the partner!",
      command_id:   command._id,
    });

    res.status(200).send({ msg: "on the way", command });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /command/pickup/:commandId ────────────────────────────────────────────
commandRouter.put("/pickup/:commandId", isAuth(), async (req, res) => {
  try {
    const driverId = req.user._id;

    const command = await Command.findOneAndUpdate(
      {
        _id:                req.params.commandId,
        assigned_driver_id: driverId,
        delivery_status:    "on_the_way",
      },
      {
        $set: {
          delivery_status:                 "picked_up",
          "companies.$[].delivery_status": "picked_up",
        },
      },
      { new: true }
    );

    if (!command) {
      return res.status(404).send({ msg: "Command not found or not yours" });
    }

    await Notification.create({
      recipient_id: command.user_id,
      message:      "Your order has been picked up and is on the way to you!",
      command_id:   command._id,
    });

    res.status(200).send({ msg: "order picked up", command });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /command/delivered/:commandId ─────────────────────────────────────────
commandRouter.put("/delivered/:commandId", isAuth(), async (req, res) => {
  try {
    const driverId = req.user._id;

    const command = await Command.findOne({
      _id:                req.params.commandId,
      assigned_driver_id: driverId,
      delivery_status:    "picked_up",
    });

    if (!command) {
      return res.status(404).send({ msg: "Command not found or not yours" });
    }

    // ── Deduct stock only for non-food categories ─────────────────────────────
    for (const companyBlock of command.companies) {
      if (companyBlock.status !== "accepted") continue;

      // ── Food partners control availability manually — skip entirely ──────────
      if (companyBlock.category?.toLowerCase() === "food") continue;

      for (const item of companyBlock.items) {
        const product = await Product.findById(item.product_id);
        if (!product) continue;

        const isClothes =
          product.category === "clothes" ||
          (product.colorVariants && product.colorVariants.length > 0);

        if (isClothes && item.color && item.size) {
          const variantIndex = product.colorVariants.findIndex(
            (v) => v.color === item.color
          );
          if (variantIndex !== -1) {
            const sizeIndex = product.colorVariants[variantIndex].sizes.findIndex(
              (s) => s.size === item.size
            );
            if (sizeIndex !== -1) {
              const newStock = Math.max(
                0,
                product.colorVariants[variantIndex].sizes[sizeIndex].stock - item.quantity
              );
              await Product.updateOne(
                { _id: product._id },
                {
                  $set: {
                    [`colorVariants.${variantIndex}.sizes.${sizeIndex}.stock`]: newStock,
                  },
                }
              );
            }
          }
        } else {
          const newStock = Math.max(0, (product.quantity_stock || 0) - item.quantity);
          await Product.updateOne(
            { _id: product._id },
            {
              $set: {
                quantity_stock: newStock,
                ...(newStock === 0 && { availability: false }),
              },
            }
          );
        }
      }
    }

    // ── Mark whole command as delivered ───────────────────────────────────────
    await Command.updateOne(
      { _id: command._id },
      {
        $set: {
          delivery_status:                 "delivered",
          "companies.$[].delivery_status": "delivered",
        },
      }
    );

    // ── Free up the driver ────────────────────────────────────────────────────
    await User.findByIdAndUpdate(driverId, { $set: { driver_status: "available" } });

    // ── Notify client + all accepted partners ─────────────────────────────────
    await Notification.create({
      recipient_id: command.user_id,
      message:      "Your order has been delivered successfully! 🎉",
      command_id:   command._id,
    });

    for (const company of command.companies) {
      if (company.status === "accepted") {
        await Notification.create({
          recipient_id: company.partner_id,
          message:      "Order has been delivered successfully to the customer.",
          command_id:   command._id,
        });
      }
    }

    res.status(200).send({ msg: "order delivered" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── DELETE /command/all/:partnerId/:status ────────────────────────────────────
commandRouter.delete("/all/:partnerId/:status", isAuth(), async (req, res) => {
  try {
    const { partnerId, status } = req.params;

    if (status === "pending") {
      return res.status(400).send({ msg: "Cannot delete pending orders" });
    }

    await Command.deleteMany({
      "companies.partner_id": partnerId,
      "companies.status":     status,
    });

    res.status(200).send({ msg: `All ${status} orders deleted` });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── DELETE /command/bulk/deletable ────────────────────────────────────────────
commandRouter.delete("/bulk/deletable", isAuth(), async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Command.find({ user_id: userId });

    const toDelete = orders.filter((order) =>
      order.companies.every(
        (c) => c.delivery_status === "delivered" || c.status === "rejected"
      )
    );

    const ids = toDelete.map((o) => o._id);
    await Command.deleteMany({ _id: { $in: ids } });

    res.status(200).send({ msg: `${ids.length} orders deleted` });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── DELETE /command/:commandId ────────────────────────────────────────────────
commandRouter.delete("/:commandId", isAuth(), async (req, res) => {
  try {
    const command = await Command.findById(req.params.commandId);
    if (!command) return res.status(404).send({ msg: "command not found" });

    if (command.user_id.toString() !== req.user._id.toString()) {
      return res.status(403).send({ msg: "not your order" });
    }

    const deletable = command.companies.every(
      (c) => c.delivery_status === "delivered" || c.status === "rejected"
    );

    if (!deletable) {
      return res.status(400).send({ msg: "Order cannot be deleted yet" });
    }

    await Command.findByIdAndDelete(req.params.commandId);
    res.status(200).send({ msg: "order deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

module.exports = commandRouter;