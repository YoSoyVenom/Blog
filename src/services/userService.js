const pool = require("../config/db_config");

//Funciones de Búsqueda.

async function findUserByEmail (email) {
    const query = `
        SELECT user_id, password_hash 
        FROM users 
        WHERE email = $1
    `;

    const result = await pool.query(query, [email]);

    if (result.rows.length === 0) return null;

    return result.rows[0];
}

async function findUserById(id) {
    const query = `
        SELECT username, user_id FROM users 
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) return null;

    return result.rows[0];
}

// Funciones de Registro.

async function createUser(userData) {
    const query = `
        INSERT INTO users (username, email, password_hash, bio) 
        VALUES ($1, $2, $3, $4) 
        RETURNING user_id
    `;
    
    const result = await pool.query(query, [
        userData.username, 
        userData.email, 
        userData.password_hash, 
        userData.bio
    ]);

    return result.rows[0].user_id;
}

// Función que obtiene los datos del perfil de la base de datos.
async function getDataProfile(userId) {
    // Query para obtener los datos de la base de datos.
    const query = `
        SELECT username, email, bio FROM users 
        WHERE user_id = $1;
    `;
    // Resultados de la base de datos.
    const result = await pool.query(query, [userId]);

    // Retorna las filas obtenidas de la base de datos.
    return result.rows;
}

// Función que obtiene las recomendaciones.
async function getRecommendations(userId) {
    // Query para la DB.
    const query = `
        SELECT 
            u.user_id,
            u.username,
            COUNT(l.like_id) AS total_likes
        FROM users u
        JOIN posts p
            ON u.user_id = p.user_id
        LEFT JOIN likes l
            ON p.post_id = l.post_id
        WHERE u.user_id != $1
        GROUP BY
            u.user_id,
            u.username
        ORDER BY total_likes DESC
        LIMIT 3;
    `;

    const result = await pool.query(query, [userId]);

    // Retorna las recomendaciones.
    return result.rows;
}

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    getDataProfile,
    getRecommendations
}