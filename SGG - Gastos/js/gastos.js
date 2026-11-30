document.addEventListener("DOMContentLoaded", async () => {
    const fechaInput = document.getElementById("gasto-fecha");
    const regNacimiento = document.getElementById("reg-nacimiento");
    const hoyObj = new Date();
    const hoyStr = `${hoyObj.getFullYear()}-${String(hoyObj.getMonth() + 1).padStart(2, "0")}-${String(hoyObj.getDate()).padStart(2, "0")}`;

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

    function esEmailValido(email) {
        if (!email || /\s/.test(email)) return false;
        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(email);
    }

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
        if (difMes < 0 || (difMes === 0 && hoy.getDate() < diaNac)) edad--;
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
            const anioNac = parseInt(nacimiento.split("-")[0], 10);
            if (isNaN(anioNac) || anioNac < 1900 || nacimiento > hoyStr) {
                return mostrarMensaje("⚠️ Ingresa una fecha de nacimiento válida.");
            }
            if (calcularEdadExacta(nacimiento) < 14) {
                return mostrarMensaje("⚠️ Registro rechazado: debes tener al menos 14 años para registrarte.");
            }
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
        const bin = await actualizarPerfilSQL(u.email, "nickname", nuevoNick);
        if (nicknameDisplay) nicknameDisplay.textContent = `${nuevoNick} ♡`;
        if (modalNickname) modalNickname.classList.add("hidden");
        await respaldarSQLiteEnNube(u.email, bin);
    });

    if (btnLogout) btnLogout.addEventListener("click", async () => { await guardarSesionSQL(null); ocultarMensaje(); verificarSesion(); });

    function verificarSesion() {
        if (!dbLista) return;
        const u = obtenerUsuarioActivoSQL();
        if (u && u.email) {
            authView.classList.add("hidden"); panelView.classList.remove("hidden"); btnLogout.classList.remove("hidden");
            document.getElementById("user-firstname-display").textContent = u.nombre || "Usuario";
            document.getElementById("user-lastname-display").textContent = u.apellido || "";
            if (nicknameDisplay) nicknameDisplay.textContent = `${u.nickname || u.nombre} ♡`;
            document.getElementById("profile-avatar-img").src = u.avatar_url || defaultAvatarSvg;
            renderizarDashboard();
        } else {
            authView.classList.remove("hidden"); panelView.classList.add("hidden"); btnLogout.classList.add("hidden");
            mostrarVistaAuth("login");
        }
    }

    let archivoComprobanteSeleccionado = null, urlComprobanteEdicion = null;
    const comprobanteUploadGroup = document.getElementById("comprobante-upload-group");
    const inputComprobanteFoto = document.getElementById("gasto-comprobante-foto");
    const comprobantePreviewBox = document.getElementById("comprobante-preview-box");
    const comprobantePreviewImg = document.getElementById("comprobante-preview-img");
    const btnQuitarFoto = document.getElementById("btn-quitar-foto");

    function limpiarComprobantePreview() {
        archivoComprobanteSeleccionado = null; urlComprobanteEdicion = null;
        if (inputComprobanteFoto) inputComprobanteFoto.value = "";
        if (comprobantePreviewImg) comprobantePreviewImg.src = "";
        if (comprobantePreviewBox) comprobantePreviewBox.classList.add("hidden");
    }
    document.querySelectorAll('input[name="tiene-comprobante"]').forEach(r => r.addEventListener("change", () => {
        if (r.value === "si" && r.checked) comprobanteUploadGroup.classList.remove("hidden");
        else if (r.value === "no" && r.checked) { comprobanteUploadGroup.classList.add("hidden"); limpiarComprobantePreview(); }
    }));
    if (inputComprobanteFoto) inputComprobanteFoto.addEventListener("change", e => {
        const f = e.target.files[0];
        if (f) { archivoComprobanteSeleccionado = f; comprobantePreviewImg.src = URL.createObjectURL(f); comprobantePreviewBox.classList.remove("hidden"); }
    });
    if (btnQuitarFoto) btnQuitarFoto.addEventListener("click", limpiarComprobantePreview);

    const modalComprobante = document.getElementById("modal-comprobante");
    window.verComprobante = id => {
        const mov = obtenerMovimientoPorIdSQL(id);
        if (mov && mov.url_comprobante) { document.getElementById("img-modal-comprobante").src = mov.url_comprobante; modalComprobante.classList.remove("hidden"); }
    };
    const btnCloseComprobante = document.getElementById("btn-close-comprobante");
    if (btnCloseComprobante) btnCloseComprobante.addEventListener("click", () => modalComprobante.classList.add("hidden"));

    let chartDonaCategorias = null, chartBarrasComparativa = null;
    function obtenerPaletaGrafico() {
        const isDark = document.body.classList.contains("dark-mode");
        if (document.body.classList.contains("theme-purple")) return isDark ? ["#ce93d8", "#ba68c8", "#ab47bc", "#9c27b0", "#7b1fa2"] : ["#7b1fa2", "#9c27b0", "#ab47bc", "#ba68c8", "#ce93d8"];
        if (document.body.classList.contains("theme-blue")) return isDark ? ["#90caf9", "#64b5f6", "#42a5f5", "#2196f3", "#1e88e5"] : ["#1565c0", "#1976d2", "#1e88e5", "#2196f3", "#42a5f5"];
        if (document.body.classList.contains("theme-mint")) return isDark ? ["#a5d6a7", "#81c784", "#66bb6a", "#4caf50", "#43a047"] : ["#2e7d32", "#388e3c", "#43a047", "#4caf50", "#66bb6a"];
        if (document.body.classList.contains("theme-bw")) return isDark ? ["#ffffff", "#d4d4d4", "#a3a3a3", "#737373", "#525252"] : ["#212121", "#424242", "#616161", "#757575", "#9e9e9e"];
        return isDark ? ["#f48fb1", "#f06292", "#ec407a", "#e91e63", "#d81b60"] : ["#c2185b", "#d81b60", "#e91e63", "#ec407a", "#f06292"];
    }

    function renderizarGrafico() {
        if (!dbLista) return;
        const u = obtenerUsuarioActivoSQL();
        if (!u || typeof Chart === "undefined") return;
        const textColor = getComputedStyle(document.body).getPropertyValue("--text-primary").trim() || "#801336";
        const colores = obtenerPaletaGrafico();

        const canvasCat = document.getElementById("gastos-chart");
        const emptyMsg = document.getElementById("chart-empty-msg");
        const datosCat = obtenerEgresosPorCategoriaSQL(u.email);
        if (chartDonaCategorias) { chartDonaCategorias.destroy(); chartDonaCategorias = null; }
        if (datosCat.length === 0) {
            canvasCat.parentElement.classList.add("hidden"); emptyMsg.classList.remove("hidden");
        } else {
            canvasCat.parentElement.classList.remove("hidden"); emptyMsg.classList.add("hidden");
            chartDonaCategorias = new Chart(canvasCat, {
                type: "doughnut",
                data: { labels: datosCat.map(d => d.categoria), datasets: [{ data: datosCat.map(d => d.total), backgroundColor: colores, borderWidth: 2 }] },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: textColor } } } }
            });
        }

        const canvasComp = document.getElementById("comparativa-chart");
        const emptyComp = document.getElementById("comparativa-empty-msg");
        const { ingresos, egresos } = obtenerComparativaIngresosEgresosSQL(u.email);
        if (chartBarrasComparativa) { chartBarrasComparativa.destroy(); chartBarrasComparativa = null; }
        if (ingresos === 0 && egresos === 0) {
            canvasComp.parentElement.classList.add("hidden"); emptyComp.classList.remove("hidden");
        } else {
            canvasComp.parentElement.classList.remove("hidden"); emptyComp.classList.add("hidden");
            chartBarrasComparativa = new Chart(canvasComp, {
                type: "bar",
                data: { labels: ["Ingresos", "Egresos"], datasets: [{ label: "Total ($)", data: [ingresos, egresos], backgroundColor: [colores[2] || "#81c784", colores[0] || "#c2185b"], borderRadius: 12 }] },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: textColor } }, y: { beginAtZero: true, ticks: { color: textColor } } } }
            });
        }
    }

    const formGastos = document.getElementById("form-gastos");
    const listaGastos = document.getElementById("lista-gastos");
    const totalMontoDisplay = document.getElementById("total-monto");
    const formTitle = document.getElementById("form-title");
    const btnGuardar = document.getElementById("btn-guardar");
    const btnCancelar = document.getElementById("btn-cancelar");

    function renderizarDashboard() {
        const u = obtenerUsuarioActivoSQL();
        if (!u || !listaGastos) return;
        listaGastos.innerHTML = "";
        obtenerMovimientosActivosSQL(u.email).forEach(item => {
            const esIng = item.tipo_movimiento === "ingreso";
            const compHtml = item.url_comprobante ? `<button type="button" class="btn-ver-comprobante" onclick="verComprobante(${item.id})">Ver Foto 🧾</button>` : `<span class="sin-comprobante-tag">No</span>`;
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${item.fecha}</td><td>${esIng ? "Ingreso" : "Egreso"}</td><td>${item.categoria}</td><td>${item.descripcion}</td><td>${esIng ? "+" : "-"}$${parseFloat(item.monto).toFixed(2)}</td><td class="text-center">${compHtml}</td><td class="text-center"><div class="action-btns"><button type="button" class="btn-edit" onclick="prepararEdicion(${item.id})">Editar ✏️</button><button type="button" class="btn-delete" onclick="eliminarGasto(${item.id})">Eliminar 🎀</button></div></td>`;
            listaGastos.appendChild(tr);
        });
        const { balance } = obtenerComparativaIngresosEgresosSQL(u.email);
        if (totalMontoDisplay) totalMontoDisplay.textContent = `${balance < 0 ? "-" : ""}$${Math.abs(balance).toFixed(2)}`;
        renderizarGrafico();
    }

    function resetearFormulario() {
        if (!formGastos) return;
        formGastos.reset(); document.getElementById("gasto-id").value = ""; limpiarComprobantePreview(); comprobanteUploadGroup.classList.add("hidden");
        if (formTitle) formTitle.textContent = "Registrar Nuevo Movimiento 🎀";
        if (btnGuardar) btnGuardar.textContent = "Guardar Movimiento 🎀";
        if (btnCancelar) btnCancelar.classList.add("hidden");
    }
    if (btnCancelar) btnCancelar.addEventListener("click", resetearFormulario);

    window.prepararEdicion = id => {
        const mov = obtenerMovimientoPorIdSQL(id);
        if (!mov) return;
        document.getElementById("gasto-id").value = mov.id;
        document.querySelector(`input[name="tipo-movimiento"][value="${mov.tipo_movimiento}"]`).checked = true;
        document.getElementById("gasto-monto").value = mov.monto;
        document.getElementById("gasto-fecha").value = mov.fecha;
        document.getElementById("gasto-categoria").value = mov.categoria;
        document.getElementById("gasto-descripcion").value = mov.descripcion;
        if (mov.url_comprobante) {
            document.querySelector('input[name="tiene-comprobante"][value="si"]').checked = true;
            comprobanteUploadGroup.classList.remove("hidden"); urlComprobanteEdicion = mov.url_comprobante; archivoComprobanteSeleccionado = null;
            comprobantePreviewImg.src = mov.url_comprobante; comprobantePreviewBox.classList.remove("hidden");
        } else {
            document.querySelector('input[name="tiene-comprobante"][value="no"]').checked = true;
            comprobanteUploadGroup.classList.add("hidden"); limpiarComprobantePreview();
        }
        if (formTitle) formTitle.textContent = "Editar Movimiento ✏️";
        if (btnGuardar) btnGuardar.textContent = "Actualizar Movimiento 🎀";
        if (btnCancelar) btnCancelar.classList.remove("hidden");
        formGastos.scrollIntoView({ behavior: "smooth" });
    };

    window.eliminarGasto = async id => {
        const u = obtenerUsuarioActivoSQL();
        if (!u) return;
        const bin = await eliminarMovimientoLogicoSQL(id);
        renderizarDashboard();
        await respaldarSQLiteEnNube(u.email, bin);
    };

    if (formGastos) {
        formGastos.addEventListener("submit", async e => {
            e.preventDefault();
            const u = obtenerUsuarioActivoSQL();
            if (!u) return;
            const idGasto = document.getElementById("gasto-id").value;
            const tipoMovimiento = (document.querySelector('input[name="tipo-movimiento"]:checked') || {}).value || "egreso";
            const monto = parseFloat(document.getElementById("gasto-monto").value);
            const fechaStr = document.getElementById("gasto-fecha").value;
            const categoria = document.getElementById("gasto-categoria").value;
            const descripcion = document.getElementById("gasto-descripcion").value.trim();
            const tieneComprobante = (document.querySelector('input[name="tiene-comprobante"]:checked') || {}).value || "no";

            if (!monto || monto <= 0 || isNaN(monto)) return mostrarMensaje("⚠️ El monto debe ser mayor a $0.");
            if (!fechaStr) return mostrarMensaje("⚠️ Selecciona una fecha.");
            const anioGasto = parseInt(fechaStr.split("-")[0], 10);
            if (isNaN(anioGasto) || anioGasto < 1900 || fechaStr > hoyStr) return mostrarMensaje("⚠️ Fecha inválida.");
            if (!categoria) return mostrarMensaje("⚠️ Selecciona una categoría.");
            if (!descripcion) return mostrarMensaje("⚠️ Ingresa una descripción.");

            let urlFinalComprobante = null, huboErrorApi = false;
            if (tieneComprobante === "si") {
                if (archivoComprobanteSeleccionado) { try { urlFinalComprobante = await subirComprobanteAPI(archivoComprobanteSeleccionado); } catch (err) { huboErrorApi = true; } }
                else if (urlComprobanteEdicion) urlFinalComprobante = urlComprobanteEdicion;
            }
            const binActualizado = idGasto
                ? await actualizarMovimientoSQL({ id: parseInt(idGasto, 10), tipo_movimiento: tipoMovimiento, monto, fecha: fechaStr, categoria, descripcion, url_comprobante: urlFinalComprobante })
                : await insertarMovimientoSQL({ email_usuario: u.email, tipo_movimiento: tipoMovimiento, monto, fecha: fechaStr, categoria, descripcion, url_comprobante: urlFinalComprobante });

            resetearFormulario();
            renderizarDashboard();
            mostrarMensaje(huboErrorApi ? "⚠️ Guardado localmente, error al subir foto." : (idGasto ? "¡Movimiento actualizado! 🎀" : "¡Movimiento guardado! 🎀"), huboErrorApi ? "error" : "success");
            if (binActualizado) await respaldarSQLiteEnNube(u.email, binActualizado);
        });
    }
    verificarSesion();
});
// FIN GASTOS.JS
