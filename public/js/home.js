// FUNCIONES BASE.
import { requestWithAuth } from "./base.js";
import { handlePostActions, configurePosts, renderPosts } from "./posts.js";
import { handleModalActions } from "./comments.js";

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

// Elemento html para hacer publicaciones.
const btnPublicar = document.getElementById("main__publicar");
// Elemento html que guarda el contenido de la publicación.
const textoPublicacion = document.getElementById("texto_publicacion");
// Elemento html que borra el contenido del textarea.
const btnCancelar = document.getElementById("main__cancelar");
// Elemento html que contiene los posts.
const postsFeed = document.getElementById("posts-feed");

// Elemento html que guarda el post en la ventana modal.
const postContainer = document.getElementById("post__container");
// Elemento html que contiene los comentarios.
const commentsFeed = document.getElementById("comments__feed");

// Elemento html que contiene a las tendecias.
const listTrendings = document.getElementById("sidebar__list");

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

// Elemento para limpiar la publicación.
btnCancelar.addEventListener("click", (e) => {
    e.preventDefault();
    // Vacia el contenido de la publicación.
    textoPublicacion.value = "";
});

// Captura cualquier evento click sobre un boton con la clase btn-action.
postsFeed.addEventListener("click", handlePostActions);
// Captura cualquier evento click sobre un boton con la clase btn-action en la ventana modal.
postContainer.addEventListener("click", handlePostActions);

// Captura cualquier evento click sobre un boton con la clase btn-action.
commentsFeed.addEventListener("click", handleModalActions);

// Función que carga las tendencias.
async function loadTrending() {
    // URL del BackEnd.
    const url = "/posts/trending";

    try {
        const response = await fetch(url, {
            method: "GET",
        });

        const tendencias = await response.json();

        console.log(tendencias);

        renderTrending(tendencias);
    } catch (error) {
        console.log(error);
    }
}

// Función que renderiza las tendencias.
function renderTrending(tendencias) {
    listTrendings.innerHTML = "";

    for (const tendencia of tendencias) {
        listTrendings.innerHTML += `
            <li class="sidebar__item">
                <button
                    class="sidebar__trend"
                    data-post-id="${tendencia.post_id}">
                    ${tendencia.username} · ${tendencia.total_likes} likes
                </button>
            </li>
        `;
    }
}

// Función que lee los eventos del contenedor de tendencias.
listTrendings.addEventListener("click", (e) => {

    const button = e.target.closest(".sidebar__trend");

    if (!button) return;

    const postId = button.dataset.postId;

    const post = document.querySelector(
        `[data-post-id="${postId}"]`
    );

    if (!post) return;

    post.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    post.classList.add("post-highlight");

    setTimeout(() => {
        post.classList.remove("post-highlight");
    }, 2000);
});

// Funciones que se cargan después de que el html está cargado.
document.addEventListener("DOMContentLoaded", initHome);

// Función que inicializa la página.
async function initHome() {
    // Llamado a función que carga los datos de usuario.
    await displayUserInfo();
    // Llamado a función que funciona en posts.js.
    configurePosts({
        refreshPosts: loadPosts
    });
    // Llamado a función que carga los posts.
    await loadPosts();
    // Llamado a función que carga las tendencias.
    await loadTrending();
}