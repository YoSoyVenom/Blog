// Importación del módulo path.
const { getDataProfile, getProfilePosts } = require("../services/profileService");

// Función que obtiene los datos de perfil.
async function loadDataProfile(req, res) {
    try {
        // ID del usuario.
        const userId = req.user.id;

        // Obtener los datos de perfil.
        const userData = await getDataProfile(userId);

        // Devuelve los datos de perfil.
        return res.status(200).json(userData);

    } catch (error) {
        // Manejo de error.
        return res.status(500).json(error.message);
    }
}

// Función que obtiene los posts del perfil.
async function loadPostsProfile(req, res) {
    try {
        // ID del usuario.
        const userId = req.user.id;

        // Obtener los posts del perfil.
        const userPosts = await getProfilePosts(userId);
        
        // Devuelve los posts del usuario.
        return res.status(200).json(userPosts);
    } catch (error) {
        // Manejo de error.
        return res.status(500).json(error.message);
    }
}

// Exportación de las funciones.
module.exports = {
    loadDataProfile,
    loadPostsProfile
}