// Variables para menu desplegable.
const menuToggle = document.querySelector('.encabezado__desplegar');
const menuList = document.querySelector('.encabezado__navegacion');

// Válida que el elemento html menuToggle exista.
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        menuList.classList.toggle('encabezado__lista--visible');
    });
}

// Función intermedia a la validación de sesión.
export async function requestWithAuth() {
    // Llamado a la función de validación de sesión.
    const refreshed = await fetchWithAuth();
    // Válida la respuesta a la función.
    if (refreshed) {
        // Devuelve que la función se cumplió con éxito.
        return true;
    }
    // Redirige a iniciar sesión si no hay sesión.
    window.location.href = "/login";
}

// Función de validación de sesión.
export async function fetchWithAuth() {
    const response = await fetch("/refresh", {
        method: "POST",
        credentials: "include"
    });

    return response.ok;
}

// Función que copia datos en el portapapeles.
export async function copyToClipboard(shareData) {
    try {
        // Se copia en el portapapeles del dispositivo.
        await navigator.clipboard.writeText(shareData);
        console.log('Texto guardado en el portapapeles');
    } catch (err) {
        console.error('Error al copiar:', err);
    }
}