const express = require("express");
const privacyRouter = express.Router();

const { getPrivacy } = require("../controllers/pagesController");

privacyRouter.get("/", getPrivacy);

module.exports = {
    privacyRouter
}