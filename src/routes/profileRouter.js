// Importación de modulos y funciones necesarias.
const express = require("express");
const { loadProfile } = require("../controllers/pagesController");
// Importación de archivos Controller.
const { loadDataProfile } = require("../controllers/userController");
const { loadPostsProfile } = require("../controllers/postController");
// Importación middleware de validación.
const { requireAuth } = require("../middleware/authMiddleware");
// Creación del router.
const profileRouter = express.Router();

// Ruta que sirve la página.
profileRouter.get("/:userId", loadProfile);
// Ruta que carga los datos de la página profile.
profileRouter.get("/data/:userId", requireAuth, loadDataProfile);
// Ruta que carga los posts de la página profile.
profileRouter.get("/posts/:userId", requireAuth, loadPostsProfile);

// Exportación de router.
module.exports = {
    profileRouter
}