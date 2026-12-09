const path = require("path");

// Función que carga la página principal.
function loadHome(req, res) {
    // Se sirve el archivo home que es el archivo html principal.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "home.html" ));
}

// Función sirve el perfil.
function loadProfile(req, res) {
    // Sirve el archivo de perfil.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "profile.html" ));
}

// Función que sirve el login.
function loadLogin(req, res) {
    // Sirve el archivo de login.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "login.html"));
}

// Función que carga el register.
function loadRegister(req, res) {
    // Sirve el archivo de register.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "register.html"));
}


// Función que carga la página de privacidad.
function getPrivacy(req, res) {
    // Se sirve el archivo privacy.html.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "privacy.html" ));
}

// Función que carga la página de términos.
function getTerms(req, res) {
    // Se sirve el archivo terms.html.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "terms.html" ));
}

// Función que carga la página de about us.
function getAbout(req, res) {
    // Se sirve el archivo about.html.
    res.sendFile(path.join(__dirname, "..", "..", "public", "views", "about.html" ));
}

module.exports = {
    getPrivacy,
    getTerms, 
    getAbout,
    loadHome, 
    loadProfile, 
    loadLogin,
    loadRegister
}