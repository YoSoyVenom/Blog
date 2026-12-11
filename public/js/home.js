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
// Elemento html que contiene el id del usuario para ver el perfil.
const checkProfile = document.getElementById("sidebar__check-profile");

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
const listTrendings = document.getElementById("sidebar__list-tendings");
// Elemento html que contiene las recomendaciones.
const listRecommendations = document.getElementById("sidebar__list-recommendations");

// Elemento html que contiene el texto de búsqueda.
const textSearchInput = document.getElementById("texto-busqueda");
// Elemento html que busca la publicación.
const btnSearch = document.getElementById("btn-buscar");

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
            // Agrega el id al boton de ver perfil.
            checkProfile.href = `/profile/${data.userId}`;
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

// Evento para buscar publicaciones.
btnSearch.addEventListener("click", handleSearch);

// Función que maneja la búsqueda.
async function handleSearch(e) {
    // Evita que se recargue la página.
    e.preventDefault();

    // Obtiene el texto de la búsqueda.
    const searchText = textSearchInput.value;

    // Valida que tenga texto.
    if (searchText.lenght == 0) return;

    // LLama a la función que busca la publicación.
    await searchPosts(searchText);
}

// Función que busca las publicaciones.
async function searchPosts(searchText) {
    // URL.
    const url = `/posts/search?text=${encodeURIComponent(searchText)}`;

    try {
        // Respuesta del BackEnd.
        const response = await fetch(url, {
            method: "GET",
            credentials: "include"
        });

        // Obtiene los posts.
        const posts = await response.json();

        if (posts.length !== 0) {
            // Llama a la función que renderiza los posts.
            renderPosts(postsFeed, posts);
            return;
        }

        postsFeed.innerHTML = "";
        // Crea elemento html de mensaje.
        const notFoundMessage = document.createElement("h2");
        // Da mensaje al elemento.
        notFoundMessage.innerText = "No se encontraron coincidencias...";
        // Se agrega al feed.
        postsFeed.appendChild(notFoundMessage);
    } catch (error) {
        // Manejo de errores.
        console.log(error);
    }
}

// Función que recarga el feed después de una búsqueda.
textSearchInput.addEventListener("search", (e) => {
    if (e.target.value === '') {
        // Ejecuta aquí tu función para reiniciar resultados o limpiar la búsqueda
        loadPosts();
    }
});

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

        // Tendencias del feed.
        const tendencias = await response.json();

        // Mostrar las tendecias.
        renderTrending(tendencias);
    } catch (error) {
        // Manejo de error.
        console.log(error);
    }
}

// Función que renderiza las tendencias.
function renderTrending(tendencias) {
    // Limpia el código html.
    listTrendings.innerHTML = "";

    // Agrega las tendencias en orden.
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
    // Función que obtiene el botón al que se le dió click.
    const button = e.target.closest(".sidebar__trend");

    if (!button) return;

    // postID de la tendencia.
    const postId = button.dataset.postId;

    // Selecciona el post del html.
    const post = document.querySelector(
        `[data-post-id="${postId}"]`
    );

    if (!post) return;

    // Va a donde esté el post.
    post.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    // Estilos para que se vea claramente cual es el post tendencia.
    post.classList.add("post-highlight");

    setTimeout(() => {
        post.classList.remove("post-highlight");
    }, 2000);
});

// Función que carga las recomendaciones.
async function loadRecommendations() {
    // URL del BackEnd.
    const url = "/home/recommendations";

    try {
        const response = await fetch(url, {
            method: "GET",
        });

        // Tendencias del feed.
        const recomendaciones = await response.json();

        // Mostrar las tendecias.
        renderRecomendaciones(recomendaciones);
    } catch (error) {
        // Manejo de error.
        console.log(error);
    }
}

// Función que renderiza las recomendaciones.
function renderRecomendaciones(recomendaciones) {
    // Limpia el código html.
    listRecommendations.innerHTML = "";

    // Agrega las tendencias en orden.
    for (const recomendacion of recomendaciones) {
        listRecommendations.innerHTML += `
            <li>
                <button
                    class="sidebar__recommendation"
                    data-user-id="${recomendacion.user_id}">
                    ${recomendacion.username}
                </button>
            </li>
        `;
    }
}

// Función que maneja las acciones en las recomendaciones.
listRecommendations.addEventListener("click", (e) => {
    // Obtiene la recomendación.
    const recomendacion = e.target.closest(".sidebar__recommendation");

    // Si la recomendación no existe.
    if (!recomendacion) return;

    // Id del usuario recomendado.
    const userId = recomendacion.dataset.userId;

    // Si el id no se encuentra.
    if (!userId) return;

    // Redirige al perfil.
    window.location.href =`/profile/${userId}`;
});

// Funciones que se cargan después de que el html está cargado.
document.addEventListener("DOMContentLoaded", initHome);

// Función para refrescar después de una acción en los posts.
async function refreshHome() {
    // Ejecuta todas las funciones.
    await Promise.all([
        loadPosts(),
        loadTrending(),
        loadRecommendations()
    ]);
}

// Función que inicializa la página.
async function initHome() {
    // Llamado a función que carga los datos de usuario.
    await displayUserInfo();
    // Llamado a función que funciona en posts.js.
    configurePosts({
        refreshPosts: refreshHome
    });
    // Llamado a función que carga los posts.
    await loadPosts();
    // Llamado a función que carga las tendencias.
    await loadTrending();
    // Llamado a función que carga las recomendaciones.
    await loadRecommendations();
}