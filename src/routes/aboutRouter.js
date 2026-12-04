const express = require("express");
const { getAbout } = require("../controllers/pagesController");
const aboutRouter = express.Router();

aboutRouter.get("/", getAbout);

module.exports = {
    aboutRouter
}