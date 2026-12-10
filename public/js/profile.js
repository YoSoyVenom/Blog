import { requestWithAuth } from "./base.js";
import { handlePostActions, configurePosts, renderPosts } from "./posts.js";
import { handleModalActions } from "./comments.js";

// Obtener los elementos HTML.
const usernameObject = document.getElementById("username__field");
const emailObject = document.getElementById("email__field");
const myBioObject = document.getElementById("main-mybio");

// Contenedor de publicaciones.
const postsFeed = document.getElementById("main__posts");
// Elemento html que guarda el post en la ventana modal.
const postContainer = document.getElementById("post__container");
// Elemento html que contiene los comentarios.
const commentsFeed = document.getElementById("comments__feed");

// Función que despliega los datos del usuario.
async function displayProfileInfo() {
    // Obtiene el id del perfil del usuario.
    const userId = getUserIdFromUrl();
    // URL a donde hacer la petición.
    const url = `/profile/data/${userId}`;

    try {
        // Hace la petición.
        const response = await fetch(url, {
            method: "GET",
            credentials: "include"
        });

        // Transforma la información obtenida del BackEnd.
        const data = await response.json();

        if (response.ok) {
            // Muestra el nombre de usuario en el html.
            usernameObject.innerText = data[0].username;
            // Muestra el email en el html.
            emailObject.innerText = data[0].email;
            // Muestra la biografia en el html.
            myBioObject.innerText = data[0].bio;
        } else if (response.status === 401) {
            // Función que válida que el usuario tenga sesión.
            await requestWithAuth();
            // Recursión de displayUserInfo.
            return displayProfileInfo();
        }

    }
    catch (error) {
        // Manejo de error.
        console.error(error);
    }
}

// Función que carga los posts.
async function loadProfilePosts() {
    // Obtiene el id del perfil del usuario.
    const userId = getUserIdFromUrl();
    // URL a dónde debe hacer la petición.
    const url = `/profile/posts/${userId}`;

    try {
        // Solicitud al BackEnd.
        const response = await fetch(url, {
            method: "GET"
        });

        // Datos que se puedan leer.
        const userPosts = await response.json();
        
        if (userPosts.length === 0) {
            console.log("No hay publicaciones");
            return;
        }

        // Renderizar los posts .
        renderPosts(postsFeed,userPosts);

    } catch (error) {
        // Manejo de error.
        console.log(error);
    }
}

function getUserIdFromUrl() {
    return window.location.pathname.split("/").pop();
}

// Maneja las acciones que se realicen en un post.
postsFeed.addEventListener("click", handlePostActions);
// Captura cualquier evento click sobre un boton con la clase btn-action en la ventana modal.
postContainer.addEventListener("click", handlePostActions);

// Captura cualquier evento click sobre un boton con la clase btn-action.
commentsFeed.addEventListener("click", handleModalActions);

// Inicia los datos de la página.
document.addEventListener("DOMContentLoaded", initProfile);

// Función que inicializa la página.
async function initProfile() {
    // Llamado a función que carga los datos de usuario.
    await displayProfileInfo();
    // Llamado a función que funciona en posts.js.
    configurePosts({
        refreshPosts: loadProfilePosts
    });
    // Llamado a función que carga los posts.
    await loadProfilePosts();
}


// FALTA HACER ALGO REAL CUANDO NO HAY PUBLICACIONES Y HACER FUNCIONAL LA INTERACCIÓN DE LOS POSTS.