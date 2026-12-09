const express = require("express");
const { logOutController } = require("../controllers/authController");
const logOutRouter = express.Router();

logOutRouter.post("/", logOutController);

module.exports = {
    logOutRouter
}