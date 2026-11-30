// FUNCIONES BASE.
import { requestWithAuth } from "./base.js";
import { renderPosts, handleLike, handleDelete, handleShare } from "./posts.js";
import { handleComments, handleModalActions, refreshModalPost } from "./comments.js";

// VARIABLES

// Variables para el aside.
const aside = document.getElementById("sidebar");
const btnAsideProfile = document.getElementById("btn-profile");
const header = document.getElementById("encabezado");
const headerHeight = header.offsetHeight;

// Elemento html que contiene el nombre de usuario.
const usernameObject = document.getElementById("sidebar__username");

// Elemento html para cerrar sesión en resoluciones grandes.
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
// Elemento html para cerrar sesión en resoluciones pequeñas.
const simboloCerrarSesion = document.getElementById("simbolo-cerrar-sesion");

// Elemento html que guarda el contenido de la publicación.
const textoPublicacion = document.getElementById("texto_publicacion");
// Elemento html para hacer publicaciones.
const btnPublicar = document.getElementById("main__publicar");
// Elemento html que borra el contenido del textarea.
const btnCancelar = document.getElementById("main__cancelar");

// Elemento html que contiene los posts.
const postsFeed = document.getElementById("posts-feed");

// Elemento html que guarda el post en la ventana modal.
const postContainer = document.getElementById("post__container");
// Elemento html que contiene los comentarios.
const commentsFeed = document.getElementById("comments__feed");
// Elemento html que tiene el contenido del comentario.
const textoComentario = document.getElementById("texto_comentario");
// Elemento html que envía la petición al BackEnd para crear un comentario.
const commentSend = document.getElementById("comment__send");

// Elemento que muestra la información del comentario al que se responde.
const replyInfo = document.querySelector(".comment__reply-info");
// Nombre de usuario cuando se esta respondiendo.
const replyUsername = document.getElementById("reply-username");
// Botón de cancelar para los comentarios.
const replyCancelBtn = document.getElementById("comment__reply-cancel");
// Botón para ver el perfil de usuario.
const checkProfile = document.getElementById("sidebar__check-profile");

// Función que ajusta el estilo de acuerdo a la resolución.
function adjustClassByResolution() {
    // Obtiene el ancho de la pantalla del dispositivo usado.
    const anchoVentana = window.innerWidth;
    // Ajusta estilos si el ancho de la pantalla es menor a 768px
    if (anchoVentana < 768) {
        aside.style.top = `${headerHeight}px`;
        aside.style.height = `calc(100dvh - ${headerHeight}px)`;
        btnAsideProfile.style.display = "block";
        btnAsideProfile.addEventListener("click", () => {
            aside.classList.toggle("aside-visible");
        })
    } else {
        aside.style.top = `calc(${headerHeight}px + 20px)`;
        aside.classList.remove("aside-visible");
        btnAsideProfile.style.display = "none";
    }
}

// Ejecución del código
window.addEventListener("resize", adjustClassByResolution);
adjustClassByResolution();

// Mostrar información del usuario.
export async function displayUserInfo() {
    const url = "/home/me";

    try {
        const response = await fetch(url, {
            method: "GET",
            credentials: "include"
        });

        const data = await response.json();

        if (response.ok) {
            // Muestra el nombre de usuario en el html.
            usernameObject.innerText = data.username;
        } else if (response.status === 401) {
            // Función que válida que el usuario tenga sesión.
            await requestWithAuth();
            // Recursión de displayUserInfo.
            return displayUserInfo();
        }

    }
    catch (error) {
        console.error(error);
    }
}

// Eventos para cerrar sesión.
btnCerrarSesion.addEventListener("click", logOut);
simboloCerrarSesion.addEventListener("click", logOut);

// Función que hace la petición para cerrar sesión.
async function logOut() {
    const url = "/logout";

    try {
        const response = await fetch(url, {
            method: "POST",
            credentials: "include"
        });

        if (response.ok) {
            // Redirige a html si la sesión se cierra correctamente.
            window.location.href = "/login";
            return;
        }

        const data = await response.json();
        console.error(data.message);

    } catch (error) {
        console.error(error);
    }
}

// Evento para crear una publicación.
btnPublicar.addEventListener("click", createPost);

// Función para crear una publicación.
async function createPost(e) {
    // Previene que se recargue la página.
    e.preventDefault();
    const url = "/posts";
    // Datos que necesita el BackEnd para crear la publicación.
    const credenciales = {
        content: textoPublicacion.value
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(credenciales)
        });

        if (response.ok) {
            // Borra el contenido del elemento html que tiene el contenido del post.
            textoPublicacion.value = "";
            // Llamado a la función que carga los posts.
            await loadPosts();
            return;
        }

        const data = await response.json();
        console.error(data.message);

    } catch (error) {
        console.error(error);
    }
}

// Función que carga los posts.
async function loadPosts() {
    // URL a donde hacer la petición.
    const url = "/posts";

    try {
        const response = await fetch(url, {
            method: "GET"
        });

        const posts = await response.json();

        // Llamado a la función que renderiza los datos.
        renderPosts(postsFeed, posts);

    } catch (error) {
        console.error(error);
    }
}

// Elemento para limpiar la publicación.
btnCancelar.addEventListener("click", (e) => {
    e.preventDefault();
    // Vacia el contenido de la publicación.
    textoPublicacion.value = "";
});

// Elemento para limpiar la publicación.
replyCancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    // Vacia el contenido de la publicación.
    textoComentario.value = "";
    // Quitar la visualización de la información de respuesta.
    replyInfo.classList.add("hidden");
});

// Captura cualquier evento click sobre un boton con la clase btn-action.
postsFeed.addEventListener("click", handlePostActions);
// Captura cualquier evento click sobre un boton con la clase btn-action en la ventana modal.
postContainer.addEventListener("click", handlePostActions);

// Función que maneja las acciones dentro de un post.
async function handlePostActions(e) {
    // Obtiene el elemento btn-action.
    const btnAction = e.target.closest(".btn-action");
    // Válida que se haya dado click sobre un btn-action.
    if (!btnAction) return;
    // Obtiene el post sobre el que se hizo click.
    const postCard = e.target.closest(".post-card");
    // Obtiene el identificador del post.
    const postId = parseInt(postCard.dataset.postId);
    // Obtiene el nombre de la acción.
    const action = btnAction.dataset.action;
    // Condicional para válidar el tipo de acción.
    switch (action) {
        case "delete":
            // Llamado a función que maneja como se elimina un post.
            await handleDelete(postId);
            // Llamado a la función que carga los posts.
            await loadPosts();
            // Función de comments para validar si se está en una ventana modal.
            await refreshModalPost(postId);
            break;
        case "like":
            // Llamado a función que maneja un like dado a un post.
            await handleLike(postId);
            // Llamado a la función que carga los posts.
            await loadPosts();
            // Función de comments para validar si se está en una ventana modal.
            await refreshModalPost(postId);
            break;
        case "share":
            // Llamado a función que comparte la publicación.
            await handleShare(postId);
            break;
        case "comments":
            // Llamado a función que muestra los comentarios.
            await handleComments(postId);
            break;

        default:
            console.log("Acción no reconocida");
    }
}

// Captura cualquier evento click sobre un boton con la clase btn-action.
commentsFeed.addEventListener("click", handleModalActions);

// Función que carga el perfil del usuario.
checkProfile.addEventListener("click", (e) => {
    // Redirige a la página de perfil.
    window.location.href = "/profile";
})

// Funciones que se cargan después de que el html está cargado.
document.addEventListener("DOMContentLoaded", initHome);

// Función que inicializa la página.
async function initHome() {
    // Llamado a función que carga los datos de usuario.
    await displayUserInfo();
    // Llamado a función que carga los posts.
    await loadPosts();
}