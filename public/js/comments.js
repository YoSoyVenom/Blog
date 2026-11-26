import { loadPost, renderSinglePost,  } from "./posts.js";
import { renderComments } from "./home.js";
import { openModalComments } from "./home.js";

let currentPostId = null;

// Función que maneja los comentarios.
export async function handleComments(postId) {
    // Actualización a currentPostId.
    currentPostId = postId;
    // LLamado a funciones para obtener los datos.
    const [post, comments] = await Promise.all([
        // Llamado a función que carga el post.
        loadPost(postId),
        // Llamado a función que carga los comentarios.
        loadComments(postId)
    ]);
    // Llamado a la función que renderiza el post.
    renderSinglePost(postContainer, post);
    // Llamado a la función que renderiza los comentarios.
    renderComments(comments);
    // LLamado a la función que abre la ventana modal.
    openModalComments();
}

// Función que carga los comentarios.
export async function loadComments(postId) {
    // URL para hacer la petición con el parámetro de consulta postId.
    const url = `/comments/${postId}`;

    try {
        const response = await fetch(url, {
            method: "GET"
        });

        const comments = await response.json();

        if (response.ok) {
            // Retorna un objeto con los comentarios.
            return comments;
        } else if (response.status === 401) {
            // Llamado a función base que válida la sesión del usuario.
            await requestWithAuth();
            // Nuevo llamado a la función si se pudo autenticar.
            return loadComments(postId);
        }
    } catch (error) {
        console.error(error);
    }
}

// Función que abre la ventana modal.
function openModalComments() {
    // Agrega la clase que coloca display: flex;
    modalComments.classList.remove("main__modal-close");
    // Modifica la variable global de openModal.
    openModal = true;
}

// Función que refresca los comentarios después de alguna acción.
export async function refreshComments() {
    // Llamado a función que obtiene los comentarios.
    const comments = await loadComments(currentPostId);
    // Llamado a función que renderiza los comentarios.
    renderComments(comments);
}