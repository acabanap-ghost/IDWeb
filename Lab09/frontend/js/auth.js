// Registrar un nuevo usuario
const formularioRegistro = document.getElementById("formRegistro");

if (formularioRegistro) {

    formularioRegistro.addEventListener("submit", async function(event) {

        event.preventDefault();

        const nombre = document.getElementById("nombre").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const contrasena = document.getElementById("contrasena").value;
        const confirmarContrasena = document.getElementById("confirmarContrasena").value;

        // Comprobar que las contraseñas coincidan
        if (contrasena !== confirmarContrasena) {
            alert("Las contraseñas no coinciden.");
            return;
        }

        const datosUsuario = {
            nombre: nombre,
            correo: correo,
            contrasena: contrasena
        };

        try {

            await apiPost("/auth/register", datosUsuario);

            alert("Usuario registrado correctamente.");

            formularioRegistro.reset();

            window.location.href = "login.html";

        } catch (error) {

            alert("No se pudo registrar el usuario. Inténtalo nuevamente.");
            console.error(error);

        }

    });

}


// Iniciar sesión
const formularioLogin = document.getElementById("formLogin");

if (formularioLogin) {

    formularioLogin.addEventListener("submit", async function(event) {

        event.preventDefault();

        const correo = document.getElementById("correo").value.trim();
        const contrasena = document.getElementById("contrasena").value;

        const datosLogin = {
            correo: correo,
            contrasena: contrasena
        };

        try {

            const respuesta = await apiPost("/auth/login", datosLogin);

            // Guardar la información de la sesión
            if (respuesta.token) {
                localStorage.setItem("token", respuesta.token);
            }

            if (respuesta.usuario) {
                localStorage.setItem("usuario", JSON.stringify(respuesta.usuario));
            }

            alert("Inicio de sesión correcto.");

            window.location.href = "dashboard.html";

        } catch (error) {

            alert("No se pudo iniciar sesión. Verifica tus datos.");
            console.error(error);

        }

    });

}