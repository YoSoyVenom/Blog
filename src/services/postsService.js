const pool = require("../config/db_config");

function createPost(userId, content) {
    const query = `
        INSERT INTO posts (user_id, content_text)
        VALUES ($1, $2)
    `;

    return pool.query(query, [userId, content]);
}

async function getPosts(userId) {
    const query = `
        SELECT 
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id,
            COUNT(likes.like_id) AS total_likes,
            CASE 
                WHEN posts.user_id = $1 THEN true
                ELSE false
            END AS can_delete,
            EXISTS (
                SELECT 1 
                FROM likes 
                WHERE likes.post_id = posts.post_id AND likes.user_id = $1
            ) AS is_liked
        FROM posts
        JOIN users ON users.user_id = posts.user_id
        LEFT JOIN likes ON likes.post_id = posts.post_id
        GROUP BY 
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id
        ORDER BY posts.created_at DESC;
    `;

    const result = await pool.query(query, [userId]);

    return result.rows;
}

async function deletePost(userId, postId) {
    console.log(userId)
    const query = `
        DELETE FROM posts
        WHERE user_id = $1 AND post_id = $2
    `;

    const result = await pool.query(query, [userId, postId]);

    return result.rowCount > 0;
}

async function getContentPost(postId) {
    const query = `
        SELECT content_text FROM posts
        WHERE post_id = $1
    `;

    const result = await pool.query(query, [postId]);

    return result.rows[0].content_text;
}

async function getPost(userId, postId) {
    const query = `
        SELECT 
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id,
            COUNT(likes.like_id) AS total_likes,
            EXISTS (
                SELECT 1 
                FROM likes 
                WHERE likes.post_id = posts.post_id AND likes.user_id = $1
            ) AS is_liked
        FROM posts
        JOIN users ON users.user_id = posts.user_id
        LEFT JOIN likes ON likes.post_id = posts.post_id
        WHERE posts.post_id = $2
        GROUP BY 
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id
        ORDER BY posts.created_at DESC;
    `;

    const result = await pool.query(query, [userId, postId]);

    return result.rows[0];
}

// Función que obtiene los posts del usuario.
async function getProfilePosts(userId, profileUserId) {
    // Query para obtener los posts de la base de datos.
    const query = `
        SELECT 
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id,
            COUNT(likes.like_id) AS total_likes,
            (posts.user_id = $1) AS can_delete,
            EXISTS (
                SELECT 1
                FROM likes
                WHERE likes.post_id = posts.post_id
                AND likes.user_id = $1
            ) AS is_liked
        FROM posts
        JOIN users
            ON users.user_id = posts.user_id
        LEFT JOIN likes
            ON likes.post_id = posts.post_id
        WHERE posts.user_id = $2
        GROUP BY
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id
        ORDER BY posts.created_at DESC;
    `;

    // Resultado de realizar la query.
    const result = await pool.query(query, [userId, profileUserId]);

    // Retorna los posts.
    return result.rows;
}

// Service que obtiene las tendencias.
async function getTrendingPosts() {
    // Query para la DB.
    const query = `
        SELECT
            posts.post_id,
            users.username,
            COUNT(likes.like_id) AS total_likes
        FROM posts
        JOIN users
            ON users.user_id = posts.user_id
        LEFT JOIN likes
            ON likes.post_id = posts.post_id
        GROUP BY
            posts.post_id,
            users.username
        ORDER BY total_likes DESC
        LIMIT 3;
    `;

    const result = await pool.query(query);

    // Tendencias.
    return result.rows;
}

// Función que busca las coincidencias de la búsqueda.
async function searchPosts(searchText, userId) {
    // Query para la DB.
    const query = `
        SELECT
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id,
            COUNT(likes.like_id) AS total_likes,
            (posts.user_id = $2) AS can_delete,
            EXISTS (
                SELECT 1
                FROM likes
                WHERE likes.post_id = posts.post_id
                AND likes.user_id = $2
            ) AS is_liked
        FROM posts
        JOIN users
            ON users.user_id = posts.user_id
        LEFT JOIN likes
            ON likes.post_id = posts.post_id
        WHERE
            posts.content_text ILIKE '%' || $1 || '%'
            OR users.username ILIKE '%' || $1 || '%'
        GROUP BY
            posts.post_id,
            posts.content_text,
            posts.created_at,
            users.username,
            posts.user_id
        ORDER BY posts.created_at DESC;
    `;

    // Consulta a la DB.
    const result = await pool.query(query, [searchText, userId]);

    // Retorna lo obtenido.
    return result.rows;
}

module.exports = {
    createPost,
    getPosts,
    deletePost,
    getContentPost,
    getPost,
    getProfilePosts,
    getTrendingPosts,
    searchPosts
}