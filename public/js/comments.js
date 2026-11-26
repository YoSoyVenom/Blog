import { loadPost, renderSinglePost,  } from "./posts.js";
import { loadComments } from "./home.js";
import { renderComments } from "./home.js";
import { openModalComments } from "./home.js";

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