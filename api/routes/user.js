const express = require("express");
const User = require("../models/User");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const standardTypes = require("../standardTypes");
const Type = require("../models/type");
const Command = require("../models/command");
const {
  loginRules,
  registerRules,
  validation,
} = require("../middleware/validator");
const isAuth = require("../middleware/passport");

// register
router.post("/register", registerRules(), validation, async (req, res) => {
  const {
    name,
    email,
    password,
    phone_number,
    adresse,
    code_postal,
    city,
    user_category,
    category,
    img_company,
    company_name,
    company_type,
    availability,
    social_contact,
    account_status,
    cin,
    driver_status,
  } = req.body;
  try {
    const searchedUser = await User.findOne({ email });
    if (searchedUser) {
      return res.status(400).send({ msg: "email already exist" });
    }

    const newUser = new User({
      name,
      email,
      password,
      phone_number,
      adresse,
      code_postal,
      city,
      user_category,
      category,
      img_company,
      company_name,
      company_type: company_type || [],
      availability,
      social_contact,
      // drivers always start as pending, others use what was sent
      account_status: user_category === "delivery" ? "pending" : account_status,
      cin: cin || null,
      driver_status: "offline", // always start offline regardless of input
    });

    const salt = 10;
    const genSalt = await bcrypt.genSalt(salt);
    const hashedPassword = await bcrypt.hash(password, genSalt);
    newUser.password = hashedPassword;

    const newUserToken = await newUser.save();
    const payload = {
      _id: newUser._id,
      name: newUserToken.name,
    };
    const token = await jwt.sign(payload, process.env.SecretOrKey, {
      expiresIn: 3600,
    });

    res.status(200).send({ newUserToken, msg: "user is saved", token: `bearer ${token}` });
  } catch (error) {
    res.status(500).send({ msg: error.message || "Server error" });
    console.log(error);
  }
});

// login
router.post("/login", loginRules(), validation, async (req, res) => {
  const { email, password } = req.body;
  try {
    const searchedUser = await User.findOne({ email });
    if (!searchedUser) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    // Block pending/rejected drivers from logging in
    if (
      searchedUser.user_category === "delivery" &&
      searchedUser.account_status !== "approved"
    ) {
      const msg =
        searchedUser.account_status === "pending"
          ? "Your account is pending approval. Please wait for the delivery company to approve you."
          : "Your account has been rejected. Please contact support.";
      return res.status(403).send({ msg });
    }

    const match = await bcrypt.compare(password, searchedUser.password);
    if (!match) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const payload = {
      _id: searchedUser._id,
      name: searchedUser.name,
    };
    const token = await jwt.sign(payload, process.env.SecretOrKey, {
      expiresIn: 3600,
    });

    res.status(200).send({ user: searchedUser, msg: "success", token: `bearer ${token}` });
  } catch (error) {
    res.status(500).send({ msg: "Can not get the user" });
  }
});

// logout — set driver offline
router.put("/logout/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (user && user.user_category === "delivery") {
      await User.findByIdAndUpdate(req.params.userId, {
        $set: { driver_status: "offline" },
      });
    }
    res.send({ msg: "logged out" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// ── PUT /user/driver-status/:userId ──────────────────────────────────────────
// Driver toggles their own status between available and offline (not allowed when busy)
router.put("/driver-status/:userId", isAuth(), async (req, res) => {
  try {
    const { driver_status } = req.body;

    if (!["available", "offline"].includes(driver_status)) {
      return res.status(400).send({ msg: "Invalid status. Only 'available' or 'offline' allowed." });
    }

    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).send({ msg: "User not found" });

    // Prevent status change if currently busy (on a delivery)
    if (user.driver_status === "busy") {
      return res.status(403).send({ msg: "Cannot change status while on a delivery." });
    }

    await User.findByIdAndUpdate(req.params.userId, {
      $set: { driver_status },
    });

    res.send({ msg: `Status updated to ${driver_status}`, driver_status });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

router.get("/current", isAuth(), (req, res) => {
  res.status(200).send({ user: req.user });
});

// add user
router.post("/add", async (req, res) => {
  try {
    let newuser = new User(req.body);
    let result = await newuser.save();
    res.send({ user: result, msg: "user is added" });
  } catch (error) {
    console.log(error);
  }
});

// PUT save user GPS location
router.put("/location/:userId", isAuth(), async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (lat == null || lng == null) {
      return res.status(400).send({ msg: "lat and lng are required" });
    }

    const activeDelivery = await Command.findOne({
      user_id: req.params.userId,
      "companies.delivery_status": "picked_up",
    });

    if (activeDelivery) {
      return res.status(403).send({
        msg: "Cannot change location while a delivery is on the way to you",
      });
    }

    await User.findByIdAndUpdate(req.params.userId, {
      $set: { location: { lat, lng } },
    });

    res.send({ msg: "location updated", location: { lat, lng } });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// get all users
router.get("/", async (req, res) => {
  try {
    let result = await User.find();
    res.send({ users: result, msg: "all users" });
  } catch (error) {
    console.log(error);
  }
});

// delete all
router.delete("/all", async (req, res) => {
  try {
    await User.deleteMany({});
    res.send({ msg: "all users deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// get user by company name
router.get("/company/:companyName", async (req, res) => {
  try {
    let result = await User.findOne({ name: req.params.companyName });
    res.send({ user: result, msg: "user found" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// get partners by category
router.get("/category/:categoryName", async (req, res) => {
  try {
    let result = await User.find({
      category: req.params.categoryName,
      user_category: "partner",
      account_status: "approved",
    });
    res.send({ users: result, msg: "partners by category" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// get all partners
router.get("/partners", async (req, res) => {
  try {
    let result = await User.find({ user_category: "partner" });
    res.send({ users: result, msg: "all partners" });
  } catch (error) {
    console.log(error);
  }
});

// get all delivery companies
router.get("/delivery-companies", async (req, res) => {
  try {
    const companies = await User.find({ user_category: "delivery_company" });
    res.send({ companies, msg: "delivery companies" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});
// GET /user/driver-location/:commandId — user tracks their driver
router.get("/driver-location/:commandId", isAuth(), async (req, res) => {
  try {
    const command = await Command.findById(req.params.commandId);
    if (!command) return res.status(404).send({ msg: "command not found" });

    // Only the order's owner can track
    if (command.user_id.toString() !== req.user._id.toString()) {
      return res.status(403).send({ msg: "not your order" });
    }

    if (!command.assigned_driver_id) {
      return res.status(404).send({ msg: "no driver assigned yet" });
    }

    if (command.delivery_status !== "picked_up") {
      return res.status(400).send({ msg: "tracking only available after pickup" });
    }

    const driver = await User.findById(command.assigned_driver_id).select("name phone_number location");
    if (!driver) return res.status(404).send({ msg: "driver not found" });

    res.send({
      driver: {
        name: driver.name,
        phone_number: driver.phone_number,
        location: driver.location,
      },
      delivery_status: command.delivery_status,
      delivery_info: command.delivery_info,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});
// get ALL drivers belonging to this delivery company
router.get("/drivers/company/:companyId", async (req, res) => {
  try {
    const drivers = await User.find({
      user_category: "delivery",
      company_id: req.params.companyId,
    });
    res.send({ drivers, msg: "drivers" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// get PENDING drivers for a delivery company
router.get("/drivers/pending/:companyId", async (req, res) => {
  try {
    const drivers = await User.find({
      user_category: "delivery",
      account_status: "pending",
      company_id: req.params.companyId,
    });
    res.send({ drivers, msg: "pending drivers" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// approve a driver
router.put("/drivers/approve/:id", async (req, res) => {
  try {
    const driver = await User.findById(req.params.id);
    if (!driver) return res.status(404).send({ msg: "driver not found" });
    await User.findByIdAndUpdate(req.params.id, {
      $set: { account_status: "approved" },
    });
    res.send({ msg: "driver approved" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// reject a driver
router.put("/drivers/reject/:id", async (req, res) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).send({ msg: "user not found" });
    await User.findByIdAndUpdate(req.params.id, {
      $set: { account_status: "rejected" },
    });
    res.send({ msg: "user rejected" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// approve partner — must be BEFORE /:id
router.put("/approve/:id", async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);
    if (!partner) {
      return res.status(404).send({ msg: "partner not found" });
    }

    await User.findByIdAndUpdate(
      { _id: req.params.id },
      { $set: { account_status: "approved" } }
    );

    const partnerCategory = partner.category;
    const partnerCompanyTypes = partner.company_type;

    if (standardTypes[partnerCategory]) {
      for (const companyType of partnerCompanyTypes) {
        if (standardTypes[partnerCategory][companyType]) {
          const typesToCreate = standardTypes[partnerCategory][companyType];
          for (const typeName of typesToCreate) {
            await Type.create({
              type_name: typeName,
              name_company: partner.name,
              partner_id: partner._id,
            });
          }
        }
      }
    }

    res.send({ msg: "partner approved and types created" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// edit user — must be AFTER all specific PUT routes
router.put("/:id", isAuth(), async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    await User.findByIdAndUpdate(
      { _id: req.params.id },
      { $set: { ...updateData } }
    );
    res.send({ msg: "user edited" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// find user by id
router.get("/:id", async (req, res) => {
  try {
    let result = await User.findById(req.params.id);
    res.send({ user: result, msg: "one user" });
  } catch (error) {
    console.log(error);
  }
});

// delete user
router.delete("/:id", async (req, res) => {
  try {
    let result = await User.findByIdAndDelete(req.params.id);
    res.send({ msg: "user deleted" });
  } catch (error) {
    console.log(error);
  }
});

module.exports = router;