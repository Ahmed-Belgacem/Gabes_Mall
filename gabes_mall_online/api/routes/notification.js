const express = require("express");
const notificationRouter = express.Router();
const Notification = require("../models/notification");
const isAuth = require("../middleware/passport");

// GET all notifications for logged in user
notificationRouter.get("/", isAuth(), async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient_id: req.user._id,
    }).sort({ createdAt: -1 });
    res.status(200).send({ notifications, msg: "notifications fetched" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});



// DELETE ALL notifications for logged-in user
notificationRouter.delete("/deleteall", isAuth(), async (req, res) => {
  try {
    await Notification.deleteMany({ recipient_id: req.user._id });
    res.status(200).send({ msg: "all notifications deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});


// DELETE single notification
notificationRouter.delete("/:id", isAuth(), async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.status(200).send({ msg: "notification deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});



// MARK single notification as read
notificationRouter.put("/read/:id", isAuth(), async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $set: { is_read: true },
    });
    res.status(200).send({ msg: "notification marked as read" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

// MARK ALL as read
notificationRouter.put("/readall", isAuth(), async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient_id: req.user._id, is_read: false },
      { $set: { is_read: true } }
    );
    res.status(200).send({ msg: "all notifications marked as read" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "server error" });
  }
});

module.exports = notificationRouter;