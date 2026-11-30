document.addEventListener("DOMContentLoaded", async () => {
    const fechaInput = document.getElementById("gasto-fecha");
    const regNacimiento = document.getElementById("reg-nacimiento");
    const hoyObj = new Date();
    const hoyStr = `${hoyObj.getFullYear()}-${String(hoyObj.getMonth() + 1).padStart(2, "0")}-${String(hoyObj.getDate()).padStart(2, "0")}`;

    // Fecha máxima para tener al menos 14 años cumplidos hoy
    const fechaMax14 = new Date(hoyObj.getFullYear() - 14, hoyObj.getMonth(), hoyObj.getDate());
    const max14Str = `${fechaMax14.getFullYear()}-${String(fechaMax14.getMonth() + 1).padStart(2, "0")}-${String(fechaMax14.getDate()).padStart(2, "0")}`;

    if (fechaInput) { fechaInput.setAttribute("max", hoyStr); fechaInput.setAttribute("min", "1900-01-01"); }
    if (regNacimiento) { regNacimiento.setAttribute("max", max14Str); regNacimiento.setAttribute("min", "1900-01-01"); }

    const msgBox = document.getElementById("msg-box");
    function mostrarMensaje(texto, tipo = "error") {
        if (!msgBox) return;
        msgBox.textContent = texto;
        msgBox.className = `msg-box ${tipo}`;
        msgBox.classList.remove("hidden");
        setTimeout(() => msgBox.classList.add("hidden"), 4000);
    }
    function ocultarMensaje() { if (msgBox) msgBox.classList.add("hidden"); }

    // Validación estricta de email: sin espacios, usuario + @ + dominio + extensión (>= 2 letras, ej: .com, .org, .com.ar)
    function esEmailValido(email) {
        if (!email || /\s/.test(email)) return false;
        const regexEmailEstricto = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
        return regexEmailEstricto.test(email);
    }

    // Cálculo exacto de edad en años cumplidos
    function calcularEdadExacta(fechaNacimientoStr) {
        const partes = fechaNacimientoStr.split("-");
        if (partes.length !== 3) return -1;
        const anioNac = parseInt(partes[0], 10);
        const mesNac = parseInt(partes[1], 10) - 1;
        const diaNac = parseInt(partes[2], 10);
        if (isNaN(anioNac) || isNaN(mesNac) || isNaN(diaNac)) return -1;

        const hoy = new Date();
        let edad = hoy.getFullYear() - anioNac;
        const difMes = hoy.getMonth() - mesNac;
        if (difMes < 0 || (difMes === 0 && hoy.getDate() < diaNac)) {
            edad--;
        }
        return edad;
    }

    const themeBtn = document.getElementById("theme-toggle");
    if ((localStorage.getItem("sgg_theme") || "light") === "dark") {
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

    const temaGuardado = localStorage.getItem("sgg_color_theme");
    if (temaGuardado && temaGuardado !== "pink") document.body.classList.add(`theme-${temaGuardado}`);
    document.querySelectorAll(".color-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const selectedTheme = btn.getAttribute("data-color");
            document.body.classList.remove("theme-purple", "theme-blue", "theme-mint", "theme-bw");
            if (selectedTheme !== "pink") document.body.classList.add(`theme-${selectedTheme}`);
            localStorage.setItem("sgg_color_theme", selectedTheme);
            if (typeof renderizarGrafico === "function") renderizarGrafico();
        });
    });

    document.querySelectorAll(".btn-toggle-pass").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.getAttribute("data-target"));
            if (!input) return;
            const mostrar = input.type === "password";
            input.type = mostrar ? "text" : "password";
            btn.innerHTML = mostrar
                ? `<svg class="eye-icon" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
                : `<svg class="eye-icon" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        });
    });

    const authView = document.getElementById("auth-view");
    const panelView = document.getElementById("panel-view");
    const formLogin = document.getElementById("form-login");
    const formRegister = document.getElementById("form-register");
    const formRecover = document.getElementById("form-recover");
    const btnLogout = document.getElementById("btn-logout");

    function mostrarVistaAuth(vista) {
        ocultarMensaje();
        [formLogin, formRegister, formRecover].forEach(f => f && f.classList.add("hidden"));
        if (vista === "login" && formLogin) formLogin.classList.remove("hidden");
        if (vista === "register" && formRegister) formRegister.classList.remove("hidden");
        if (vista === "recover" && formRecover) formRecover.classList.remove("hidden");
    }

    [["go-to-register", "register"], ["go-to-login-from-reg", "login"], ["go-to-recover", "recover"], ["go-to-login-from-rec", "login"]].forEach(([id, vista]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", e => { e.preventDefault(); mostrarVistaAuth(vista); });
    });

    const regPassInput = document.getElementById("reg-password");
    const regexSimbolo = /[^a-zA-Z0-9\s]/;
    function actualizarRequisito(id, esValido) {
        const item = document.getElementById(id);
        if (!item) return;
        const icon = item.querySelector(".heart-icon");
        item.classList.toggle("valid", esValido);
        if (icon) icon.textContent = esValido ? "♥" : "♡";
    }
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

    let dbLista = false;
    try { await inicializarBaseDeDatos(); dbLista = true; } catch (error) { console.error("Error SQLite:", error); }

    if (formRegister) {
        formRegister.addEventListener("submit", async e => {
            e.preventDefault();
            if (!dbLista) return mostrarMensaje("⚠️ Base de datos no disponible.");

            const nombre = document.getElementById("reg-nombre").value.trim();
            const apellido = document.getElementById("reg-apellido").value.trim();
            const nacimiento = document.getElementById("reg-nacimiento").value;
            const emailCrudo = document.getElementById("reg-email").value;
            const email = emailCrudo.trim().toLowerCase();
            const pass = document.getElementById("reg-password").value.trim();
            const confirmPass = document.getElementById("reg-confirm-password").value.trim();
            const pregunta = document.getElementById("reg-pregunta").value.trim();

            if (!nombre || !apellido || !nacimiento || !email || !pass || !confirmPass || !pregunta) {
                return mostrarMensaje("⚠️ Completa todos los campos del registro.");
            }

            // Validación de fecha y edad mínima de 14 años
            const anioNac = parseInt(nacimiento.split("-")[0], 10);
            if (isNaN(anioNac) || anioNac < 1900 || nacimiento > hoyStr) {
                return mostrarMensaje("⚠️ Ingresa una fecha de nacimiento válida.");
            }
            const edadUsuario = calcularEdadExacta(nacimiento);
            if (edadUsuario < 14) {
                return mostrarMensaje("⚠️ Registro rechazado: debes tener al menos 14 años para registrarte.");
            }

            // Validación estricta de email (sin espacios ni errores de dominio)
            if (/\s/.test(emailCrudo.trim()) || !esEmailValido(email)) {
                return mostrarMensaje("⚠️ Ingresa un correo electrónico válido (ej: usuario@dominio.com o .com.ar, sin espacios).");
            }

            if (pass.length < 8 || !/\d/.test(pass) || !/[A-Z]/.test(pass) || !/[a-z]/.test(pass) || !regexSimbolo.test(pass)) {
                return mostrarMensaje("⚠️ La contraseña requiere 8 caracteres, mayúscula, minúscula, número y símbolo.");
            }
            if (pass !== confirmPass) return mostrarMensaje("⚠️ Las contraseñas no coinciden.");
            if (existeEmailSQL(email)) return mostrarMensaje("⚠️ El correo ya está registrado.");

            const bin = await registrarUsuarioSQL({ email, pass, nombre, apellido, nacimiento, pregunta });
            await respaldarSQLiteEnNube(email, bin);
            mostrarMensaje("¡Cuenta registrada con éxito! 🎀 Inicia sesión.", "success");
            formRegister.reset();
            ["req-length", "req-number", "req-upper", "req-lower", "req-symbol"].forEach(id => actualizarRequisito(id, false));
            mostrarVistaAuth("login");
        });
    }

    let intentosFallidosLogin = 0;
    let loginBloqueado = false;
    const btnLoginSubmit = formLogin ? formLogin.querySelector('button[type="submit"]') : null;
    if (formLogin) {
        formLogin.addEventListener("submit", async e => {
            e.preventDefault();
            if (loginBloqueado) return;
            if (!dbLista) return mostrarMensaje("⚠️ Base de datos no disponible.");
            const emailCrudo = document.getElementById("login-email").value;
            const email = emailCrudo.trim().toLowerCase();
            const pass = document.getElementById("login-password").value.trim();
            if (/\s/.test(emailCrudo.trim()) || !esEmailValido(email)) {
                return mostrarMensaje("⚠️ Ingresa un correo electrónico válido (sin espacios y con dominio válido).");
            }
            if (!existeEmailSQL(email)) await restaurarSQLiteDesdeNube(email);

            const userValido = buscarUsuarioPorCredencialesSQL(email, pass);
            if (userValido) {
                intentosFallidosLogin = 0;
                await guardarSesionSQL(userValido.email);
                formLogin.reset();
                ocultarMensaje();
                verificarSesion();
            } else {
                intentosFallidosLogin++;
                if (intentosFallidosLogin >= 3) {
                    loginBloqueado = true;
                    if (btnLoginSubmit) { btnLoginSubmit.disabled = true; btnLoginSubmit.textContent = "BLOQUEADO (30s) 🔒"; }
                    mostrarMensaje("🔒 Demasiados intentos fallidos. Bloqueado por 30 segundos.");
                    setTimeout(() => {
                        intentosFallidosLogin = 0; loginBloqueado = false;
                        if (btnLoginSubmit) { btnLoginSubmit.disabled = false; btnLoginSubmit.textContent = "INGRESAR 🎀"; }
                        ocultarMensaje();
                    }, 30000);
                } else {
                    mostrarMensaje(`⚠️ Credenciales incorrectas. Te quedan ${3 - intentosFallidosLogin} intento(s).`);
                }
            }
        });
    }

    if (formRecover) {
        formRecover.addEventListener("submit", async e => {
            e.preventDefault();
            if (!dbLista) return;
            const emailCrudo = document.getElementById("rec-email").value;
            const email = emailCrudo.trim().toLowerCase();
            const pregunta = document.getElementById("rec-pregunta").value.trim();
            const newPass = document.getElementById("rec-new-password").value.trim();
            if (/\s/.test(emailCrudo.trim()) || !esEmailValido(email)) {
                return mostrarMensaje("⚠️ Ingresa un correo electrónico válido (sin espacios y con dominio válido).");
            }
            if (newPass.length < 6 || !/\d/.test(newPass)) return mostrarMensaje("⚠️ La contraseña debe tener al menos 6 caracteres y 1 número.");

            const res = await actualizarPasswordSQL(email, pregunta, newPass);
            if (res.ok) {
                const bin = await persistirCambiosLocales();
                await respaldarSQLiteEnNube(email, bin);
                mostrarMensaje("¡Contraseña actualizada! 🎀 Inicia sesión.", "success");
                formRecover.reset();
                mostrarVistaAuth("login");
            } else { mostrarMensaje(`⚠️ ${res.error}`); }
        });
    }

    const inputAvatar = document.getElementById("input-avatar");
    if (inputAvatar) {
        inputAvatar.addEventListener("change", async e => {
            const usuarioActivo = obtenerUsuarioActivoSQL();
            const file = e.target.files[0];
            if (!usuarioActivo || !file) return;
            const avatarImg = document.getElementById("profile-avatar-img");
            if (avatarImg) avatarImg.src = URL.createObjectURL(file);
            try {
                const urlAvatar = await subirComprobanteAPI(file);
                const bin = await actualizarPerfilSQL(usuarioActivo.email, "avatar_url", urlAvatar);
                if (avatarImg) avatarImg.src = urlAvatar;
                await respaldarSQLiteEnNube(usuarioActivo.email, bin);
            } catch (err) {}
        });
    }

    const btnEditNickname = document.getElementById("btn-edit-nickname");
    const nicknameDisplay = document.getElementById("user-nickname-display");
    const modalNickname = document.getElementById("modal-nickname");
    const inputNewNickname = document.getElementById("input-new-nickname");
    const btnSaveNickname = document.getElementById("btn-save-nickname");
    const btnCancelNickname = document.getElementById("btn-cancel-nickname");

    if (btnEditNickname) btnEditNickname.addEventListener("click", () => {
        const u = obtenerUsuarioActivoSQL();
        if (!u) return;
        if (inputNewNickname) inputNewNickname.value = u.nickname || u.nombre || "";
        if (modalNickname) modalNickname.classList.remove("hidden");
    });
    if (btnCancelNickname) btnCancelNickname.addEventListener("click", () => modalNickname && modalNickname.classList.add("hidden"));
    if (btnSaveNickname) btnSaveNickname.addEventListener("click", async () => {
        const u = obtenerUsuarioActivoSQL();
        if (!u) return;
        const nuevoNick = inputNewNickname.value.trim();
        if (!nuevoNick) return mostrarMensaje("⚠️ Ingresa un apodo válido.");
        const bin = await actualizarPerfilSQL(u.email, "nickname",
