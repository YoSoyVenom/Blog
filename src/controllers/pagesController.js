const path = require("path");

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
    getAbout
}