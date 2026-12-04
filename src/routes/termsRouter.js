const express = require("express");
const { getTerms } = require("../controllers/pagesController");
const termsRouter = express.Router();

termsRouter.get("/", getTerms);

module.exports = {
    termsRouter
}