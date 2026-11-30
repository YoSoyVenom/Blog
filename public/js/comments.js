import { requestWithAuth } from "./base.js";
import { loadPost, renderSinglePost  } from "./posts.js";

// Variables global.
let currentPostId = null;
let replyingToCommentId = null;
let expandedCommentId = null;

// Elemento html de la ventana modal.
const modalComments = document.getElementById("main__modal");
// Elemento html que guarda el post en la ventana modal.
const postContainer = document.getElementById("post__container");
// Elemento html que contiene los comentarios.
const commentsFeed = document.getElementById("comments__feed");
// Elemento html que cierra la ventana modal.
const btnCloseModal = document.getElementById("btn-close");

// Elemento que muestra la información del comentario al que se responde.
const replyInfo = document.querySelector(".comment__reply-info");
// Botón de cancelar para los comentarios.
const replyCancelBtn = document.getElementById("comment__reply-cancel");
// Nombre de usuario cuando se esta respondiendo.
const replyUsername = document.getElementById("reply-username");

// Elemento html que tiene el contenido del comentario.
const textoComentario = document.getElementById("texto_comentario");

// Elemento html que envía la petición al BackEnd para crear un comentario.
const commentSend = document.getElementById("comment__send");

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
}

// Función que cierra la ventana modal.
btnCloseModal.addEventListener("click", () => {
    // Agrega la clase que coloca display: flex;
    modalComments.classList.add("main__modal-close");
    // Modifica la variable global de currentPostId.
    currentPostId = null;
});

// Función que refresca los comentarios después de alguna acción.
export async function refreshComments() {
    // Llamado a función que obtiene los comentarios.
    const comments = await loadComments(currentPostId);
    // Llamado a función que renderiza los comentarios.
    renderComments(comments);
}

// Función que renderiza los comentarios.
export function renderComments(comments) {
    try {

        // Borra el contenido del contenedor de posts.
        commentsFeed.innerHTML = "";

        // Bucle que itera los datos y renderiza los datos en html.
        for (const comment of comments) {
            // LLamado a la función que renderiza el post. 
            renderComment(commentsFeed, comment);
        }
    } catch (error) {
        console.error(error);
    }
}

export function renderComment(container, comment) {
    // Objeto que almacena la fecha.
    const fecha = new Date(comment.created_at);
    // Formato más sencillo a la fecha.
    const fechaFormateada = fecha.toLocaleString("es-CO", {
        dateStyle: "short",
        timeStyle: "short"
    });
    // Elemento html que contiene la información y sus propiedades.
    const newThread = document.createElement("div");
    newThread.className = "comment__thread";
    // Le agrega datos al elemento html.
    newThread.innerHTML = `
        <article class="comment__card" data-comment-id="${comment.comment_id}">
            <div class="comment-card__photo-wrapper">
                <span class="material-symbols-outlined comment-card__photo" aria-label="Foto de usuario">account_circle</span>
            </div>

            <div class="comment-card__content">
                <div class="comment-card__info">
                    <h2 class="comment-card__name">${comment.username}</h2>

                    <time class="comment-card__date" datetime="${comment.created_at}">${fechaFormateada}</time>

                </div>

                <p class="comment-card__message">${comment.content}</p>

                <footer class="comment-card__footer-actions">
                    <button class="comment-card__action-btn btn-action" data-action="reply">Responder</button>
                    <button class="comment-card__action-btn btn-action" id="btn-action__like" data-action="like">
                        <!-- Validación para agregar la clase para dar un color específico al botón -->
                        <span class="material-symbols-outlined like__symbol ${comment.is_liked ? "like__symbol-active" : ""}">favorite</span>
                        <!-- Número de likes -->
                        <p class="comment-card__like">${comment.total_likes}</p>
                    </button>
                    <!-- Validación para agregar el boton delete -->
                    ${comment.can_delete ? `
                        <button class="post-card__action-btn btn-action" data-action="delete">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    ` : ""
                    }
                </footer>
                <button class="comment-card__action-btn btn-action" data-action="answers">Ver respuestas</button>
            </div>
        </article>

        <div class="comment-thread__answers"></div>
    `;
    // Agrega el elemento html al contenedor de posts.
    container.appendChild(newThread);
}

// Función que valida las acciones en el post de la ventana modal.
export async function refreshModalPost(postId){
    // Valida que el post actual sea igual al post sobre el que se trabaja en posts.js
    if(currentPostId !== postId){
        return;
    }

    // Carga el post.
    const post = await loadPost(postId);
    // Renderiza el post.
    renderSinglePost(postContainer, post);
}

// Función que maneja las acciones dentro de la ventana modal.
export async function handleModalActions(e) {
    // Obtiene el botón sobre el que se hizo click.
    const btnAction = e.target.closest(".btn-action");

    // Valida que se haya hecho click sobre un botón de acción.
    if (!btnAction) return;

    // Obtiene la tarjeta del comentario.
    const commentCard = e.target.closest(".comment__card");

    // Valida que exista la tarjeta del comentario.
    if (!commentCard) return;

    // Obtiene el identificador del comentario.
    const commentId = Number(commentCard.dataset.commentId);

    // Obtiene el tipo de acción.
    const action = btnAction.dataset.action;

    // Ejecuta la acción correspondiente.
    switch (action) {
        case "reply":
            // LLamado a función que manejar el boton de responder.
            handleCommentAnswer(commentId);
            break;

        case "like":
            // Llamado a la función que maneja dar like.
            await handleCommentLike(commentId);
            if (expandedCommentId) {
                // Recarga los comentarios si son respuestas de otro.
                return await handleCommentAnswers(expandedCommentId);
            }
            // Llamado a la función que refresca los comentarios en la ventana modal.
            await refreshComments();
            break;

        case "delete":
            console.log(commentId)
            await handleCommentDelete(commentId);
            break;

        case "answers":
            await handleCommentAnswers(commentId);
            break;
        default:
            console.log("Acción no reconocida");
    }
}

// Función que maneja la respuesta a un comentario.
function handleCommentAnswer(commentId) {
    // Buscar el hilo del comentario.
    const thread = document
        .querySelector(`[data-comment-id="${commentId}"]`)
        .closest(".comment__thread");
    // Contenedor que contiene el nombre de usuario.
    const usernameContainer = thread.querySelector(".comment-card__name");
    // Remueve la clase que oculta a la respuesta.
    replyInfo.classList.remove("hidden");
    // Obtiene y agrega el nombre de usuario al contenedor de usuario en la respuesta.
    replyUsername.textContent = usernameContainer.textContent.trim();
    // Actualiza la variable replyingToCommentId.
    replyingToCommentId = commentId;
    // Activa el textarea para escribir.
    textoComentario.focus();

}

// Elemento para limpiar la publicación.
replyCancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    // Vacia el contenido de la publicación.
    textoComentario.value = "";
    // Quitar la visualización de la información de respuesta.
    replyInfo.classList.add("hidden");
});

// Función que maneja un like dado a un comentario.
async function handleCommentLike(commentId) {
    const url = `/comments/${commentId}/like`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include"
        });

        const data = await response.json();

        if (response.status === 401) {
            // Llamado a función base que válida la sesión del usuario.
            await requestWithAuth();
            // Llamar nuevamente la función si se puedo autenticar.
            return handleCommentLike(commentId);
        } else if (response.status == 404) {
            console.log(data.message);
        }
    } catch (error) {
        console.log(data.message);
    }
}

// Función que manejaja eliminación de comentarios.
async function handleCommentDelete(commentId) {
    const url = "/comments";

    const credenciales = {
        commentId: commentId
    }

    try {
        const response = await fetch(url, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(credenciales)
        });

        const data = await response.json();

        if (response.ok) {
            return refreshComments();
        } else if (response.status === 401) {
            // Llamado a función base que válida la sesión del usuario.
            await requestWithAuth();
            // Vuelve a llamar la función.
            return handleCommentDelete(commentId);
        } else if (response.status === 404) {
            console.log(data.message);
        }
    } catch (error) {
        console.error(data.message);
    }
}

// Función que maneja la carga de respuestas.
async function handleCommentAnswers(commentId) {
    // Actualización de variable global.
    expandedCommentId = commentId;
    // Llamado a función que carga las respuestas del comentario.
    const replies = await loadReplies(commentId);

    // Buscar el hilo del comentario.
    const thread = document
        .querySelector(`[data-comment-id="${commentId}"]`)
        .closest(".comment__thread");

    // Obtener el contenedor de respuestas
    const answersContainer = thread.querySelector(".comment-thread__answers");
    answersContainer.style.display = "flex";

    answersContainer.innerHTML = "";

    for (const reply of replies) {
        renderComment(answersContainer, reply);
    }
}

// Función que carga las respuestas de un comentario.
async function loadReplies(commentId) {
    const url = `/comments/${commentId}/answers`;

    try {
        const response = await fetch(url, {
            method: "GET"
        });

        const answers = await response.json();

        if (response.ok) {
            // Retorna un objeto con las respuestas.
            return answers;
        } else if (response.status === 401) {
            // Llamado a función base que válida la sesión del usuario.
            await requestWithAuth();
            // Nuevo llamado a la función si se pudo autenticar.
            return loadReplies(commentId);
        }
    } catch (error) {
        console.error(error);
    }
}

commentSend.addEventListener("click", createComment);

// Función que hace la petición de crear un comentario.
async function createComment(e) {
    // Previene que se recargue la página.
    e.preventDefault();
    const url = "/comments";
    // Datos que necesita el BackEnd para crear la publicación.
    const credenciales = {
        postId: currentPostId,
        content: textoComentario.value
    };

    // Validación para saber si se el comentario es una respuesta a otro comentario.
    if (replyingToCommentId) {
        // Agrega el comentario al que se responde.
        credenciales.parentCommentId = replyingToCommentId;
    }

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
            // Borra el contenido del elemento html que tiene el contenido del comentario.
            textoComentario.value = "";
            if (replyingToCommentId) {
                // Llamado a la función que carga las respuestas.
                return await handleCommentAnswers(replyingToCommentId);
            }

            // Llamado a la función que carga los comentarios.
            await refreshComments();
            return;
        }

        const data = await response.json();
        console.error(data.message);

    } catch (error) {
        console.error(error);
    }
}