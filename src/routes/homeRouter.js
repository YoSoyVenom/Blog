const express = require("express");
const homeRouter = express.Router();
const { loadHome } = require("../controllers/pagesController");
const { loadUserData } = require("../controllers/userController")
const { requireAuth } = require("../middleware/authMiddleware");

homeRouter.get("/", loadHome);
homeRouter.get("/me", requireAuth, loadUserData);

module.exports = {
    homeRouter
};