const express = require("express");
const refreshRouter = express.Router();
const { checkRefreshCookie } = require("../middleware/checkRefreshCookie");
const { refreshController } = require("../controllers/authController");

refreshRouter.post("/", checkRefreshCookie, refreshController);

module.exports = {
    refreshRouter
}