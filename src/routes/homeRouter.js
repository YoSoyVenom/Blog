const express = require("express");
const homeRouter = express.Router();
const { loadHome } = require("../controllers/pagesController");
const { loadUserData, getRecommendationsController } = require("../controllers/userController")
const { requireAuth } = require("../middleware/authMiddleware");

homeRouter.get("/", loadHome);
homeRouter.get("/me", requireAuth, loadUserData);
homeRouter.get("/recommendations", requireAuth, getRecommendationsController);

module.exports = {
    homeRouter
};