const tablero = document.getElementById('tablero');
const indicador = document.getElementById('turno-indicador');
const btnReiniciar = document.getElementById('btn-reiniciar');
const selectorModo = document.getElementById('modo-juego');

let turnoActual = 'gallina'; 
let fichaSeleccionada = null;
let juegoTerminado = false;

function esCasillaValida(fila, columna) {
    if ((fila < 2 || fila > 4) && (columna < 2 || columna > 4)) return false;
    return true;
}

function inicializarTablero() {
    tablero.innerHTML = ''; 
    juegoTerminado = false;
    fichaSeleccionada = null;
    
    if (Math.random() < 0.5) {
        turnoActual = 'gallina';
        indicador.innerText = 'Turno Inicial: Gallinas 🐔';
    } else {
        turnoActual = 'zorro';
        indicador.innerText = 'Turno Inicial: Zorros 🦊';
    }

    for (let f = 0; f < 7; f++) {
        for (let c = 0; c < 7; c++) {
            const div = document.createElement('div');
            if (esCasillaValida(f, c)) {
                div.classList.add('casilla');
                div.dataset.fila = f;
                div.dataset.columna = c;

                if (f === 0 && c === 2) crearFicha(div, 'zorro');
                else if (f === 0 && c === 4) crearFicha(div, 'zorro');
                else if (f >= 3 || (f === 2 && (c === 0 || c === 1 || c === 5 || c === 6))) {
                    crearFicha(div, 'gallina');
                }
                div.addEventListener('click', handleCasillaClick);
            } else {
                div.classList.add('oculto');
            }
            tablero.appendChild(div);
        }
    }
    if (turnoActual === 'zorro' && selectorModo.value === 'ia') {
        setTimeout(ejecutarTurnoIA, 1000);
    }
}

function crearFicha(elementoCasilla, tipo) {
    const ficha = document.createElement('div');
    ficha.classList.add('ficha', tipo);
    ficha.innerText = (tipo === 'gallina') ? '🐔' : '🦊';
    elementoCasilla.appendChild(ficha);
}

function zorroPuedeCapturar(casillaZorro) {
    const fOrigen = parseInt(casillaZorro.dataset.fila);
    const cOrigen = parseInt(casillaZorro.dataset.columna);
    let puede = false;

    document.querySelectorAll('.casilla').forEach(casillaDestino => {
        if (!casillaDestino.querySelector('.ficha')) {
            const fDestino = parseInt(casillaDestino.dataset.fila);
            const cDestino = parseInt(casillaDestino.dataset.columna);
            const difFila = Math.abs(fDestino - fOrigen);
            const difCol = Math.abs(cDestino - cOrigen);

            if ((difFila === 2 && difCol === 0) || (difFila === 0 && difCol === 2) || (difFila === 2 && difCol === 2)) {
                const fMedio = (fOrigen + fDestino) / 2;
                const cMedio = (cOrigen + cDestino) / 2;
                const casillaMedio = document.querySelector(`[data-fila='${fMedio}'][data-columna='${cMedio}'].casilla`);
                if (casillaMedio && casillaMedio.querySelector('.ficha')?.classList.contains('gallina')) puede = true;
            }
        }
    });
    return puede;
}

function zorroTieneCapturasObligatorias() {
    let tiene = false;
    document.querySelectorAll('.casilla').forEach(casilla => {
        const ficha = casilla.querySelector('.ficha');
        if (ficha && ficha.classList.contains('zorro') && zorroPuedeCapturar(casilla)) tiene = true;
    });
    return tiene;
}

function fTieneMovimientosNormales(casillaFicha) {
    const fOrigen = parseInt(casillaFicha.dataset.fila);
    const cOrigen = parseInt(casillaFicha.dataset.columna);
    let tieneMovimiento = false;
    for (let df = -1; df <= 1; df++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (df === 0 && dc === 0) continue;
            const casillaDestino = document.querySelector(`[data-fila='${fOrigen + df}'][data-columna='${cOrigen + dc}'].casilla`);
            if (casillaDestino && !casillaDestino.querySelector('.ficha')) tieneMovimiento = true;
        }
    }
    return tieneMovimiento;
}

function zorroEstaAcorralado(casillaZorro) {
    return !fTieneMovimientosNormales(casillaZorro) && !zorroPuedeCapturar(casillaZorro);
}

function verificarFinDePartida() {
    const gallinasRestantes = document.querySelectorAll('.ficha.gallina').length;
    const zorrosRestantes = document.querySelectorAll('.ficha.zorro').length;

    if (gallinasRestantes < 8) {
        juegoTerminado = true;
        indicador.innerText = "¡Ganaron los Zorros! 🦊";
        setTimeout(() => {
            alert("¡FIN DEL JUEGO! Los Zorros 🦊 ganan al debilitar el número de gallinas.");
            inicializarTablero();
        }, 500);
        return;
    }

    if (zorrosRestantes === 0) {
        juegoTerminado = true;
        indicador.innerText = "¡Ganaron las Gallinas! 🐔";
        setTimeout(() => {
            alert("¡VICTORIA TOTAL! Las Gallinas 🐔 han acorralado y eliminado a ambos zorros. ¡Ganaste!");
            inicializarTablero();
        }, 500);
        return;
    }
}
function ejecutarTurnoIA() {
    if (juegoTerminado) return;
    const casillasZorros = [];
    document.querySelectorAll('.casilla').forEach(c => { if (c.querySelector('.ficha.zorro')) casillasZorros.push(c); });
    
    let listaCapturasValidas = [];
    let listaMovimientosNormales = [];
    const casillasGallinas = [];
    document.querySelectorAll('.casilla').forEach(c => { if (c.querySelector('.ficha.gallina')) casillasGallinas.push(c); });

    casillasZorros.forEach(casillaZorro => {
        const fO = parseInt(casillaZorro.dataset.fila), cO = parseInt(casillaZorro.dataset.columna);
        document.querySelectorAll('.casilla').forEach(casillaDestino => {
            if (!casillaDestino.querySelector('.ficha')) {
                const fD = parseInt(casillaDestino.dataset.fila), cD = parseInt(casillaDestino.dataset.columna);
                const difF = Math.abs(fD - fO), difC = Math.abs(cD - cO);

                if ((difF === 2 && difC === 0) || (difF === 0 && difC === 2) || (difF === 2 && difC === 2)) {
                    const casillaMedio = document.querySelector(`[data-fila='${(fO+fD)/2}'][data-columna='${(cO+cD)/2}'].casilla`);
                    if (casillaMedio && casillaMedio.querySelector('.ficha.gallina')) {
                        listaCapturasValidas.push({ origen: casillaZorro, destino: casillaDestino, medio: casillaMedio });
                    }
                } else if (difF <= 1 && difC <= 1) {
                    listaMovimientosNormales.push({ origen: casillaZorro, destino: casillaDestino });
                }
            }
        });
    });

    if (listaCapturasValidas.length > 0) {
        const ataque = listaCapturasValidas[Math.floor(Math.random() * listaCapturasValidas.length)];
        ataque.medio.querySelector('.ficha').remove();
        ataque.destino.appendChild(ataque.origen.querySelector('.ficha'));
    } else if (listaMovimientosNormales.length > 0) {
        listaMovimientosNormales.sort((a, b) => {
            let distAMin = 99, distBMin = 99;
            const fA = parseInt(a.destino.dataset.fila), cA = parseInt(a.destino.dataset.columna);
            const fB = parseInt(b.destino.dataset.fila), cB = parseInt(b.destino.dataset.columna);

            casillasGallinas.forEach(cg => {
                const fG = parseInt(cg.dataset.fila), cG = parseInt(cg.dataset.columna);
                const dA = Math.abs(fA - fG) + Math.abs(cA - cG);
                const dB = Math.abs(fB - fG) + Math.abs(cB - cG);
                if (dA < distAMin) distAMin = dA;
                if (dB < distBMin) distBMin = dB;
            });
            return distAMin - distBMin;
        });

        let mejoresMovimientos = [];
        let menorDistanciaEncontrada = 99;

        listaMovimientosNormales.forEach(mov => {
            let distMin = 99;
            const fM = parseInt(mov.destino.dataset.fila), cM = parseInt(mov.destino.dataset.columna);
            casillasGallinas.forEach(cg => {
                const fG = parseInt(cg.dataset.fila), cG = parseInt(cg.dataset.columna);
                const d = Math.abs(fM - fG) + Math.abs(cM - cG);
                if (d < distMin) distMin = d;
            });
            
            // CORRECCIÓN EFECTUADA AQUÍ: Variable bien nombrada para evitar el trabado de la IA
            if (distMin < menorDistanciaEncontrada) {
                menorDistanciaEncontrada = distMin; mejoresMovimientos = [mov];
            } else if (distMin === menorDistanciaEncontrada) {
                mejoresMovimientos.push(mov);
            }
        });

        const movimientoElegido = mejoresMovimientos[Math.floor(Math.random() * mejoresMovimientos.length)];
        movimientoElegido.destino.appendChild(movimientoElegido.origen.querySelector('.ficha'));
    }

    verificarFinDePartida();
    if (!juegoTerminado) { 
        turnoActual = 'gallina'; 
        indicador.innerText = 'Turno: Gallinas 🐔'; 
    }
}

function handleCasillaClick(e) {
    if (juegoTerminado || (selectorModo.value === 'ia' && turnoActual === 'zorro')) return;
    const casilla = e.currentTarget, ficha = casilla.querySelector('.ficha');

    if (turnoActual === 'gallina') {
        if (ficha && ficha.classList.contains('zorro')) {
            if (zorroEstaAcorralado(casilla)) {
                alert("¡Acorralado! Las gallinas eliminan al zorro 🦊 por completo.");
                ficha.remove(); 
                verificarFinDePartida();
                if (!juegoTerminado) {
                    turnoActual = 'zorro'; indicador.innerText = 'Turno: Zorros 🦊';
                    if (selectorModo.value === 'ia') setTimeout(ejecutarTurnoIA, 1000);
                }
            } else {
                alert("No puedes eliminar a este zorro todavía. Primero debes tapar todas sus salidas y movimientos.");
            }
            return;
        }

        if (ficha && ficha.classList.contains('gallina')) {
            if (fichaSeleccionada) fichaSeleccionada.classList.remove('seleccionada');
            fichaSeleccionada = ficha; ficha.classList.add('seleccionada'); return;
        }

        if (fichaSeleccionada && !ficha) {
            const orig = fichaSeleccionada.parentElement, fO = parseInt(orig.dataset.fila), cO = parseInt(orig.dataset.columna), fD = parseInt(casilla.dataset.fila), cD = parseInt(casilla.dataset.columna);
            const dF = Math.abs(fD - fO), dC = Math.abs(cD - cO);

            if (dF <= 1 && dC <= 1) {
                casilla.appendChild(fichaSeleccionada);
                fichaSeleccionada.classList.remove('seleccionada'); fichaSeleccionada = null; 
                verificarFinDePartida();
                if (!juegoTerminado) {
                    turnoActual = 'zorro'; indicador.innerText = 'Turno: Zorros 🦊';
                    if (selectorModo.value === 'ia') setTimeout(ejecutarTurnoIA, 1000);
                }
            }
        }
    } 
    else if (turnoActual === 'zorro') {
        if (ficha && ficha.classList.contains('zorro')) {
            if (fichaSeleccionada) fichaSeleccionada.classList.remove('seleccionada');
            fichaSeleccionada = ficha; ficha.classList.add('seleccionada'); return;
        }

        if (fichaSeleccionada && !ficha) {
            const orig = fichaSeleccionada.parentElement, fO = parseInt(orig.dataset.fila), cO = parseInt(orig.dataset.columna), fD = parseInt(casilla.dataset.fila), cD = parseInt(casilla.dataset.columna);
            const dF = Math.abs(fD - fO), dC = Math.abs(cD - cO);
            const obligado = zorroTieneCapturasObligatorias();

            if (dF <= 1 && dC <= 1) {
                if (obligado) {
                    alert(`¡Soplada! El zorro es penalizado y eliminado por no capturar a la gallina.`);
                    fichaSeleccionada.remove();
                } else casilla.appendChild(fichaSeleccionada);
                fichaSeleccionada.classList.remove('seleccionada'); fichaSeleccionada = null; 
                verificarFinDePartida();
                if (!juegoTerminado) {
                    turnoActual = 'gallina'; indicador.innerText = 'Turno: Gallinas 🐔';
                }
            } else if ((dF === 2 && dC === 0) || (dF === 0 && dC === 2) || (dF === 2 && dC === 2)) {
                const cM = document.querySelector(`[data-fila='${(fO+fD)/2}'][data-columna='${(cO+cD)/2}'].casilla`);
                if (cM && cM.querySelector('.ficha')?.classList.contains('gallina')) {
                    cM.querySelector('.ficha').remove(); casilla.appendChild(fichaSeleccionada);
                    fichaSeleccionada.classList.remove('seleccionada'); fichaSeleccionada = null; 
                    verificarFinDePartida();
                    if (!juegoTerminado) {
                        turnoActual = 'gallina'; indicador.innerText = 'Turno: Gallinas 🐔';
                    }
                }
            }
        }
    }
}

btnReiniciar.addEventListener('click', inicializarTablero);
selectorModo.addEventListener('change', inicializarTablero);
inicializarTablero();
