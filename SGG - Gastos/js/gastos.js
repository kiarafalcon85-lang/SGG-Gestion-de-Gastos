document.addEventListener("DOMContentLoaded", async () => {
    const fechaInput = document.getElementById("gasto-fecha");
    const regNacimiento = document.getElementById("reg-nacimiento");

    const hoyObj = new Date();
    const anio = hoyObj.getFullYear();
    const mes = String(hoyObj.getMonth() + 1).padStart(2, "0");
    const dia = String(hoyObj.getDate()).padStart(2, "0");
    const hoyStr = `${anio}-${mes}-${dia}`;

    if (fechaInput) {
        fechaInput.setAttribute("max", hoyStr);
        fechaInput.setAttribute("min", "1900-01-01");
    }
    if (regNacimiento) {
        regNacimiento.setAttribute("max", hoyStr);
        regNacimiento.setAttribute("min", "1900-01-01");
    }

    const msgBox = document.getElementById("msg-box");

    function mostrarMensaje(texto, tipo = "error") {
        if (!msgBox) return;
        msgBox.textContent = texto;
        msgBox.className = `msg-box ${tipo}`;
        msgBox.classList.remove("hidden");

        setTimeout(() => {
            msgBox.classList.add("hidden");
        }, 4000);
    }

    function ocultarMensaje() {
        if (msgBox) msgBox.classList.add("hidden");
    }

    function esEmailValido(email) {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    }

    // MODO OSCURO / CLARO
    const themeBtn = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("sgg_theme") || "light";

    if (savedTheme === "dark") {
        document.body.classList.replace("light-mode", "dark-mode");
        if (themeBtn) themeBtn.textContent = "☀️ Modo Claro";
    }

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            if (document.body.classList.contains("light-mode")) {
                document.body.classList.replace("light-mode", "dark-mode");
                localStorage.setItem("sgg_theme", "dark");
                themeBtn.textContent = "☀️ Modo Claro";
            } else {
                document.body.classList.replace("dark-mode", "light-mode");
                localStorage.setItem("sgg_theme", "light");
                themeBtn.textContent = "🌙 Modo Oscuro";
            }
            if (typeof renderizarGrafico === "function") renderizarGrafico();
        });
    }

    // PALETA PASTEL
    const colorBtns = document.querySelectorAll(".color-btn");
    const temaGuardado = localStorage.getItem("sgg_color_theme");
    if (temaGuardado && temaGuardado !== "pink") {
        document.body.classList.add(`theme-${temaGuardado}`);
    }

    colorBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const selectedTheme = btn.getAttribute("data-color");
            document.body.classList.remove("theme-purple", "theme-blue", "theme-mint", "theme-bw");
            if (selectedTheme !== "pink") {
                document.body.classList.add(`theme-${selectedTheme}`);
            }
            localStorage.setItem("sgg_color_theme", selectedTheme);
            if (typeof renderizarGrafico === "function") renderizarGrafico();
        });
    });

    // VER / OCULTAR CONTRASEÑA
    document.querySelectorAll(".btn-toggle-pass").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const input = document.getElementById(targetId);
            if (!input) return;
            if (input.type === "password") {
                input.type = "text";
                btn.innerHTML = `<svg class="eye-icon" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
            } else {
                input.type = "password";
                btn.innerHTML = `<svg class="eye-icon" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
            }
        });
    });

    // NAVEGACIÓN AUTH
    const authView = document.getElementById("auth-view");
    const panelView = document.getElementById("panel-view");
    const formLogin = document.getElementById("form-login");
    const formRegister = document.getElementById("form-register");
    const formRecover = document.getElementById("form-recover");

    const goToRegister = document.getElementById("go-to-register");
    const goToLoginFromReg = document.getElementById("go-to-login-from-reg");
    const goToRecover = document.getElementById("go-to-recover");
    const goToLoginFromRec = document.getElementById("go-to-login-from-rec");
    const btnLogout = document.getElementById("btn-logout");

    function mostrarVistaAuth(vista) {
        ocultarMensaje();
        if (formLogin) formLogin.classList.add("hidden");
        if (formRegister) formRegister.classList.add("hidden");
        if (formRecover) formRecover.classList.add("hidden");
        if (vista === "login" && formLogin) formLogin.classList.remove("hidden");
        if (vista === "register" && formRegister) formRegister.classList.remove("hidden");
        if (vista === "recover" && formRecover) formRecover.classList.remove("hidden");
    }

    if (goToRegister) goToRegister.addEventListener("click", (e) => { e.preventDefault(); mostrarVistaAuth("register"); });
    if (goToLoginFromReg) goToLoginFromReg.addEventListener("click", (e) => { e.preventDefault(); mostrarVistaAuth("login"); });
    if (goToRecover) goToRecover.addEventListener("click", (e) => { e.preventDefault(); mostrarVistaAuth("recover"); });
    if (goToLoginFromRec) goToLoginFromRec.addEventListener("click", (e) => { e.preventDefault(); mostrarVistaAuth("login"); });

    // VALIDACIÓN DINÁMICA DE CONTRASEÑA CON CORAZONES (Mínimo 8 caracteres + 1 símbolo)
    const regPassInput = document.getElementById("reg-password");
    const regexSimbolo = /[^a-zA-Z0-9\s]/;

    if (regPassInput) {
        regPassInput.addEventListener("input", () => {
            const val = regPassInput.value;
            actualizarRequisito("req-length", val.length >= 8);
            actualizarRequisito("req-number", /\d/.test(val));
            actualizarRequisito("req-upper", /[A-Z]/.test(val));
            actualizarRequisito("req-lower", /[a-z]/.test(val));
            actualizarRequisito("req-symbol", regexSimbolo.test(val));
        });
    }

    function actualizarRequisito(id, esValido) {
        const item = document.getElementById(id);
        if (!item) return;
        const icon = item.querySelector(".heart-icon");
        if (esValido) {
            item.classList.add("valid");
            if (icon) icon.textContent = "♥";
        } else {
            item.classList.remove("valid");
            if (icon) icon.textContent = "♡";
        }
    }

    // INICIALIZAR SQLITE WEBASSEMBLY + OPFS
    let dbLista = false;
    try {
        await inicializarBaseDeDatos();
        dbLista = true;
    } catch (error) {
        console.error("Error al iniciar SQLite/OPFS:", error);
        mostrarMensaje("⚠️ Abre el proyecto con Live Server para habilitar SQLite y OPFS.");
    }

    // REGISTRO (Mínimo 8 caracteres + 1 símbolo)
    if (formRegister) {
        formRegister.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!dbLista) {
                mostrarMensaje("⚠️ Base de datos no disponible en este entorno.");
                return;
            }

            const nombre = document.getElementById("reg-nombre").value.trim();
            const apellido = document.getElementById("reg-apellido").value.trim();
            const nacimiento = document.getElementById("reg-nacimiento").value;
            const email = document.getElementById("reg-email").value.trim().toLowerCase();
            const pass = document.getElementById("reg-password").value.trim();
            const confirmPass = document.getElementById("reg-confirm-password").value.trim();
            const pregunta = document.getElementById("reg-pregunta").value.trim();

            if (!nombre || !apellido || !nacimiento || !email || !pass || !confirmPass || !pregunta) {
                mostrarMensaje("⚠️ Por favor completa todos los campos del registro.");
                return;
            }
            const anioNac = parseInt(nacimiento.split("-")[0], 10);
            if (isNaN(anioNac) || anioNac < 1900 || nacimiento > hoyStr) {
                mostrarMensaje("⚠️ Ingrese una fecha de nacimiento válida (entre 1900 y hoy).");
                return;
            }
            if (!esEmailValido(email)) {
                mostrarMensaje("⚠️ Ingrese un correo electrónico válido.");
                return;
            }
            if (pass.length < 8 || !/\d/.test(pass) || !/[A-Z]/.test(pass) || !/[a-z]/.test(pass) || !regexSimbolo.test
