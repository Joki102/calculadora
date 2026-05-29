let saldo = 0;

let historial = [];

let operadorPendiente = null;

/* =========================
   INICIAR
========================= */

cargarDatos();

actualizarSaldo();

renderizarHistorial();

/* =========================
   SALDO
========================= */

function actualizarSaldo() {

    document.getElementById("saldo").innerText =

        "Q " +

        saldo.toLocaleString('es-GT', {

            minimumFractionDigits: 2
        });
}

/* =========================
   AGREGAR NUMEROS
========================= */

function agregarNumero(numero) {

    const pantalla =
        document.getElementById("pantalla");

    if (
        pantalla.value === "0"
    ) {

        pantalla.value = numero;

    } else {

        pantalla.value += numero;
    }
}

/* =========================
   BORRAR
========================= */

function borrarUltimo() {

    const pantalla =
        document.getElementById("pantalla");

    pantalla.value =
        pantalla.value.slice(0, -1);

    if (
        pantalla.value === ""
    ) {

        pantalla.value = "0";
    }
}

/* =========================
   LIMPIAR
========================= */

function limpiarTodo() {

    document.getElementById("pantalla").value = "0";

    document.getElementById("comentario").value = "";

    operadorPendiente = null;

    actualizarOperacionVisual();
}

/* =========================
   REINICIAR
========================= */

function reiniciarSistema() {

    const confirmar = confirm(
        "¿Desea reiniciar la cajilla?"
    );

    if (!confirmar) return;

    saldo = 0;

    historial = [];

    operadorPendiente = null;

    localStorage.removeItem(
        "saldo_operativo"
    );

    localStorage.removeItem(
        "historial_operativo"
    );

    actualizarSaldo();

    renderizarHistorial();

    limpiarTodo();
}

/* =========================
   OPERACION
========================= */

function seleccionarOperacion(op) {

    operadorPendiente = op;

    actualizarOperacionVisual();
}

/* =========================
   VISUAL OPERACION
========================= */

function actualizarOperacionVisual() {

    const texto =
        document.getElementById(
            "operacionTexto"
        );

    if (operadorPendiente === "+") {

        texto.innerText = "INGRESO";

    } else if (
        operadorPendiente === "-"
    ) {

        texto.innerText = "EGRESO";

    } else {

        texto.innerText = "NINGUNA";
    }
}

/* =========================
   CONFIRMAR
========================= */

function confirmarOperacion() {

    const pantalla =
        document.getElementById(
            "pantalla"
        );

    const monto =
        parseFloat(pantalla.value);

    const comentario =
        document.getElementById(
            "comentario"
        ).value;

    if (
        isNaN(monto) ||
        operadorPendiente === null
    ) {
        return;
    }

    let comentarioFinal = comentario;

    const primeraOperacion =
        historial.length === 0;

    if (
        primeraOperacion &&
        operadorPendiente === "+"
    ) {

        comentarioFinal =
            comentario ||
            "Inicio de jornada";
    }

    if (
        operadorPendiente === "+"
    ) {

        saldo += monto;

    } else {

        saldo -= monto;
    }

    agregarMovimiento(
        operadorPendiente,
        monto,
        comentarioFinal
    );

    actualizarSaldo();

    guardarDatos();

    limpiarTodo();
}

/* =========================
   MOVIMIENTO
========================= */

function agregarMovimiento(
    operador,
    monto,
    comentario
) {

    const fecha = new Date();

    historial.unshift({

        operador,
        monto,
        comentario,

        saldoFinal: saldo,

        fecha:
            fecha.toLocaleDateString(),

        hora:
            fecha.toLocaleTimeString()
    });

    renderizarHistorial();
}

/* =========================
   HISTORIAL
========================= */

function renderizarHistorial() {

    const contenedor =
        document.getElementById(
            "historial"
        );

    contenedor.innerHTML = "";

    historial.forEach(item => {

        const div =
            document.createElement("div");

        div.classList.add(
            "movimiento"
        );

        if (
            item.operador === "-"
        ) {

            div.classList.add(
                "egreso"
            );
        }

        div.innerHTML = `

            <div class="monto">

                ${item.operador}
                Q ${item.monto.toLocaleString('es-GT')}

            </div>

            <div class="comentario">

                ${item.comentario || "Sin comentario"}

            </div>

            <div class="saldo">

                Saldo:
                Q ${item.saldoFinal.toLocaleString('es-GT')}

            </div>

            <small>

                ${item.fecha}
                -
                ${item.hora}

            </small>
        `;

        contenedor.appendChild(div);
    });
}

/* =========================
   STORAGE
========================= */

function guardarDatos() {

    localStorage.setItem(
        "saldo_operativo",
        saldo
    );

    localStorage.setItem(
        "historial_operativo",
        JSON.stringify(historial)
    );
}

function cargarDatos() {

    const saldoGuardado =
        localStorage.getItem(
            "saldo_operativo"
        );

    const historialGuardado =
        localStorage.getItem(
            "historial_operativo"
        );

    if (saldoGuardado) {

        saldo =
            parseFloat(saldoGuardado);
    }

    if (historialGuardado) {

        historial =
            JSON.parse(historialGuardado);
    }
}

/* =========================
   REPORTE
========================= */

function descargarReporte() {

    let contenido =

`REPORTE OPERATIVO
===========================

`;

    historial.forEach(item => {

        contenido += `

${item.fecha} ${item.hora}

${item.operador} Q ${item.monto}

${item.comentario}

Saldo: Q ${item.saldoFinal}

--------------------------------
`;
    });

    const blob =
        new Blob([contenido], {

            type: "text/plain"
        });

    const enlace =
        document.createElement("a");

    enlace.href =
        URL.createObjectURL(blob);

    enlace.download =
        "reporte_operativo.txt";

    enlace.click();
}

/* =========================
   TECLADO
========================= */

document.addEventListener(
    "keydown",
    function(event) {

        const key = event.key;

        /* NUMEROS */

        if (
            /^[0-9]$/.test(key)
        ) {

            agregarNumero(key);

            event.preventDefault();
        }

        /* PUNTO */

        if (
            key === "." ||
            key === ","
        ) {

            agregarNumero(".");

            event.preventDefault();
        }

        /* SUMA */

        if (
            key === "+" ||
            event.code === "NumpadAdd"
        ) {

            seleccionarOperacion("+");

            event.preventDefault();
        }

        /* RESTA */

        if (
            key === "-" ||
            event.code === "NumpadSubtract"
        ) {

            seleccionarOperacion("-");

            event.preventDefault();
        }

        /* ENTER */

        if (
            key === "Enter"
        ) {

            confirmarOperacion();

            event.preventDefault();
        }

        /* BORRAR */

        if (
            key === "Backspace"
        ) {

            borrarUltimo();

            event.preventDefault();
        }

        /* ESC */

        if (
            key === "Escape"
        ) {

            limpiarTodo();

            event.preventDefault();
        }
    }
);