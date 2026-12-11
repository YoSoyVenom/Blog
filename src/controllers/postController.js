const { findLike, deleteLike, createLike } = require("../services/likesService");
const { createPost, getPosts, deletePost, getContentPost, getPost, getProfilePosts, getTrendingPosts, searchPosts } = require("../services/postsService");

async function createPostController(req, res) {
    try {
        const userId = req.user.id;
        const content = req.body.content;

        await createPost(userId, content);

        res.status(201).json({ message: "POST_CREATED" });
    } catch (error) {
        if (error.code == "23503") {
            return res.status(401).json({ message: "INVALID_CREDENTIALS" });
        }
        return res.status(500).json({ message: error.message });
    }
}

async function getPostsController(req, res) {
    try {
        const userId = req.user.id;
        const posts = await getPosts(userId);

        return res.status(200).json(posts);
    } catch (error) {
        return res.status(500).json(error.message);
    }
}

async function deletePostController(req, res) {
    try {
        const userId = req.user.id;
        const postId = req.body.post_id;

        const deleted = await deletePost(userId, postId);

        if (!deleted) {
            return res.status(404).json({ message: "POST_NOT_FOUND" });
        }

        return res.status(200).json({ message: "SUCCESSFUL_DELETE" });

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: error.message });
    }
}

async function toggleLikeController(req, res) {
    try {

        const userId = req.user.id;
        const postId = Number(req.params.post_id);

        const isLiked = await findLike(userId, postId);

        if (!isLiked) {
            await createLike(userId, postId);
            return res.status(200).json({ message: "LIKE_CREATED", liked: true });
        }

        await deleteLike(userId, postId);

        return res.status(200).json({ message: "LIKE_DELETED", liked: false});

    } catch (error) {

        if (error.code == "23503") {
            return res.status(404).json({ message: "POST_NOT_FOUND" });
        }

        return res.status(500).json({ message: error.message });
    }
}

async function sharePostController(req, res) {
    try {
        const postId = Number(req.params.post_id);

        const contentText = await getContentPost(postId);

        return res.status(200).json({ content_text: contentText });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

async function getPostController(req, res) {
    try {
        const userId = req.user.id;
        const postId = req.params.post_id;

        const post = await getPost(userId, postId);

        return res.status(200).json( post );
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// Controller que responde al FrontEnd.
async function getTrendingController(req, res) {
    try {
        // Llamado a función service que carga las tendencias.
        const trendings = await getTrendingPosts();

        // Respuesta al FrontEnd.
        return res.status(200).json(trendings);
    } catch (error) {
        // Manejo de errores.
        return res.status(500).json({ message: error.message });
    }
}

// Función que obtiene los posts del perfil.
async function loadPostsProfile(req, res) {
    try {
        // ID del usuario.
        const userId = req.user.id;
        const profileUserId = req.params.userId;

        // Obtener los posts del perfil.
        const userPosts = await getProfilePosts(userId, profileUserId);
        
        // Devuelve los posts del usuario.
        return res.status(200).json(userPosts);
    } catch (error) {
        // Manejo de error.
        return res.status(500).json(error.message);
    }
}

// Función que obtiene las publicaciones encontradas.
async function searchControllerPosts(req, res) {
    try {
        // Datos necesarios.
        const userId = req.user.id;
        const searchText = req.query.text;

        // Resultados de búsqueda.
        const searchResults = await searchPosts(searchText, userId);

        // Respuesta al FrontEnd.
        return res.status(200).json(searchResults);
    } catch (error) {
        // Manejo de errores.
        return res.status(500).json({ message: error.message });
    }
}

module.exports = {
    createPostController,
    getPostsController,
    deletePostController,
    toggleLikeController,
    sharePostController,
    getPostController,
    getTrendingController,
    loadPostsProfile,
    searchControllerPosts
}