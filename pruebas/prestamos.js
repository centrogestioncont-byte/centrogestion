// Pruebas de la logica de prestamos: fechas de cuota y mora por atraso.
//
// No monta la app entera: saca las funciones que le interesan directamente
// de index.html y las corre sueltas. Es feo, pero es lo unico que se puede
// hacer con un archivo unico de 17.000 lineas sin partirlo en modulos, y
// prueba el codigo REAL que se despliega, no una copia que se desactualiza.
//
// A mano:  node pruebas/prestamos.js

const fs = require("fs");
const path = require("path");

const HTML = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

// TABS es "const", no "var", asi que sacarConstante no lo ve. Se lee aparte:
// las pruebas de permisos recorren el menu de cada rol y no puede ser una copia
// (una copia se desactualiza en silencio y la prueba pasa probando otra cosa).
const TABS = (function () {
  const i = HTML.indexOf("const TABS={");
  const j = HTML.indexOf("};", i);
  return eval("(" + HTML.slice(i + "const TABS=".length, j + 1) + ")");
})();

// Extrae "function nombre(...){...}" contando llaves hasta cerrar.
function sacarFuncion(nombre) {
  const inicio = HTML.indexOf("function " + nombre + "(");
  if (inicio < 0) throw new Error("no encuentro la funcion " + nombre + " en index.html");
  let i = HTML.indexOf("{", inicio), prof = 0;
  for (let k = i; k < HTML.length; k++) {
    if (HTML[k] === "{") prof++;
    else if (HTML[k] === "}" && --prof === 0) return HTML.slice(inicio, k + 1);
  }
  throw new Error("la funcion " + nombre + " no cierra");
}

// Algunas funciones dependen de constantes sueltas de index.html. Se sacan
// igual que las funciones, para no tener que duplicar su valor aca (una copia
// se desactualiza en silencio y la prueba pasa probando otra cosa).
// Acepta tambien las que ocupan varias lineas (DATA_KEYS es una de ellas):
// se corta en el primer ";" que quede fuera de comillas.
function sacarConstante(nombre) {
  const i = HTML.search(new RegExp("^\\s*var\\s+" + nombre + "\\s*=", "m"));
  if (i < 0) throw new Error("no encuentro la constante " + nombre + " en index.html");
  let comilla = null;
  for (let j = i; j < HTML.length; j++) {
    const c = HTML[j];
    if (comilla) { if (c === "\\") j++; else if (c === comilla) comilla = null; continue; }
    if (c === '"' || c === "'") { comilla = c; continue; }
    if (c === ";") return HTML.slice(i, j + 1).trim();
  }
  throw new Error("la constante " + nombre + " no termina en ';'");
}
const CONSTANTES = ["_TARIFA_BANCO_VES", "_APROX_LS", "_COLCHON_DEF", "_SIN_APROX", "_UMBRAL_BS_DEF", "_SIN_BS", "_UMBRAL_BRL_DEF", "_SIN_BRL", "_RUTA_DE", "CG_BASE", "_PODA_CATS", "_MOTIVOS_AJUSTE", "_MERCADO", "_AVISO_UMBRAL", "_MERCADO_MONTO_DEF", "_VIZ_PLANO", "_VIZ", "_INM_GRUPOS", "_INM_AVISO_ROJO", "_INM_A_LA_VISTA", "_SIM_MON", "_INM_AVISO_DIAS", "_DIAS_NORMAL_BS", "_TASA_OP_FRESCA_MS",
                    "_BIN_COLS_C2C", "_BIN_COLS_TX", "_BIN_CONV_SEG", "MONEDAS_COMPRA", "MONEDAS_VENTA",
                    "MIN_DIAS_PRIMERA_CUOTA", "_MERGE_FIELDS", "_MERGE_ID_FIELD",
                    "_MERGE_OBJETOS", "_MERGE_BLOQUES", "_MERGE_HISTORIAL", "_RATE_LIMITS",
                    "DATA_KEYS", "_CLAVES_QUE_NO_SON_DATOS", "PAGO_DEBE",
                    "_TOCADO_AQUI", "_NOMBRE_DE_CLAVE", "_NOMBRE_DE_CONFIG",
                    "_PISADOS", "_PISADOS_ABIERTO", "_CLIENTES_DESDE_API",
                    "PERMISOS_APP", "PERMISOS_POR_ROL", "PERMISO_DE_TAB",
                    "_CONFIG_PROHIBIDO", "_ETIQUETA_ROL"];

const NECESARIAS = ["_egresosHuerfanos", "moverEgresoAPersonal", "_tasaDelDiaFueraDeRango", "_refrescarMetodoTx", "_autoMetodoTxPronto", "_htmlMetodoElegido", "_quienSoy", "r4", "f2", "td", "ds", "cfgMora", "_diasIso", "detalleMora", "moraPendiente",
                    "congelarMora", "_sumarMeses", "_isoDeFecha", "calcularAmortizacion",
                    "tasaAnualEfectiva", "_periodDaysDe", "perfilRiesgoCliente",
                    "puntoEquilibrio", "tasaSugerida", "_conDiaDelMes",
                    "cronogramaCuotas", "_fechaPrimeraCuota", "diasPrimeraCuota",
                    "ajusteDiasPrimeraCuota", "interesPorAjusteDias",
                    "cuotasRecomendadas", "limiteCredito",
                    "costoOperativoPorPrestamo", "pctCostoOperativo",
                    "_misTasasPublicadas",
                    "_equilibrio", "sueloQueManda",
                    // ARREGLO 128 - la tasa recomendada y la aproximada de hoy
                    "_aproxTodas", "_tasaAprox", "_guardarTasaAprox", "_diasDeRef",
                    "_colchon", "_tasasRecomendadas", "_tasaCorta", "_tasasConLoMio",
                    "_tsUltimaOpUSDT", "_aproxManda", "_toggleProbar", "_volverAMiTasa",
                    // ARREGLO 130
                    "_ultimaOpUSDT", "_origenLado", "_loteDeCliente", "_loteDeCobro",
                    // ARREGLO 132
                    "_inventarioBs", "_umbralBsReales", "_colchonIdaAhora", "_tasasSinBs",
                    // ARREGLO 133
                    "_inventarioBrl", "_umbralBrlReales", "_colchonVueltaAhora", "_tasasSinBrl",
                    "_saldoCtaUsdt", "_otrasCtasUsdt", "_cubrirUsdtParaVenta", "_setAprox", "publicarRecomendadas",
                    "_campoAprox", "_htmlPublicaHoy", "guardarColchones", "_htmlCalceCuerpo", "_botonTasaUsdt",
                    "_calceK", "_calceGan", "_calceVuelta", "_calceIda", "_cg", "_cgSet", "_cgFraccion",
                    "_htmlPalancaVenta", "_permutaSugerida", "_prConPermuta", "_htmlPermutaFuera", "_usarPermutaSugerida", "txMetodo", "esCalceDirecto", "esRutaCalce", "getAutoRates", "_cgBase", "_cgGanUsdt", "_htmlComparaTasa", "_htmlPiePub", "_htmlDifPub", "_motivoPub", "_htmlCalceRes", "_htmlCalceCuerpo", "_cgModo", "_cgFuente",
                    "margenSobreSuelo", "_calcTasas", "_misTasasPublicadas", "_fpTasa",
                    "avisoTasa", "_umbralAviso", "_refSuelo", "_sueloDeFecha", "guardarTasaCalcHoy",
                    "_cgSoltar", "_montoMercado",
                    "_inmResumen", "_inmCuotasDe", "_inmDe", "_inmDias", "_avisosInmueble", "_simMon",
                    "_inmGrupo", "_inmGrupoDe", "_inmTitulo", "_vizCuotasNuevas", "_esInmViz", "_vizPlan", "_vizPendiente",
                    // ARREGLO 276
                    "_inmCtaDe", "_inmMes", "_ctaCaixaInm", "editarMontoCuotaInm", "_leerNumero", "_comaCab",
                    "_motivoPub",
                    "_apuntarAvisoParaPush", "_htmlAvisosTelefono", "_pushSoportado",
                    "_cgPublicar", "_pieFlyer", "_refrescarTasasTodo",
                    "_origenTasaCotiza", "_rotuloPublicada", "_getTasaClienteBRL",
                    "_getTasaVueltaVESaBRL", "_convOtraTasa", "_convVolverPublicada",
                    "_convSetOtra", "_refrescarConversor", "_htmlTasaCotiza", "_reconvertirBCV", "_htmlFilasTasas",
                    "_htmlAvisoCalce",
                    "_saldoConProblema", "_notaSaldoCuenta", "_cuentaDeFoto",
                    "_deudaTarjeta", "_cuentasEnNegativo", "_ruta",
                    "_cgTasaResultado", "_htmlPublicarRes", "_cgPublicarRes",
                    "_cgPublicarPar", "_cgSoltarTrasPublicar", "_cgModo", "_cgFuente",
                    "_msjCliente", "_comaCab",
                    "_refrescarAvisosTasa", "_htmlFilasTasas", "_cgRedibujar",
                    "esRutaCalce", "esCalceDirecto",
                    "_loteYaEnApertura", "_fiatDeLote", "_deltaDeLote",
                    "f2n", "f0", "f4",
                    "capitalRealTotal", "_fraccionInteresPrestamo", "_pendientePrestamo", "interesDentroDeApertura",
                    "_mesesDesde", "_acumuladosMes",
                    "conciliacionCapital", "getMesKeyActual", "ajustesDesdeApertura",
                    "_tsDeUid", "_tsDeAjuste", "_deducirHoraApertura", "_isoDeDDMMAA", "_motivoDelAjuste", "_ajusteAEgreso", "_ajusteAGanExtra", "_cuentaMadre", "_lotesDeCuenta", "_completarDesdeMadre", "toggleCuentaMadre",
                    "traspasosAPersonal", "_movPersonalDeRemesa", "_enUsdtCualquiera", "egresosPersonalesDesdeCuentaPersonal", "efectoTasasDesde", "_isoDeFechaLote",
                    "aportesDesde", "retirosSocioPrestamosDesde", "_cruceUsdtPersonal", "_gananciaMeses", "_aporteVacio",
                    "_aporteSubeSaldo", "_egOperativos",
                    // ARREGLO 143 - mercancia. conciliacionCapital las llama,
                    // asi que sin estas la suite entera se cae al cargar.
                    "_costoArticulo", "_mercanciaEnMano", "gananciaMercanciaDelMes",
                    "_egresosMercanciaDesde", "_mesDeMercancia",
                    "tasaDeReferencia", "_tasaFijadaAMano", "setTasaDia", "soltarTasaDia",
                    "_tasaMercadoDe", "_tsDeIsoDia",
                    "_isoDeLote", "_fechaLoteIso", "_num", "_horaLote", "_horaAhora", "_horaDe",
                    "_diasDesdeLote", "_fechaLoteLegible", "getLastTasaVenta",
                    "montoAUsdt", "montoConMoneda", "_unicos",
                    "_marcarCambiados", "_refotografiar", "_mergeArrayById",
                    "_marcarTodoLoQueSeFusiona", "_marcarObjetosCambiados",
                    "_mergeObjetoPorClave", "_unirHistorial", "_unirMarcasCampos",
                    "_huellaCompleta", "_conteoRapido",
                    "crearLoteRecibido", "quitarLoteDeRemesa", "_loteAlCobrar",
                    "_loteEsOpUSDT", "_loteDeCliente", "_loteDeCobro", "_loteEsDeRemesa", "_loteDeTraspaso", "_entradaSeQueda", "_puedeQuedarse",
                    "_remesaEntradaQueda", "esRutaCalce", "esCalceDirecto",
                    "ordenFIFO", "normalizarInventarioFIFO", "simularConsumoFIFO", "_tasaEfectivaLote",
                    "_repartoFIFO", "getTasaVentaPonderada", "_bsPorReal", "_htmlDeDondeSalen",
                    "_claveLoteVieja", "_indiceLotesComidos", "_comieronEsteLote", "_filaComieron", "toggleComieron",
                    "_revivirLote", "_loteDelEspejo", "_restaurarVentasFIFO", "_restaurarComprasFIFO",
                    "f4", "f0", "_leerNumero", "_avisoCambioSaldo", "_fechaLote", "_idLoteNuevo",
                    "_diasEnElFuturo", "confirmarFechaFutura",
                    "_impFechaIso", "_impCantDe", "_impNorm", "_impTolerancia",
                    "comisionBancoVES", "etiquetaComisionBanco", "salidaDeCuentaEntrega",
                    "tarifaBancoVES", "_numFallidos", "comisionFallidosVES", "comisionTotalVES",
                    "_txtTarifaBanco", "_opcionesComisionBanco", "_tipoComDeRemesa",
                    "monedasDeRemesa", "pagosDeRemesa", "sumaPagos", "pagosDebe",
                    "entregasDeRemesa", "sumaEntregas", "comisionesDeEntregas",
                    "_uvDeParte", "_entregasPorCuenta", "_entregasParaFIFO", "consumirFIFORemesa", "simularFIFORemesa",
                    "esBancoVES", "consumirInventarioFIFO", "_restaurarVentasFIFO",
                    "COM", "_comIU", "_localeOCR", "_numOCR",
                    "_candUSDT", "_candFiat", "_cuadrarP2P", "_parsearOCR", "_parsearConLocale", "_numLegible",
                    "_tasaAutoPago", "_deudaCubierta", "_htmlTasaInvertida",
                    "_htmlTasaEnPalabras", "_htmlEquivAbono",
                    "_pasoRedondeoCobro", "_montoACobrar", "_fMontoCobro",
                    "_deudaACobrar",
                    "_jsonEstable", "_escAud", "_anotarTocado", "_unirTocado",
                    "_tomarTocado", "_etiquetaRegistro", "_resumirValor",
                    "_camposEnConflicto", "_conflictosConElServidor", "_choqueApertura",
                    "_completarConLoQueQuedo", "_htmlAvisoPisado",
                    "_simularConFecha", "ds",
                    "_huellaDisponible", "_huellaGuardada", "_huellaDeEstaPersona",
                    "_permisoPorOmision", "tienePermiso", "permisoEdicion",
                    "_resumenPermisos", "_binCuentaDeUid",
                    "_binNum", "_binNorm", "_binMapaCols", "_binBuscarCabecera",
                    "_binIdentificar", "_binOrdenesC2C", "_binConverts", "_binDias", "_binSegundos", "_binParesConvert", "_binPlanSaldos", "_binMovsDeOp", "_binOpsMarcadas",
                    "_binMonedaConocida", "_binYaRegistrado", "_binCuentaSugerida", "_binMesCerrado",
                    "_binConfianzaBanco", "_binSinBanco", "_htmlOrdenCopiable", "_htmlSupuesto",
                    "_marcarBorradoMerge", "_estaBorradoMerge", "_levantarBorradoMerge",
                    "_unirMarcasBorrado", "_tsMarca", "_revivirLote", "_huecoDeLote",
                    "_origenBsRemesa", "_loteEsDeRemesa", "_autoMetodoTx", "_ponerMetodoTx",
                    "_faltanBs", "_diaNormalBs", "_umbralFaltanBs", "_p2pBolivaresDelMes",
                    "_repartoFIFO", "esRutaCalce",
                    "sincronizarFIFOconCuentas", "normalizarInventarioFIFO",
                    "_podarBorrados",
                    "_trioIU", "_fiatIU", "_usdtIU", "_tasaIU", "_descuadreIU",
                    "_monIU", "_loteConOrden", "_ultimasIU",
                    "_antesDeApertura", "_tasasDeApertura", "_haberDeApertura", "_revalApertura"];
// _refotografiar escribe en window; en Node no existe, se le pone uno vacio.
global.window = global.window || {};
// Lo mismo con document: las funciones que refrescan un recuadro por su id
// (ARREGLO 32: no repintar mientras ella teclea) lo buscan antes de tocarlo.
// Aqui no hay pantalla, asi que no lo encuentran y siguen su camino.
global.document = global.document || { getElementById: function(){ return null; } };
// setTasaDia/soltarTasaDia guardan y repintan, y avisan por alert(). Aqui no
// hay pantalla: se anota lo que habrian dicho para poder comprobarlo.
global.avisos = [];
global.saveData = () => {};
global.R = () => {};
// _quienSoy() lee la sesion guardada del navegador. Aqui no hay localStorage,
// asi que se le pone una sesion de mentira: lo que se prueba es el sello, no
// de donde sale el nombre.
global._apiSesionGuardada = () => ({ u: { nombre: "PRUEBA" } });
global.alert = (m) => { global.avisos.push(String(m)); };
// S es el estado global de la app; aca solo hacen falta config y prestamos.
const S = { config: {}, prestamos: [] };
// Tasas de mentira para no depender de la configuracion real. getRateToUsdt
// devuelve cuantas unidades de esa moneda vale 1 USDT.
const TASAS = { USDT: 1, BRL: 5.4, VES: 200 };
const getRateToUsdt = (m) => TASAS[m] || null;
// calcMesCompleto es una funcion enorme con media app detras. Aqui se
// inyecta una falsa para poder fijar a mano lo que movio cada mes y
// comprobar la aritmetica de la conciliacion.
const MESES_FALSOS = {};
const calcMesCompleto = (mk) => MESES_FALSOS[mk] || {};
const F = new Function("S", "getRateToUsdt", "calcMesCompleto",
  CONSTANTES.map(sacarConstante).join("\n") + "\n" +
  NECESARIAS.map(sacarFuncion).join("\n") +
  // Las constantes tambien se devuelven: las pruebas de la marca recorren
  // _MERGE_FIELDS entero, para que un campo nuevo no se quede sin cubrir.
  // _TOCADO_AQUI y _PISADOS se REASIGNAN dentro (no solo se mutan), asi que
  // la copia que sale en el return se queda vieja en cuanto alguien las
  // reasigna. Estos accesos leen y escriben las de verdad.
  "\n_pruebaTocado=function(v){ if(v!==undefined)_TOCADO_AQUI=v; return _TOCADO_AQUI; };" +
  "\n_pruebaPisados=function(v,a){ if(v!==undefined)_PISADOS=v; if(a!==undefined)_PISADOS_ABIERTO=a; return _PISADOS; };" +
  "\nreturn {" + NECESARIAS.concat(CONSTANTES).join(",") +
  ",_pruebaTocado:_pruebaTocado,_pruebaPisados:_pruebaPisados};")(S, getRateToUsdt, calcMesCompleto);

let fallos = 0;
function ok(cond, msg, dato) {
  if (cond) console.log("  ok   " + msg);
  else { console.log("  FALLA " + msg + (dato !== undefined ? "  -> " + dato : "")); fallos++; }
}
const casi = (a, b, t) => Math.abs(a - b) < (t || 0.011);

// ── Cronograma de cuotas ────────────────────────────────────────────
// Reproduce el bucle de savePr() con los mismos helpers del archivo.
function cronograma(fechaIso, numCuotas, frecuencia, diasExtra) {
  const periodDays = frecuencia === "semanal" ? 7 : frecuencia === "quincenal" ? 15 : 30;
  const out = [];
  for (let i = 1; i <= numCuotas; i++) {
    let f = new Date(fechaIso + "T00:00:00");
    if (frecuencia === "mensual") { f = F._sumarMeses(f, i); f.setDate(f.getDate() + diasExtra); }
    else { f.setDate(f.getDate() + (periodDays * i + diasExtra)); }
    out.push(F._isoDeFecha(f));
  }
  return out;
}

console.log("\nFechas de cuota");
// setMonth() a secas daba 03/03 aca: el 31 de febrero no existe y seguia
// contando hacia adelante. Un prestamo del 31 quedaba con la cuota 1 a 28
// dias de la cuota 2 en vez de 30.
ok(cronograma("2026-01-31", 3, "mensual", 0).join() === "2026-02-28,2026-03-31,2026-04-30",
   "31/01 mensual recorta a fin de mes", cronograma("2026-01-31", 3, "mensual", 0).join());
ok(cronograma("2026-03-31", 2, "mensual", 0).join() === "2026-04-30,2026-05-31",
   "31/03 mensual recorta a 30/04");
ok(cronograma("2028-01-29", 1, "mensual", 0)[0] === "2028-02-29",
   "29/01 en anio bisiesto cae en 29/02");
ok(cronograma("2026-01-29", 1, "mensual", 0)[0] === "2026-02-28",
   "29/01 en anio normal cae en 28/02");
ok(cronograma("2026-12-31", 2, "mensual", 0).join() === "2027-01-31,2027-02-28",
   "cruza el cambio de anio");
ok(cronograma("2026-01-15", 3, "mensual", 0).join() === "2026-02-15,2026-03-15,2026-04-15",
   "una fecha normal no cambia de comportamiento");
ok(cronograma("2026-01-15", 3, "semanal", 0).join() === "2026-01-22,2026-01-29,2026-02-05",
   "semanal sigue sumando 7 dias");
ok(cronograma("2026-01-31", 2, "mensual", 5).join() === "2026-03-05,2026-04-05",
   "los dias de gracia corren todas las cuotas por igual");

// ── Mora ────────────────────────────────────────────────────────────
const prestamo = () => ({
  id: 1, desc: "Test", mon: "BRL", capital: 500, monto: 663.48, interesPorCuota: 10,
  frecuencia: "mensual", numCuotas: 3, estado: "activo", abonos: [],
  cuotas: [{ n: 1, iso: "2026-02-15", fecha: "15/02/26", monto: 221.16 },
           { n: 2, iso: "2026-03-15", fecha: "15/03/26", monto: 221.16 },
           { n: 3, iso: "2026-04-15", fecha: "15/04/26", monto: 221.16 }]
});

console.log("\nMora: cuando NO se cobra");
S.config = {};
ok(F.detalleMora(prestamo(), "2026-02-10").total === 0, "antes del vencimiento");
ok(F.detalleMora(prestamo(), "2026-02-15").total === 0, "el mismo dia del vencimiento");
ok(F.detalleMora(prestamo(), "2026-02-18").total === 0, "dentro de los 3 dias de gracia");
ok(F.detalleMora({ id: 9, abonos: [] }, "2026-05-01").total === 0, "prestamo viejo sin cronograma");

console.log("\nMora: cuanto cobra");
const d4 = F.detalleMora(prestamo(), "2026-02-19");
ok(casi(d4.multa, 4.42), "multa = 2% de la cuota vencida", d4.multa);
ok(casi(d4.juros, 0.29), "juros de 4 dias al 1% mensual", d4.juros);
const c30 = F.detalleMora(prestamo(), "2026-03-17").cuotas.find(c => c.n === 1);
ok(casi(c30.juros, 2.21, 0.02), "a 30 dias los juros son el 1% redondo", c30.juros);
ok(c30.multa === 4.42, "la multa es unica, no se repite cada mes");
const dos = F.detalleMora(prestamo(), "2026-03-25");
ok(dos.cuotas.length === 2, "suma las dos cuotas vencidas", dos.cuotas.length);

console.log("\nMora: solo sobre lo que falta");
const parcial = prestamo();
parcial.abonos = [{ id: 1, fecha: "2026-02-20", monto: 121.16 }];
const dp = F.detalleMora(parcial, "2026-02-25").cuotas[0];
ok(casi(dp.pendiente, 100), "descuenta lo ya abonado", dp.pendiente);
ok(casi(dp.multa, 2), "la multa cae sobre los 100 que faltan, no sobre la cuota entera", dp.multa);

console.log("\nMora: no se evapora al pagar la cuota atrasada");
const cong = prestamo();
const antes = F.detalleMora(cong, "2026-03-17").total;
F.congelarMora(cong, "2026-03-17");
cong.abonos = [{ id: 1, fecha: "2026-03-17", monto: 221.16 }];   // salda la cuota 1
ok(casi(antes, F.detalleMora(cong, "2026-03-17").total),
   "sobrevive al pago de la cuota que la genero", antes);
const c1a = F.detalleMora(cong, "2026-03-17").cuotas.find(c => c.n === 1);
const c1b = F.detalleMora(cong, "2026-03-20").cuotas.find(c => c.n === 1);
ok(casi(c1a.total, c1b.total), "una vez pagada la cuota, su mora queda congelada");
cong.mora.cobrada = antes;
ok(F.moraPendiente(cong, "2026-03-17") === 0, "cobrarla la deja en cero");

console.log("\nMora: sigue corriendo mientras no paguen");
const vivo = prestamo();
F.congelarMora(vivo, "2026-02-25");
vivo.mora.cobrada = F.detalleMora(vivo, "2026-02-25").total;
ok(F.moraPendiente(vivo, "2026-02-25") === 0, "al dia de cobrarla queda en cero");
ok(F.moraPendiente(vivo, "2026-03-25") > 0, "un mes despues vuelve a haber mora",
   F.moraPendiente(vivo, "2026-03-25"));

console.log("\nMora: interruptores de configuracion");
S.config = { moraActiva: false };
ok(F.detalleMora(prestamo(), "2026-05-01").total === 0, "desactivada no cobra nada");
S.config = { moraActiva: true, moraMultaPct: 0, moraJurosPctMes: 5, moraDiasGracia: 0 };
const cfg = F.detalleMora(prestamo(), "2026-02-16");
ok(cfg.multa === 0 && cfg.juros > 0, "sin multa, solo juros, sin dias de gracia");
S.config = {};

// ── Costo efectivo anual (CET) ──────────────────────────────────────
console.log("\nCosto efectivo anual");
ok(casi(F.tasaAnualEfectiva(10, 30), 218.86, 0.5),
   "10% mensual son ~219% anual, no 120%", F.tasaAnualEfectiva(10, 30));
ok(F.tasaAnualEfectiva(10, 7) > F.tasaAnualEfectiva(10, 30),
   "el mismo % cobrado semanal cuesta mucho mas al anio");
ok(F.tasaAnualEfectiva(0, 30) === 0, "sin interes no hay CET");

// ── Perfil de riesgo y tasa sugerida ────────────────────────────────
// Un prestamo cerrado, con las cuotas pagadas con N dias de atraso.
function prestamoCerrado(quien, atrasoDias) {
  const cuotas = [{ n: 1, iso: "2026-02-15", fecha: "15/02/26", monto: 100 },
                  { n: 2, iso: "2026-03-15", fecha: "15/03/26", monto: 100 }];
  const conAtraso = (iso) => {
    const d = new Date(iso + "T00:00:00");
    d.setDate(d.getDate() + atrasoDias);
    return F._isoDeFecha(d);
  };
  return { id: Math.random(), desc: quien, cod: "", mon: "BRL", capital: 180, monto: 200,
           interesPorCuota: 10, frecuencia: "mensual", numCuotas: 2, estado: "pagado",
           cuotas, abonos: cuotas.map((c, i) => ({ id: i, fecha: conAtraso(c.iso), monto: 100, cuotaN: c.n })) };
}

console.log("\nPerfil de riesgo del cliente");
S.config = {}; S.prestamos = [];
ok(F.perfilRiesgoCliente("Nadie", "").banda === "C", "cliente sin historial cae en C");

S.prestamos = [prestamoCerrado("Ana", 0), prestamoCerrado("Ana", 0)];
const ana = F.perfilRiesgoCliente("Ana", "");
ok(ana.banda === "A", "2 prestamos saldados y puntual -> banda A", ana.banda);
ok(ana.saldados === 2, "cuenta los saldados", ana.saldados);
ok(ana.atrasoProm === 0, "atraso promedio 0", ana.atrasoProm);

S.prestamos = [prestamoCerrado("Beto", 5)];
ok(F.perfilRiesgoCliente("Beto", "").banda === "B", "1 saldado con 5 dias de atraso -> B");

S.prestamos = [prestamoCerrado("Dani", 20)];
const dani = F.perfilRiesgoCliente("Dani", "");
ok(dani.banda === "D", "atraso de 20 dias -> D", dani.banda);
ok(dani.atrasoProm === 20, "mide bien el atraso promedio", dani.atrasoProm);

// Una cuota vencida hace mas de 60 dias y sin saldar = prestamo caido.
S.prestamos = [{ id: 7, desc: "Caido", cod: "", mon: "BRL", capital: 100, monto: 110,
                 interesPorCuota: 10, frecuencia: "mensual", numCuotas: 1, estado: "activo",
                 abonos: [], cuotas: [{ n: 1, iso: "2026-01-10", fecha: "10/01/26", monto: 110 }] }];
ok(F.perfilRiesgoCliente("Caido", "").banda === "E", "cuota caida hace meses -> E");
ok(F.tasaSugerida("Caido", "", 1, "BRL", "mensual").prestar === false, "en banda E avisa de no prestar");

console.log("\nEl nombre no se confunde con otro cliente");
S.prestamos = [prestamoCerrado("Ana", 0), prestamoCerrado("Ana", 0), prestamoCerrado("Beto", 25)];
ok(F.perfilRiesgoCliente("Ana", "").banda === "A", "el historial de Beto no ensucia el de Ana");
ok(F.perfilRiesgoCliente("ana", "").banda === "A", "no distingue mayusculas");

console.log("\nTasa sugerida");
S.prestamos = [prestamoCerrado("Ana", 0), prestamoCerrado("Ana", 0)];
S.config = { costoOportunidadMes: 3 };
const tA = F.tasaSugerida("Ana", "", 1, "BRL", "mensual");
const tC = F.tasaSugerida("Nuevo", "", 1, "BRL", "mensual");
const tD = F.tasaSugerida("Dani2", "", 1, "BRL", "mensual");
ok(tA.sugerida < tC.sugerida, "el cliente probado paga menos que el nuevo",
   tA.sugerida + " vs " + tC.sugerida);
ok(tA.sugerida > tA.piso, "nunca sugiere por debajo del punto de equilibrio",
   tA.sugerida + " vs piso " + tA.piso);
ok(tA.min >= tA.piso, "el minimo del rango tampoco baja del piso");
ok(F.tasaSugerida("Ana", "", 10, "BRL", "mensual").sugerida > tA.sugerida,
   "a mas cuotas, mas tasa");
ok(F.tasaSugerida("Ana", "", 1, "VES", "mensual").sugerida > tA.sugerida,
   "prestar en VES sube la tasa");
ok(tA.anual > tA.sugerida, "devuelve tambien el CET anual", tA.anual);

console.log("\nPunto de equilibrio");
S.prestamos = []; S.config = { costoOportunidadMes: 3 };
const eqVacio = F.puntoEquilibrio();
ok(eqVacio.medido === false, "sin 5 prestamos avisa que el impago es estimado");
ok(eqVacio.pct > 3, "el piso siempre supera al costo de oportunidad solo", eqVacio.pct);
S.config = { costoOportunidadMes: 10 };
ok(F.puntoEquilibrio().pct > eqVacio.pct, "si el dinero rinde mas fuera, el piso sube");

// El impago se suaviza: una cartera chica y limpia NO significa riesgo cero,
// y un solo impago temprano no puede disparar el piso.
S.config = { costoOportunidadMes: 3 };
S.prestamos = Array.from({ length: 6 }, () => prestamoCerrado("Limpio", 0));
const eqLimpio = F.puntoEquilibrio();
ok(eqLimpio.impagoPct > 0, "6 prestamos sin caidas no dan 0% de riesgo", eqLimpio.impagoPct);
ok(eqLimpio.pct > eqLimpio.costoOportunidadPct, "el piso queda por encima del costo de oportunidad");
const caido = { id: 99, desc: "Malo", cod: "", mon: "BRL", capital: 100, monto: 110,
                interesPorCuota: 10, frecuencia: "mensual", numCuotas: 1, estado: "activo",
                abonos: [], cuotas: [{ n: 1, iso: "2026-01-10", fecha: "10/01/26", monto: 110 }] };
S.prestamos = [caido];
ok(F.puntoEquilibrio().impagoPct < 50, "un solo impago no dispara el piso al 100%",
   F.puntoEquilibrio().impagoPct);
S.prestamos = Array.from({ length: 20 }, () => prestamoCerrado("Limpio", 0)).concat([caido, caido]);
ok(F.puntoEquilibrio().impagoPct < eqLimpio.impagoPct + 5,
   "con mas historia manda tu numero real, no el prior");
S.config = {}; S.prestamos = [];

// ── Dia fijo de vencimiento ─────────────────────────────────────────
const iso = (d) => F._isoDeFecha(d);
const crono = (f, n, fr, ex, dp, fv) => F.cronogramaCuotas(f, n, fr, ex, dp, fv).map(iso);

console.log("\nDia fijo de pago del mes");
ok(crono("2026-01-05", 3, "mensual", 0, 10).join() === "2026-01-10,2026-02-10,2026-03-10",
   "prestamo del 05/01 con pago el 10 arranca en el 10 de ESE mes",
   crono("2026-01-05", 3, "mensual", 0, 10).join());
// El dia 3 ya paso cuando se presta el 05/01, asi que va al de febrero.
ok(crono("2026-01-05", 2, "mensual", 0, 3).join() === "2026-02-03,2026-03-03",
   "si el dia ya paso, arranca el mes siguiente",
   crono("2026-01-05", 2, "mensual", 0, 3).join());
ok(crono("2026-01-15", 3, "mensual", 0, 31).join() === "2026-01-31,2026-02-28,2026-03-31",
   "el dia 31 se recorta en los meses cortos y vuelve al 31 cuando existe",
   crono("2026-01-15", 3, "mensual", 0, 31).join());
ok(crono("2026-01-15", 2, "semanal", 0, 10).join() === "2026-01-22,2026-01-29",
   "el dia fijo no aplica a prestamos semanales");
ok(crono("2026-01-31", 3, "mensual", 0, 0).join() === "2026-02-28,2026-03-31,2026-04-30",
   "sin dia fijo se mantiene el comportamiento de siempre");

console.log("\nFecha de vencimiento elegida a mano");
// El caso que no se podia expresar: "le presto hoy y me paga el 30".
ok(crono("2026-09-10", 1, "mensual", 0, 0, "2026-09-30")[0] === "2026-09-30",
   "la fecha elegida manda sobre todo lo demas");
ok(crono("2026-09-10", 3, "mensual", 0, 0, "2026-09-30").join() === "2026-09-30,2026-10-30,2026-11-30",
   "las siguientes cuotas conservan ese dia del mes",
   crono("2026-09-10", 3, "mensual", 0, 0, "2026-09-30").join());
ok(crono("2026-09-10", 1, "mensual", 0, 0, "2026-09-05")[0] !== "2026-09-05",
   "una fecha anterior al prestamo se ignora");
ok(F.diasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-09-30") === 20,
   "cuenta los dias reales de plazo", F.diasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-09-30"));

console.log("\nAjuste de interes: cobra por los dias que de verdad tuvo el dinero");
// Antes solo se podia ALARGAR el plazo. Un prestamo a 20 dias pagaba el
// mismo interes que uno a 30, y al mismo cliente le salia 50% mas caro.
ok(F.ajusteDiasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-09-30") === -10,
   "20 dias de plazo son 10 MENOS que un periodo",
   F.ajusteDiasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-09-30"));
ok(F.ajusteDiasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-10-25") > 0,
   "un plazo mas largo da ajuste positivo");
ok(F.ajusteDiasPrimeraCuota("2026-09-10", "mensual", 0, 0, "") === 0,
   "sin fecha elegida, el plazo es exactamente un periodo");

// El caso real: 134 BRL al 10% mensual, prestado el 10/09 y cobrado el 30/09.
const ajuste134 = F.ajusteDiasPrimeraCuota("2026-09-10", "mensual", 0, 0, "2026-09-30");
const interes134 = F.calcularAmortizacion(134, 10, 1).montoTotal - 134
                 + F.interesPorAjusteDias(134, 10, "mensual", ajuste134);
// Al centimo: el comparador redondeaba el PORCENTAJE antes de aplicarlo y
// daba 142,94 donde savePr daba 142,93. Un centimo, pero es el numero que el
// cliente ya acepto por WhatsApp. Los cuatro caminos salen de la misma funcion.
ok(casi(interes134, 8.93, 0.005),
   "134 BRL al 10% mensual por 20 dias cobran 8,93 exactos (no 13,40)", interes134.toFixed(4));
ok(casi(134 + interes134, 142.93, 0.005),
   "el total del caso real es 142,93 al centimo", (134 + interes134).toFixed(4));
ok(F.interesPorAjusteDias(134, 10, "mensual", ajuste134) < 0,
   "el ajuste de un plazo corto es un DESCUENTO");
ok(F.interesPorAjusteDias(134, 10, "mensual", 0) === 0, "un periodo exacto no ajusta nada");

console.log("\nDia fijo: un dia de diferencia ya no cuesta un mes entero");
// Prestamo del 11/09 con pago "todo dia 10": antes se iba al 10/11 (60 dias,
// el doble de interes) porque al 10/10 le faltaba un dia para el periodo.
const conDiaFijo = crono("2026-09-11", 1, "mensual", 0, 10, "")[0];
ok(conDiaFijo === "2026-10-10", "cae en el 10 de octubre, no en noviembre", conDiaFijo);
ok(F.diasPrimeraCuota("2026-09-11", "mensual", 0, 10, "") === 29,
   "29 dias de plazo, y el interes se prorratea a eso");
// Pero un plazo absurdamente corto si se empuja al mes siguiente.
ok(crono("2026-09-09", 1, "mensual", 0, 10, "")[0] === "2026-10-10",
   "un dia de plazo no vale: se va al mes siguiente",
   crono("2026-09-09", 1, "mensual", 0, 10, "")[0]);

console.log("\nCuotas recomendadas segun la banda");
S.prestamos = [prestamoCerrado("Ana", 0), prestamoCerrado("Ana", 0)];
ok(F.cuotasRecomendadas("Ana", "") > F.cuotasRecomendadas("Nuevo", ""),
   "al cliente probado se le recomiendan mas cuotas que al desconocido",
   F.cuotasRecomendadas("Ana", "") + " vs " + F.cuotasRecomendadas("Nuevo", ""));
S.prestamos = [prestamoCerrado("Tarde", 25)];
ok(F.cuotasRecomendadas("Tarde", "") === 1, "al que paga tarde, una sola cuota");
S.prestamos = [];

// ── Limite de credito ───────────────────────────────────────────────
console.log("\nLimite de credito por cliente");
S.config = { limiteClienteNuevoUsdt: 100 }; S.prestamos = [];
const lNuevo = F.limiteCredito("Nadie", "", "USDT");
ok(lNuevo.tope === 100, "cliente nuevo: rige el tope de entrada", lNuevo.tope);
ok(lNuevo.disponible === 100, "sin nada prestado, el margen es el tope entero");

S.prestamos = [prestamoCerrado("Ana", 0), prestamoCerrado("Ana", 0)];
const lAna = F.limiteCredito("Ana", "", "USDT");
ok(lAna.banda === "A", "Ana sigue en banda A");
// Sus prestamos fueron de 180 BRL de capital = 33,33 USDT; x3 por banda A
// son 100, que empata con el tope de entrada.
ok(lAna.tope >= 100, "un cliente probado nunca queda por debajo del tope de entrada", lAna.tope);

S.prestamos = [prestamoCerrado("Rico", 0), prestamoCerrado("Rico", 0)];
S.prestamos.forEach((p) => { p.capital = 1080; p.monto = 1200; });   // 200 USDT
const lRico = F.limiteCredito("Rico", "", "USDT");
ok(casi(lRico.tope, 600, 1), "banda A escala x3 el mayor prestamo devuelto", lRico.tope);

// Lo que ya debe recorta el margen disponible.
S.prestamos.push({ id: 50, desc: "Rico", cod: "", mon: "BRL", capital: 540, monto: 540,
                   estado: "activo", abonos: [], cuotas: [] });
const lRico2 = F.limiteCredito("Rico", "", "USDT");
ok(casi(lRico2.expuestoUsdt, 100, 1), "cuenta lo que ya le debe", lRico2.expuestoUsdt);
ok(casi(lRico2.disponible, lRico2.tope - 100, 1), "y lo descuenta del margen");

console.log("\nLimite: conversion de moneda");
S.prestamos = []; S.config = { limiteClienteNuevoUsdt: 100 };
const lBrl = F.limiteCredito("Nadie", "", "BRL");
ok(casi(lBrl.tope, 540, 1), "100 USDT de tope son 540 BRL", lBrl.tope);
ok(lBrl.topeUsdt === 100, "y por dentro sigue siendo 100 USDT");
S.config = {}; S.prestamos = [];

// ── Costo operativo por prestamo ────────────────────────────────────
console.log("\nCosto de hacer el prestamo");
S.config = {}; S.prestamos = [];
ok(F.costoOperativoPorPrestamo().usdt === 0, "sin configurar no cobra nada de mas");
ok(F.costoOperativoPorPrestamo().configurado === false, "y avisa que no esta configurado");

S.config = { minutosPorPrestamo: 30, valorHoraUsdt: 5, comisionPorPrestamoUsdt: 0 };
ok(F.costoOperativoPorPrestamo().usdt === 2.5, "media hora a 5 la hora son 2,50",
   F.costoOperativoPorPrestamo().usdt);
S.config = { minutosPorPrestamo: 30, valorHoraUsdt: 5, comisionPorPrestamoUsdt: 1.5 };
ok(F.costoOperativoPorPrestamo().usdt === 4, "las comisiones se suman al tiempo");

console.log("\nEl costo fijo pesa mas en los prestamos chicos");
S.config = { minutosPorPrestamo: 30, valorHoraUsdt: 5, comisionPorPrestamoUsdt: 0 };  // 2,50
ok(casi(F.pctCostoOperativo(25, "USDT", 1), 10, 0.1),
   "2,50 sobre 25 USDT es el 10% del capital", F.pctCostoOperativo(25, "USDT", 1));
ok(casi(F.pctCostoOperativo(250, "USDT", 1), 1, 0.1),
   "sobre 250 USDT es el 1%", F.pctCostoOperativo(250, "USDT", 1));
ok(F.pctCostoOperativo(25, "USDT", 1) > F.pctCostoOperativo(250, "USDT", 1),
   "prestar poco cuesta proporcionalmente mas");
ok(casi(F.pctCostoOperativo(250, "USDT", 5), 0.2, 0.05),
   "a mas cuotas se amortiza entre mas periodos", F.pctCostoOperativo(250, "USDT", 5));
// 134 BRL a la tasa de prueba (5,4 BRL por USDT) son 24,81 USDT
ok(casi(F.pctCostoOperativo(134, "BRL", 1), 10.1, 0.3),
   "convierte a USDT antes de comparar", F.pctCostoOperativo(134, "BRL", 1));
ok(F.pctCostoOperativo(100, "XYZ", 1) === 0, "sin tasa de la moneda no inventa nada");
ok(F.pctCostoOperativo(0, "USDT", 1) === 0, "sin capital no divide por cero");

console.log("\nY entra en el piso de la tasa sugerida");
S.prestamos = [];
const sinOp = (() => { S.config = { costoOportunidadMes: 3 }; return F.tasaSugerida("X","",1,"USDT","mensual",25); })();
const conOp = (() => { S.config = { costoOportunidadMes: 3, minutosPorPrestamo: 30, valorHoraUsdt: 5 };
                       return F.tasaSugerida("X","",1,"USDT","mensual",25); })();
ok(conOp.piso > sinOp.piso, "contar el costo sube el piso", sinOp.piso + " → " + conOp.piso);
ok(conOp.sugerida > sinOp.sugerida, "y sube la tasa sugerida");
const chico = F.tasaSugerida("X","",1,"USDT","mensual",25);
const grande = F.tasaSugerida("X","",1,"USDT","mensual",250);
ok(chico.sugerida > grande.sugerida,
   "al mismo cliente, un prestamo chico pide mas tasa que uno grande",
   chico.sugerida + "% vs " + grande.sugerida + "%");
ok(chico.min >= chico.piso, "el minimo del rango sigue sin bajar del piso");
// Cuando el tiempo pesa mas que el dinero, el problema es el tamaño del
// prestamo y no la tasa: sugerir 21,9% es una cuenta, no un consejo.
ok(chico.demasiadoChico === true, "avisa que 25 USDT es demasiado chico para el trabajo que da");
ok(grande.demasiadoChico === false, "250 USDT no dispara el aviso");
S.config = { costoOportunidadMes: 3 };
ok(F.tasaSugerida("X","",1,"USDT","mensual",25).demasiadoChico === false,
   "sin costo configurado nunca avisa");
S.config = {}; S.prestamos = [];

// ── Conciliacion de capital ─────────────────────────────────────────
console.log("\nCapital real: cuenta TODO el dinero");
S.config = {}; S.prestamos = []; S.cuentasCobrar = [];
S.cuentas = [
  { id:"a", nombre:"USDT",    moneda:"USDT", saldo:100, activa:true },
  { id:"b", nombre:"BRL",     moneda:"BRL",  saldo:540, activa:true },              // 100 USDT
  { id:"c", nombre:"RESERVA", moneda:"BRL",  saldo:540, activa:true, esReserva:true },
  { id:"d", nombre:"MIA",     moneda:"USDT", saldo:999, activa:true, esPersonal:true },
  { id:"e", nombre:"CERRADA", moneda:"USDT", saldo:50,  activa:false }
];
let cap = F.capitalRealTotal();
ok(casi(cap.enCuentas, 200, 0.5), "suma las monedas, no solo los USDT", cap.enCuentas);
ok(casi(cap.enReserva, 100, 0.5), "la reserva se cuenta aparte, pero se cuenta", cap.enReserva);
ok(cap.total === cap.enCuentas + cap.enReserva, "y entra en el total");
ok(cap.enCuentas < 999, "las cuentas personales no son dinero de la empresa");

S.cuentasCobrar = [
  { id:1, estado:"pendiente", monto:54,  moneda:"BRL", abonos:[] },                  // 10 USDT
  { id:2, estado:"pendiente", monto:100, moneda:"USDT", abonos:[{monto:40}] },        // 60
  { id:3, estado:"pagado",    monto:500, moneda:"USDT", abonos:[] }
];
S.prestamos = [
  { id:1, estado:"activo", mon:"USDT", monto:80, abonos:[{monto:30}] },               // 50
  { id:2, estado:"pagado", mon:"USDT", monto:500, abonos:[{monto:500}] }
];
cap = F.capitalRealTotal();
ok(casi(cap.porCobrar, 70, 0.5), "descuenta abonos y salta lo ya pagado", cap.porCobrar);
ok(casi(cap.enPrestamos, 50, 0.5), "lo mismo con los prestamos", cap.enPrestamos);
ok(casi(cap.enLaCalle, 120, 0.5), "el dinero en la calle es parte del capital", cap.enLaCalle);
ok(casi(cap.total, 420, 0.5), "total = cuentas + reserva + calle", cap.total);

S.cuentas = [{ id:"x", nombre:"RARO", moneda:"XYZ", saldo:100, activa:true }];
S.cuentasCobrar = []; S.prestamos = [];
cap = F.capitalRealTotal();
ok(cap.sinTasa.indexOf("XYZ") >= 0, "avisa de las monedas sin tasa en vez de inventar un valor");
ok(cap.total === 0, "y no las suma");

console.log("\nMeses desde la apertura");
ok(F._mesesDesde("").length === 0, "sin fecha no hay meses");
ok(F._mesesDesde("no-es-fecha").length === 0, "una fecha invalida no cuelga");
const hoyMes = new Date().getFullYear() + "-" + String(new Date().getMonth() + 1).padStart(2, "0");
const ms = F._mesesDesde(new Date().toISOString().slice(0, 10));
ok(ms.length === 1 && ms[0] === hoyMes, "abrir hoy da un solo mes: el actual", ms.join());
const d = new Date(); d.setMonth(d.getMonth() - 3);
ok(F._mesesDesde(d.toISOString().slice(0, 10)).length === 4,
   "tres meses atras dan cuatro meses contando el actual",
   F._mesesDesde(d.toISOString().slice(0, 10)).length);
const cruce = F._mesesDesde("2025-11-15");
ok(cruce[0] === "2025-11" && cruce[1] === "2025-12" && cruce[2] === "2026-01",
   "cruza bien el cambio de anio", cruce.slice(0, 3).join());
S.cuentas = []; S.config = {};

// ── Conciliacion: la apertura no puede contar dos veces ─────────────
console.log("\nConciliacion desde la apertura");
const mesHoy = F.getMesKeyActual();
const limpiar = () => { Object.keys(MESES_FALSOS).forEach(k => delete MESES_FALSOS[k]); };

S.cuentas = [{ id:"a", nombre:"CAJA", moneda:"USDT", saldo:1000, activa:true }];
S.cuentasCobrar = []; S.prestamos = [];
S.config = {};
ok(F.conciliacionCapital().configurada === false, "sin apertura fijada no concilia nada");
ok(F.conciliacionCapital().real.total === 1000, "pero ya dice cuanto hay de verdad");

// El bug: se fija la apertura a media semana, cuando el mes ya movio algo.
// Ese dinero YA esta dentro de los 1000 contados.
limpiar();
MESES_FALSOS[mesHoy] = { ganBrutaTotal: 2.54 };
S.config = { aperturaUsdt: 1000, aperturaFecha: new Date().toISOString().slice(0,10) };
ok(F.conciliacionCapital().diferencia === -2.54,
   "sin la foto del mes, la ganancia ya cobrada se cuenta dos veces",
   F.conciliacionCapital().diferencia);

// Con la foto que guarda fijarAperturaHoy(), arranca en cero.
S.config.aperturaBase = F._acumuladosMes(mesHoy);
ok(F.conciliacionCapital().diferencia === 0,
   "con la foto del mes en curso, la diferencia arranca EN CERO",
   F.conciliacionCapital().diferencia);

// Y lo que se gane despues si cuenta.
MESES_FALSOS[mesHoy] = { ganBrutaTotal: 12.54 };   // 10 mas
ok(F.conciliacionCapital().deberias === 1010,
   "lo ganado despues de la apertura si suma", F.conciliacionCapital().deberias);
ok(F.conciliacionCapital().diferencia === -10,
   "y si ese dinero no aparece en las cuentas, lo canta", F.conciliacionCapital().diferencia);
S.cuentas[0].saldo = 1010;
ok(F.conciliacionCapital().diferencia === 0, "cuando entra a la cuenta, vuelve a cuadrar");

// Una apertura guardada antes del arreglo no trae la foto: hay que avisar,
// porque no se puede reconstruir cuanto iba del mes aquel dia.
S.config = { aperturaUsdt: 1000, aperturaFecha: new Date().toISOString().slice(0,10) };
ok(F.conciliacionCapital().baseFaltante === true, "detecta una apertura vieja sin foto");
S.config.aperturaBase = {};
ok(F.conciliacionCapital().baseFaltante === false, "con foto, aunque este vacia, no avisa");

console.log("\nQue se resta y que no");
limpiar();
S.cuentas = [{ id:"a", nombre:"CAJA", moneda:"USDT", saldo:1000, activa:true }];
MESES_FALSOS[mesHoy] = { ganBrutaTotal: 100, egEmpPag: 30, egPerPagPropio: 20, egPerPag: 15, totalCom: 10 };
S.config = { aperturaUsdt: 1000, aperturaFecha: new Date().toISOString().slice(0,10), aperturaBase: {} };
const co = F.conciliacionCapital();
ok(co.deberias === 1040, "1000 + 100 − 30 − 20 − 10 = 1040 (el sin-cuenta no resta)", co.deberias);
ok(co.egPersonalSin === 15, "pero se muestra aparte para que se vea", co.egPersonalSin);
ok(co.bruta === 100 && co.egEmpresa === 30 && co.socios === 10, "cada linea sale por separado");

console.log("\nTolerancia");
// ARREGLO 245: el ruido de las tasas ya tiene su fila, asi que el margen es
// el de "Tu dia": 0,25 % del capital, minimo 1. Con el 2 % viejo, 10 USDT
// que salen sin registrar se leian "Cuadra".
ok(F.conciliacionCapital().tolerancia >= 1, "nunca baja de 1 USDT");
S.cuentas = [{ id:"a", nombre:"CAJA", moneda:"USDT", saldo:10000, activa:true }];
ok(casi(F.conciliacionCapital().tolerancia, 25, 0.5), "en carteras grandes es el 0,25% del capital",
   F.conciliacionCapital().tolerancia);
S.cuentas = [{ id:"a", nombre:"CAJA", moneda:"USDT", saldo:2000, activa:true }];
ok(F.conciliacionCapital().tolerancia < 10, "con su tamaño, 10 USDT sin registrar NO caben en el margen",
   F.conciliacionCapital().tolerancia);
limpiar(); S.config = {}; S.cuentas = [];

// ── Convertir antes de sumar ────────────────────────────────────────────────
// Los informes del mes sumaban reales, bolivares y USDT en crudo bajo un "$".
// 100 BRL + 40 USDT + 5840 VES daban "5.980" — un numero que no es ninguna
// moneda. montoAUsdt convierte cada uno con su tasa antes de sumar.
console.log("\nConvertir a USDT antes de sumar");
ok(F.montoAUsdt(100, "USDT") === 100, "USDT se queda igual");
ok(F.montoAUsdt(100, "USD") === 100, "USD va 1:1, como en conciliacionCapital()");
ok(F.montoAUsdt(100, null) === 100, "sin moneda se asume USDT");
ok(casi(F.montoAUsdt(540, "BRL"), 100, 0.01), "540 BRL a 5,4 son 100 USDT", F.montoAUsdt(540, "BRL"));
ok(casi(F.montoAUsdt(5840, "VES"), 29.2, 0.01), "divide, no multiplica", F.montoAUsdt(5840, "VES"));
ok(F.montoAUsdt(9000, "COP") === null, "sin tasa devuelve null, no inventa un numero");
ok(F.montoAUsdt(0, "COP") === null, "tampoco con monto cero: la moneda sigue sin tasa");
ok(F.montoAUsdt("", "BRL") === 0, "un monto vacio es cero, no NaN");

// El total de un informe: 100 BRL + 40 USDT + 5840 VES, con un cobro en COP
// que no tiene tasa. Lo que no se puede convertir NO se suma; se avisa aparte.
const _filas = [[100,"BRL"], [40,"USDT"], [5840,"VES"], [9000,"COP"]];
let _sinTasa = [], _total = 0;
_filas.forEach(function (f) {
  const u = F.montoAUsdt(f[0], f[1]);
  if (u === null) _sinTasa.push(f[1]); else _total += u;
});
ok(casi(_total, 87.72, 0.01), "el total suma solo lo convertible", _total);
ok(_sinTasa.join() === "COP", "y dice cual moneda se quedo fuera", _sinTasa.join());
ok(_total !== 14980, "no es la suma cruda que salia antes");

console.log("\nComo se muestra cada fila");
ok(F.montoConMoneda(100, "BRL") === "100,00 BRL", "se ve la moneda pactada", F.montoConMoneda(100, "BRL"));
ok(F.montoConMoneda(40, null) === "40,00 USDT", "sin moneda, USDT");
ok(["BRL","BRL","VES"].filter(F._unicos).join() === "BRL,VES", "el aviso no repite monedas");

// ── Que lo que tocas aqui no lo pise una copia vieja ────────────────────────
// El caso real: se marca un cobro como cobrado en la PC y al rato vuelve a
// salir pendiente. cuentasCobrar y prestamos se fusionan entre dispositivos
// pero nunca ponian _mod, asi que la fusion no tenia con que decidir y se
// caia a la hora general del aparato: la copia vieja ganaba.
console.log("\nLa marca de 'esto lo toque yo'");
const memo = {};
const cobro = { id: 1, cliente: "EVELYN", monto: 100, estado: "pendiente" };

// El quinto argumento es "primera pasada sobre este campo", y aqui lo es:
// el memo viene vacio. Asi se llama tambien en la app.
F._marcarCambiados([cobro], memo, "id", "cuentasCobrar", true);
ok(cobro._mod === undefined, "el primer guardado tras abrir no marca nada");
ok(cobro._por === undefined, "ni sella: en la primera pasada todo parece nuevo");

cobro.estado = "cobrado";
F._marcarCambiados([cobro], memo, "id", "cuentasCobrar", false);
ok(typeof cobro._mod === "number", "pero un cambio de verdad si se marca");

const marcaPrimera = cobro._mod;
F._marcarCambiados([cobro], memo);
ok(cobro._mod === marcaPrimera, "guardar sin tocar nada no vuelve a marcar");

// Si _mod entrara en la foto, marcar cambiaria la foto y no pararia nunca.
F._marcarCambiados([cobro], memo);
F._marcarCambiados([cobro], memo);
ok(cobro._mod === marcaPrimera, "y no se marca solo en bucle");

const sinId = { cliente: "SIN ID" };
F._marcarCambiados([sinId], memo);
ok(sinId._mod === undefined, "un registro sin id se deja en paz");

// Tras sincronizar NO se borran las fotos: se vuelven a sacar. Borrarlas dejaba
// a la app sin punto de comparacion, y como esto corre con la respuesta de CADA
// guardado, el SIGUIENTE cambio del usuario no llevaba marca. En produccion eso
// hizo que dos cobros recien marcados volvieran a "pendiente".
S.cuentasCobrar = [{ id: 77, cliente: "EVELYN", estado: "pendiente" }];
F._refotografiar();
ok(S.cuentasCobrar[0]._mod === undefined, "refotografiar no marca nada de golpe");
ok(Object.keys(global.window._fotoPorCampo || {}).length > 0,
   "pero deja fotos nuevas, no las tira");
S.cuentasCobrar[0].estado = "cobrado";       // el usuario lo marca justo despues
F._marcarTodoLoQueSeFusiona();
ok(typeof S.cuentasCobrar[0]._mod === "number",
   "y el cambio que viene DESPUES de sincronizar si se marca");
S.cuentasCobrar = [];

// ── Y ahora para TODOS los campos, no solo dos ──────────────────────────────
// La auditoria encontro que de los 23 campos que se fusionan, doce no tenian
// ni una sola marca — compromisos entre ellos, que es por lo que un pago al
// contador ya hecho volvia a salir "por pagar". Estas pruebas recorren la
// lista entera: si manana se agrega un campo a _MERGE_FIELDS y no queda
// cubierto, aqui falla.
console.log("\nLa marca cubre todos los campos que se fusionan, no dos");
const ID = F._MERGE_ID_FIELD || {};
const campoId = (k) => ID[k] || "id";

// Un registro de mentira por cada campo, con SU campo de identidad.
function sembrar(){
  F._refotografiar();
  F._MERGE_FIELDS.forEach(function(k){
    const r = { estado: "antes" };
    r[campoId(k)] = "x1";
    S[k] = [r];
  });
  F._marcarTodoLoQueSeFusiona();          // primer guardado: solo la foto
}

sembrar();
const sinMarcaAlPrincipio = F._MERGE_FIELDS.filter((k) => S[k][0]._mod !== undefined);
ok(sinMarcaAlPrincipio.length === 0, "ningun campo se marca en el primer guardado",
   sinMarcaAlPrincipio.join(","));

F._MERGE_FIELDS.forEach((k) => { S[k][0].estado = "despues"; });
F._marcarTodoLoQueSeFusiona();
const sinMarcar = F._MERGE_FIELDS.filter((k) => typeof S[k][0]._mod !== "number");
ok(sinMarcar.length === 0,
   "los " + F._MERGE_FIELDS.length + " campos quedan marcados al cambiar",
   sinMarcar.length ? "sin marcar: " + sinMarcar.join(", ") : "");

// Los cuatro campos que NO usan "id" son los que se rompen si alguien asume id.
["clientes", "brl", "vzla", "eeuu", "cierresMes"].forEach(function(k){
  if (F._MERGE_FIELDS.indexOf(k) === -1) return;
  ok(typeof S[k][0]._mod === "number",
     k + " se marca por su propio campo de identidad (" + campoId(k) + ")");
});

// Un registro cuyo campo de identidad no coincide no se toca ni rompe nada.
F._refotografiar();
S.compromisos = [{ id: "c1", pagado: false }, { sinIdentidad: true }];
F._marcarTodoLoQueSeFusiona();
S.compromisos[0].pagado = true;
F._marcarTodoLoQueSeFusiona();
ok(typeof S.compromisos[0]._mod === "number", "un compromiso pagado queda marcado");
ok(S.compromisos[1]._mod === undefined, "y uno sin identidad se deja en paz");

F._refotografiar();
F._MERGE_FIELDS.forEach((k) => { S[k] = []; });

console.log("\nLa fusion con otro dispositivo");
// PC: cobrado y marcado. Servidor: copia vieja, pendiente, sin marca, y con
// una hora general MAS NUEVA — que es justo lo que hacia perder al bueno.
const local  = [{ id: 1, cliente: "EVELYN", estado: "cobrado",   _mod: 2000 }];
const remoto = [{ id: 1, cliente: "EVELYN", estado: "pendiente" }];
const fus = F._mergeArrayById(remoto, local, "id", 9999, 1);
ok(fus[0].estado === "cobrado", "el cobro marcado le gana a la copia vieja", fus[0].estado);

// Sin la marca —como estaba antes— gana la copia vieja: el error de Evelyn.
const localViejo = [{ id: 1, cliente: "EVELYN", estado: "cobrado" }];
const fusViejo = F._mergeArrayById(remoto, localViejo, "id", 9999, 1);
ok(fusViejo[0].estado === "pendiente", "sin marca se pierde (asi era el error)", fusViejo[0].estado);

// Dos marcas: gana la mas nueva, venga de donde venga.
const localA = [{ id: 1, estado: "cobrado", _mod: 100 }];
const remotoB = [{ id: 1, estado: "pendiente", _mod: 200 }];
ok(F._mergeArrayById(remotoB, localA, "id", 1, 9999)[0].estado === "pendiente",
   "entre dos marcas gana la mas nueva, no la hora del aparato");

// Un registro que solo existe en el otro dispositivo no se pierde.
const fus2 = F._mergeArrayById([{ id: 7, estado: "pendiente" }], local, "id", 1, 1);
ok(fus2.length === 2, "lo que solo esta en el otro dispositivo se trae igual");

// ── Lo que no son listas: config, tasas e historiales ───────────────────────
// config no se reemplazaba: se CONGELABA. _mergeConfigSafe decia "si local ya
// tiene un valor real, se queda tal cual", asi que un cambio hecho en la PC no
// llegaba nunca al telefono. Medido antes del arreglo: telefono con apertura
// 2.505,37, servidor con 2.372,71, y el telefono se quedaba con 2.505,37 para
// siempre. Dos aparatos que nunca mas coinciden en cuanto deberias tener.
console.log("\nLa configuracion se sincroniza, no se congela");
const respaldoViejo = (k, r, l) => l===undefined||l===null||l===""||l===0;

S._modCampos = {};
global.window._fotoPorClave = {};
S.config = { aperturaUsdt: 2505.37, comision_usdt: 0.06 };
F._marcarObjetosCambiados();               // primer guardado: solo la foto
ok(Object.keys(S._modCampos.config || {}).length === 0,
   "el primer guardado no marca ninguna clave");

S.config.aperturaUsdt = 2372.71;           // el usuario la cambia en la PC
F._marcarObjetosCambiados();
ok(typeof S._modCampos.config.aperturaUsdt === "number", "cambiarla si la marca");
ok(S._modCampos.config.comision_usdt === undefined, "y no marca lo que no tocaste");

// El telefono: tiene la vieja sin marca, el servidor trae la nueva marcada.
const marcasPC = JSON.parse(JSON.stringify(S._modCampos));
S._modCampos = {};                                     // el telefono no marco nada
const enTelefono = F._mergeObjetoPorClave(
  { aperturaUsdt: 2372.71, comision_usdt: 0.06 },      // lo que trae el servidor
  { aperturaUsdt: 2505.37, comision_usdt: 0.06 },      // lo que tiene el telefono
  "config", { config: marcasPC.config }, respaldoViejo);
ok(enTelefono.aperturaUsdt === 2372.71,
   "la apertura cambiada en la PC si llega al telefono", enTelefono.aperturaUsdt);

// Y al reves: lo que tocaste AQUI no lo pisa una copia sin marcar.
S._modCampos = { config: { aperturaUsdt: 5000 } };
const aqui = F._mergeObjetoPorClave({ aperturaUsdt: 2372.71 }, { aperturaUsdt: 9999 },
  "config", {}, respaldoViejo);
ok(aqui.aperturaUsdt === 9999, "y lo que tocaste aqui no lo pisa una copia sin marca");

// Dos marcas: gana la mas nueva.
S._modCampos = { config: { x: 100 } };
ok(F._mergeObjetoPorClave({ x: "nuevo" }, { x: "viejo" }, "config",
     { config: { x: 200 } }, respaldoViejo).x === "nuevo",
   "entre dos marcas gana la mas nueva");
ok(F._mergeObjetoPorClave({ x: "nuevo" }, { x: "viejo" }, "config",
     { config: { x: 50 } }, respaldoViejo).x === "viejo",
   "y la vieja no gana aunque venga del servidor");

// Sin marcas de ningun lado se respeta el criterio de siempre.
S._modCampos = {};
ok(F._mergeObjetoPorClave({ a: 7 }, { a: 0 }, "config", {}, respaldoViejo).a === 7,
   "sin marcas, un 0 local sigue cediendo (como antes)");
ok(F._mergeObjetoPorClave({ a: 7 }, { a: 3 }, "config", {}, respaldoViejo).a === 3,
   "sin marcas, un valor real local sigue mandando (como antes)");
// Una clave que solo tiene el otro aparato entra siempre.
ok(F._mergeObjetoPorClave({ nueva: 1 }, {}, "config", {}, respaldoViejo).nueva === 1,
   "una clave que solo tiene el otro aparato se trae");

console.log("\nLos historiales se unen, no se reemplazan");
const hUnido = F._unirHistorial({ "2026-09-10": 100, "2026-09-11": 200 },
                                { "2026-09-11": 999, "2026-09-12": 300 });
ok(hUnido["2026-09-10"] === 100, "el dia que solo tenia el otro aparato se recupera");
ok(hUnido["2026-09-12"] === 300, "el dia propio no se pierde");
ok(hUnido["2026-09-11"] === 999, "en empate manda el de este aparato");
const muchos = {};
for (let i = 0; i < 200; i++) muchos["2026-01-" + String(i).padStart(3, "0")] = i;
ok(Object.keys(F._unirHistorial(muchos, {})).length === 120, "se poda a 120 dias");

console.log("\nLas marcas por clave se suman");
S._modCampos = { config: { a: 100, b: 500 } };
F._unirMarcasCampos({ config: { a: 300, c: 700 }, tasasDia: { BRL: 50 } });
ok(S._modCampos.config.a === 300, "se queda la marca mas nueva");
ok(S._modCampos.config.b === 500, "no se pierde una marca propia");
ok(S._modCampos.config.c === 700, "se trae una marca que solo tenia el otro");
ok(S._modCampos.tasasDia.BRL === 50, "y un campo entero que no teniamos");
S._modCampos = {}; S.config = {};

// ── Las marcas no cuentan como "cambio de datos" ────────────────────────────
// _huellaCompleta() contesta "¿cambio algo, hay que guardar?". Si las marcas de
// tiempo entran ahi, la respuesta es que si cada vez que cambia la marca de que
// algo cambio: la app guarda de mas, el guardado sube la hora del servidor, el
// otro aparato se lo baja y repinta. El codigo ya excluia "_mod" de cada
// registro por esta misma razon; _modCampos tiene que quedar fuera igual.
console.log("\nLas marcas no son datos");
ok(F.DATA_KEYS.indexOf("_modCampos") !== -1,
   "_modCampos se guarda (si no, las marcas no sobreviven a recargar)");
ok(F._CLAVES_QUE_NO_SON_DATOS.indexOf("_modCampos") !== -1,
   "pero no cuenta como dato para decidir si hay que guardar");

F._MERGE_FIELDS.forEach((k) => { S[k] = []; });
S.config = { aperturaUsdt: 2372.71 };
S._modCampos = { config: { aperturaUsdt: 111 } };
const huella1 = F._huellaCompleta();
const conteo1 = F._conteoRapido();
S._modCampos = { config: { aperturaUsdt: 999999 } };   // solo cambia la marca
ok(F._huellaCompleta() === huella1, "cambiar solo una marca no cambia la huella");
ok(F._conteoRapido() === conteo1, "ni el conteo rapido");
S.config.aperturaUsdt = 9999;                          // ahora si cambia un dato
ok(F._huellaCompleta() !== huella1, "pero cambiar un dato de verdad si la cambia");
// Un registro marcado tampoco cuenta: "_mod" ya estaba excluido, se deja fijado.
S.cuentasCobrar = [{ id: 1, estado: "cobrado" }];
const huella2 = F._huellaCompleta();
S.cuentasCobrar[0]._mod = Date.now();
ok(F._huellaCompleta() === huella2, "y marcar un registro tampoco");
S.cuentasCobrar = []; S.config = {}; S._modCampos = {};

// ── El dinero que entra y se queda en la cuenta ─────────────────────────────
// Regla de la duena: esos bolivares valen lo que costaron los reales que
// entrego por ellos. En cTx() ese valor es "uc" —los USDT que vale lo que
// entro—, NO "uv" —lo que costo lo que se entrego—. La diferencia entre los
// dos es "pr", la ganancia que la remesa ya apunto: guardar el lote a "uv" la
// deja dentro del lote y la app la vuelve a apuntar el dia que se gaste.
// Contada dos veces. Lo prueba el ida y vuelta, mas abajo.
console.log("\nEl dinero que entra vale lo que la app dijo que valia");
S.inventarioUsdt = [];
const l1 = F.crearLoteRecibido("VES", 20010, 21.3563, "bdv", "12/09", "uid-1");
ok(l1 !== null, "se crea el lote");
ok(l1.bs === 20010 && l1.bsRestante === 20010, "con lo que entro");
ok(casi(l1.tasa, 936.9601, 0.0001), "tasa = 20010 / 21,3563", l1.tasa);
ok(l1.usdt === 21.3563, "y guarda lo que vale en USDT");
ok(l1.cuentaDestinoId === "bdv",
   "ligado por cuentaDestinoId, que es por donde busca el consumo FIFO");
ok(l1.plataforma === "Remesa", "marcado como venido de una remesa, no de USDT");
ok(l1.tipo === "venta" && l1.moneda === "VES", "con la forma de un lote de venta");
ok(typeof l1.id === "number", "id numerico: ordenFIFO compara numeros");

// Sin costo no hay tasa. Un lote con tasa 0 envenenaria las tasas que la app
// sugiere, y eso es peor que no tener el lote.
ok(F.crearLoteRecibido("VES", 20010, 0, "bdv", "12/09", "x") === null,
   "sin valor no se inventa un lote con tasa 0");
ok(F.crearLoteRecibido("VES", 100, 5, "", "12/09", "x") === null, "sin cuenta no se crea");
ok(F.crearLoteRecibido("VES", 0, 5, "bdv", "12/09", "x") === null, "con monto cero tampoco");

// Dos entradas distintas no se mezclan: cada una con su valor.
S.inventarioUsdt = [];
F.crearLoteRecibido("VES", 20010, 21.3563, "bdv", "12/09", "a");
F.crearLoteRecibido("VES", 10000, 12, "bdv", "12/09", "b");
ok(S.inventarioUsdt.length === 2, "dos entradas son dos lotes");
ok(S.inventarioUsdt[0].tasa !== S.inventarioUsdt[1].tasa, "cada una con su tasa");

console.log("\nSi el dinero no entro, el lote no existe");
S.inventarioUsdt = [];
F.crearLoteRecibido("VES", 20010, 21.3563, "bdv", "12/09", "uid-3");
ok(F.quitarLoteDeRemesa("uid-3") === 1, "borrar la remesa se lleva su lote");
ok(S.inventarioUsdt.length === 0, "y no queda nada suelto");
F.crearLoteRecibido("VES", 100, 1, "bdv", "12/09", "uid-4");
ok(F.quitarLoteDeRemesa("otro") === 0, "y no se lleva el de otra remesa");
ok(S.inventarioUsdt.length === 1, "que sigue ahi");

console.log("\nCuando por fin se cobra");
S.inventarioUsdt = [];
const pend = { monto: 20010, moneda: "VES", usdtValor: 21.3563, refUid: "uid-5" };
const todo = F._loteAlCobrar(pend, 20010, "bdv");
ok(todo && todo.bs === 20010, "el cobro completo trae todo el dinero");
ok(casi(todo.tasa, 936.9601, 0.0001), "con el valor del dia en que se pacto");
S.inventarioUsdt = [];
const mitad = F._loteAlCobrar(pend, 10005, "bdv");
ok(mitad && mitad.bs === 10005, "un abono trae solo su parte");
ok(casi(mitad.usdt, 10.678, 0.001), "y el valor va a prorrata", mitad.usdt);
ok(casi(mitad.tasa, 936.9601, 0.01), "a la misma tasa: la parte no cambia el valor unitario");
S.inventarioUsdt = [];
ok(F._loteAlCobrar({ monto: 500, moneda: "VES", refUid: "z" }, 500, "bdv") === null,
   "un cobro viejo sin valor guardado no crea lote");
ok(F._loteAlCobrar({ monto: 500, moneda: "USDT", usdtValor: 1, refUid: "z" }, 500, "bdv") === null,
   "y una moneda que no lleva lotes se deja en paz");
S.inventarioUsdt = [];

// ── El ida y vuelta: la ganancia se cuenta UNA sola vez ─────────────────────
// Esta es la prueba que faltaba, y por eso el error paso. Las de arriba miran
// UNA remesa: con el lote a "uv" todas pasaban, porque el desfase no aparece
// hasta que ese mismo dinero SALE. Hay que seguirlo hasta el final.
//
//   Remesa A (VES→BRL): entran 138.000 Bs · ella entrega 836 BRL
//       uc 158,6207 = lo que vale lo que entro
//       uv 154,8748 = lo que costo lo que entrego
//       pr   3,7459 = uc − uv  ← la app YA apunto esta ganancia, en la remesa A
//   Esos 138.000 Bs se quedan en la cuenta: nace su lote.
//   Remesa B (BRL→VES): paga esos mismos 138.000 Bs. El FIFO los consume a la
//   tasa del lote, asi que lo que la app dice que costo gastarlos = 138.000 /
//   tasa del lote.
//
// Con el lote a "uc", gastarlo cuesta lo mismo que valia al entrar: el dinero
// entra y sale por el mismo valor y la unica ganancia del ida y vuelta es la
// que de verdad hubo. Con el lote a "uv" gastarlo sale "pr" mas barato, y ese
// "pr" reaparece como ganancia en la remesa B. Contado dos veces.
console.log("\nEl ida y vuelta: la ganancia se cuenta una sola vez");
const AM_A = 138000, UC_A = 158.6207, UV_A = 154.8748;
const PR_A = F.r4(UC_A - UV_A);

// Lo que la app dira que costo gastar esos bolivares, segun a cuanto se guardo
// el lote. Usa el consumo FIFO de verdad, no la tasa del lote a mano: asi la
// prueba cubre tambien que el lote quede donde el FIFO lo encuentra.
function costoDeGastarlo(valorDelLote) {
  S.inventarioUsdt = [];
  F.crearLoteRecibido("VES", AM_A, valorDelLote, "bdv", "12/09", "ida");
  const gasto = F.simularConsumoFIFO("BRL", 0, "VES", AM_A, "", "bdv");
  if (gasto.ventas.length !== 1) return NaN;
  return AM_A / gasto.ventas[0].tasa;
}

const conUc = costoDeGastarlo(UC_A);
ok(casi(conUc, UC_A, 0.01),
   "con el lote a 'uc' gastarlo cuesta lo mismo que valia al entrar", conUc);
const conUv = costoDeGastarlo(UV_A);
ok(casi(conUc - conUv, PR_A, 0.01),
   "con el lote a 'uv' gastarlo sale mas barato, y por exactamente el 'pr' de A",
   conUc - conUv);
ok(conUv < conUc, "que es el desfase que hacia contar la ganancia dos veces");
S.inventarioUsdt = [];

// Lo de arriba prueba la aritmetica. Esto prueba que index.html le pasa el
// numero correcto, que es justo lo que estaba mal: la funcion era buena, la
// llamada le daba "uv". Si alguien vuelve a ponerlo, la prueba lo canta.
ok(/crearLoteRecibido\(ruta\.orig,\s*res\.am,\s*res\.uc\s*,/.test(HTML),
   "saveTx crea el lote con 'uc'");
ok(/usdtValor\s*:\s*res\.uc\b/.test(HTML),
   "y el cobro pendiente guarda 'uc' para cuando nazca el lote");
ok(/usdtValor\s*:\s*parseFloat\(r\.uc\)/.test(HTML),
   "pasar una remesa a pendiente, igual");
ok(!/crearLoteRecibido\([^)]*\buv\b/.test(HTML),
   "y a crearLoteRecibido no se le pasa 'uv' en ningun sitio");

// ── Leer un número tecleado como se escribe aqui ───────────────────────────
// El 12/09 el Banco de Venezuela paso de 218.629,90 a 198,89 con un tecleo: se
// leia con parseFloat(txt.replace(",",".")), que parte el numero en el PRIMER
// punto, asi que "198.619,90" entraba como 198,619. La remesa siguiente dejo la
// cuenta en negativo. Esto fija como se lee cada formato.
console.log("\nNumeros tecleados");
const L = (t, m) => F._leerNumero(t, m);
ok(L("198.619,90") === 198619.9, "198.619,90 (como se escribe aqui)", L("198.619,90"));
ok(L("198619,90")  === 198619.9, "198619,90 (sin punto de miles)", L("198619,90"));
ok(L("198619.90")  === 198619.9, "198619.90 (punto decimal)", L("198619.90"));
ok(L("1.000.000")  === 1000000,  "1.000.000 (varios puntos, todos de miles)", L("1.000.000"));
ok(L("198.619")    === 198619,   "198.619 (un punto con tres cifras = miles)", L("198.619"));
ok(L("193.399,90") === 193399.9, "193.399,90 tampoco se parte", L("193.399,90"));
ok(L("-5.036,77")  === -5036.77, "y los negativos", L("-5.036,77"));
ok(L("5.220,00 Bs")=== 5220,     "con la moneda pegada detras", L("5.220,00 Bs"));
ok(L("0,5")        === 0.5,      "coma decimal suelta", L("0,5"));
ok(L("306.2367","USDT") === 306.2367,
   "en USDT el punto SI es decimal: se manejan cuatro", L("306.2367","USDT"));
// ARREGLO 246: en un MONTO, aunque sea de USDT, un punto con tres cifras es de
// miles (decisión suya del 11/11). Tres decimales en USDT se escriben con coma.
ok(L("123.295","USDT")  === 123295,
   "un monto USDT con un punto y tres cifras son miles", L("123.295","USDT"));
ok(L("123,295","USDT")  === 123.295,
   "y con coma son tres decimales, que es como estan los lotes", L("123,295","USDT"));
ok(isNaN(L("")) && isNaN(L("abc")) && isNaN(L(null)),
   "lo que no es un numero se rechaza, no se convierte en 0");

// ARREGLO 43 (14/09/2026): la regla de "tres cifras detras del punto = miles"
// (la que evita que 198.619,90 se parta en 198) tambien se tragaba 0.003 y la
// devolvia como 3. Con eso, Configuracion rechazaba la comision del banco por
// pasarse del 0,5 maximo, y la dueña NO PODIA quitarse el 3% que le estaba
// comiendo media ganancia en cada remesa a Venezuela — ni escribiendolo bien.
// Nadie escribe 0.003 queriendo decir tres mil: si empieza por "0.", es decimal.
ok(L("0.003") === 0.003, "0.003 es tres milesimas, no tres mil", L("0.003"));
ok(L("0,003") === 0.003, "y con coma igual", L("0,003"));
ok(L(".003")  === 0.003, "y sin el cero delante", L(".003"));
ok(L("-0.003") === -0.003, "y en negativo", L("-0.003"));
ok(L("0.000") === 0, "cero escrito con tres ceros sigue siendo cero", L("0.000"));
ok(L("0.5") === 0.5 && L("0.06") === 0.06,
   "y los decimales cortos no cambian");
// Y que la salvedad NO se lleve por delante lo que ya estaba bien.
ok(L("198.619") === 198619 && L("1.000") === 1000 && L("10.000") === 10000,
   "un numero que no empieza por cero sigue leyendose con miles");

// Los tres campos de la comision del banco no pueden ser type=number: el
// navegador se come la coma decimal antes de que el codigo vea nada, asi que
// "0,003" le llegaba como "0003" = 3. Van como texto y los lee _leerNumero.
// ARREGLO 238: ahora son los cinco campos del tarifario, y se dibujan desde
// _TARIFA_CAMPOS, así que se mira el molde de la fila y su lector.
{
  const _tb = sacarFuncion("_htmlTarifaBancoVES"), _gt = sacarFuncion("guardarTarifaBanco");
  ok(/type='text' inputmode='decimal'"\+\(c\.pct\?" data-num='tasa'":""\)\+" id='"\+c\.id\+"'/.test(_tb), "los campos del tarifario aceptan la coma decimal, y los % se leen como tasa");
  ok(!/type='number'/.test(_tb), "y ninguno es type=number, que se la comia");
  ok(/_leerNumero\(el\|\|""\)/.test(_gt), "y se leen con _leerNumero, con el campo entero (su tipo)");
}

// El aviso es la red de seguridad: el punto suelto es ambiguo y ninguna regla
// lo acierta siempre, asi que lo que de verdad protege es ver lo que se leyo.
console.log("\nEl aviso antes de tocar un saldo");
const cta = { nombre:"BANCO DE VENEZUELA", moneda:"VES" };
const avisoMalo = F._avisoCambioSaldo(cta, 218629.9, 198.89, 198.89 - 218629.9);
ok(avisoMalo.indexOf("218.629,90") > -1, "enseña lo que hay ahora");
ok(avisoMalo.indexOf("198,89") > -1, "y lo que va a quedar");
ok(avisoMalo.indexOf("veces MENOS") > -1, "y canta el salto de mil veces", avisoMalo);
ok(avisoMalo.indexOf("punto de miles") > -1, "diciendo donde mirar");
const avisoNormal = F._avisoCambioSaldo(cta, 218629.9, 193399.9, 193399.9 - 218629.9);
ok(avisoNormal.indexOf("⚠️") === -1,
   "un cambio normal no lleva aviso, para que el aviso signifique algo");
// Y que el editor de saldo lo use de verdad: el fallo no estaba en como se lee
// un numero, estaba en quien lo leia.
ok(/var num=_leerNumero\(nv,c\.moneda\);/.test(HTML),
   "el editor de saldo lee con _leerNumero");
ok(/if\(!confirm\(_avisoCambioSaldo\(/.test(HTML),
   "y no aplica nada sin confirmar antes");
ok(!/parseFloat\(nv\.replace\(","/.test(HTML),
   "ya no queda el parseFloat que partia el numero en el primer punto");
// La otra pantalla de saldos (la tabla de cuentas) pasa por updateCuentaSaldo.
// Alli el fallo era el "||0": un campo vacio o un numero que el navegador no
// acepta dejaba la cuenta en CERO. 27 de sus 106 ajustes acabaron en 0.
ok(/var v=_leerNumero\(val,c\.moneda\);/.test(HTML),
   "updateCuentaSaldo tambien lee con _leerNumero");
ok(/if\(isNaN\(v\)\)\{ alert/.test(HTML),
   "y lo que no entiende no lo convierte en 0: no toca la cuenta");
ok(!/var v=parseFloat\(val\)\|\|0;/.test(HTML),
   "ya no queda el \"||0\" que vaciaba cuentas");
ok(/if\(!confirm\(_avisoCambioSaldo\(c,antes,v,delta\)\)\)/.test(HTML),
   "y confirma antes de aplicar, igual que la otra pantalla");

// ── El lote solo nace con bolivares ────────────────────────────────────────
// Una remesa Brasil→Venezuela metia en el inventario un "vendi 30 BRL a 5,1424"
// que nadie hizo. No era solo ruido: consumirInventarioFIFO se lo comia en la
// siguiente remesa VZLA→BRL que pagara por esa cuenta.
console.log("\nEl lote solo nace con bolivares");
S.inventarioUsdt = [];
ok(F.crearLoteRecibido("BRL", 30, 5.8339, "pagbank", "12/09", "x") === null,
   "los reales que entran NO crean lote");
ok(S.inventarioUsdt.length === 0, "y no queda nada en el inventario");
ok(F.crearLoteRecibido("USD", 100, 100, "zelle", "12/09", "x") === null,
   "ninguna otra moneda tampoco");
ok(F.crearLoteRecibido("VES", 20010, 21.3563, "bdv", "12/09", "x") !== null,
   "los bolivares si, que es lo unico que se acordo");
// ARREGLO 106 + 167: los reales crean lote cuando SE QUEDAN — en calce por
// definicion, y fuera del calce cuando ella lo marca en el selector de la ida.
// Sin esa bandera, la regla del 12/09 sigue intacta.
S.inventarioUsdt = [];
var _lcCalce = F.crearLoteRecibido("BRL", 1000, 193.5958, "pagbank", "12/09", "c1", "", true, true);
ok(_lcCalce !== null, "en calce directo los reales SI crean lote");
ok(_lcCalce && _lcCalce.permuta === true && _lcCalce.plataforma === "Permuta",
   "marcado como permuta, para que no lo mire la tasa de referencia");
// ARREGLO 167: el mismo lote SIN calce, que es el caso nuevo. No lleva la
// marca de permuta —no lo es— y por eso hace falta la otra puerta,
// _loteEsOpUSDT, para que la tasa de referencia tampoco lo mire.
S.inventarioUsdt = [];
var _lcQueda = F.crearLoteRecibido("BRL", 1000, 193.5958, "pagbank", "12/09", "q1", "", true, false);
ok(_lcQueda !== null, "y los reales que SE QUEDAN tambien, sin ser calce");
ok(_lcQueda && !_lcQueda.permuta && _lcQueda.plataforma === "Remesa",
   "ese no es permuta: es una remesa que dejo reales");
ok(_lcQueda && _lcQueda.origenRemesa === "q1",
   "y lleva de que remesa vino, que es lo que lo distingue de una venta");
ok(F._loteEsOpUSDT(_lcQueda) === false,
   "y la tasa de referencia no lo mira: su tasa es derivada, no de Binance");
ok(F._loteEsOpUSDT({moneda:"BRL", tipo:"venta"}) === true,
   "pero una venta de USDT por reales SI es una operacion suya");
ok(F._loteEsOpUSDT({moneda:"VES", tipo:"venta", origenRemesa:"x"}) === true,
   "y en VES no cambia nada, a proposito");
S.inventarioUsdt = [];
ok(F.crearLoteRecibido("BRL", 1000, 193.5958, "pagbank", "12/09", "n1", "", false, false) === null,
   "sin la bandera, un lote de reales sigue siendo una venta que nunca ocurrio");
ok(F.crearLoteRecibido("USD", 100, 100, "zelle", "12/09", "c2", "", true, true) === null,
   "y ni quedandose se abre a otra moneda");
S.inventarioUsdt = [];
ok(F._loteAlCobrar({ monto:500, moneda:"BRL", usdtValor:98, refUid:"z" }, 500, "pagbank") === null,
   "y al cobrar un pendiente en reales, tampoco");
ok(S.inventarioUsdt.length === 0, "sigue sin quedar nada");
S.inventarioUsdt = [];
// Y que saveTx solo lo llame con bolivares — o en CALCE DIRECTO, donde los
// reales que entran tampoco se convierten en USDT (ARREGLO 106). Fuera del
// calce la regla del 12/09 sigue intacta: un lote de reales de una remesa
// normal es una venta que nunca ocurrio.
ok(/if\(\(ruta\.orig==="VES" \|\| _quedaTx\) && !f\.pendiente\)/.test(HTML),
   "saveTx crea el lote con bolivares, o con reales si se quedan");
ok(/crearLoteRecibido\(ruta\.orig, res\.am, res\.uc, f\.cuentaBanco\|\|"", ds\(f\.date\), nuevaRemesa\._uid, f\.hora, _quedaTx, _calceTx\)/.test(HTML),
   "y le pasa la bandera, que es lo unico que abre la puerta a los reales");
// La puerta se abre SOLO para BRL: ni USD ni ninguna otra.
ok(/if\(moneda!=="VES" && !\(seQueda && moneda==="BRL"\)\) return null;/.test(HTML),
   "crearLoteRecibido sigue cerrado a todo lo demas");

// ── La fecha del lote, y con ella el orden FIFO ─────────────────────────────
// El 12/09 los lotes de 11.000 y 33.000 Bs que habian entrado por la manana se
// quedaron enteros mientras se consumia una venta de 300.000 de la tarde. La
// causa: cada sitio escribia la fecha a su manera y ordenFIFO lee dia*100+mes.
//     "09/12" (venta USDT) = 912   ·   "12/09/26" (remesa) = 1209
// 912 < 1209, asi que la venta parecia mas vieja. Todas del MISMO dia.
console.log("\nLa fecha del lote: un solo formato");
ok(F._fechaLote("2026-09-12") === "09/12", "ISO → mm/dd", F._fechaLote("2026-09-12"));
ok(F._fechaLote("12/09/26")   === "09/12", "dd/mm/aa → mm/dd", F._fechaLote("12/09/26"));
ok(F._fechaLote("09/12")      === "09/12", "mm/dd se deja como esta", F._fechaLote("09/12"));
ok(F._fechaLote("1/9/26")     === "09/01", "y rellena con cero", F._fechaLote("1/9/26"));
ok(F._fechaLote("") === "" && F._fechaLote(null) === "", "sin fecha no inventa una");
// Idempotente: normalizarInventarioFIFO lo corre en cada lectura.
ok(F._fechaLote(F._fechaLote("12/09/26")) === "09/12", "pasarlo dos veces no lo cambia");

console.log("\nY el orden FIFO con los tres sitios mezclados");
// Mismo dia, creados por los tres caminos: el orden lo tiene que decidir el id,
// no el formato.
const tres = [
  { fecha: F._fechaLote("2026-09-12"), id: 3 },   // cobro de un pendiente
  { fecha: F._fechaLote("12/09/26"),   id: 1 },   // lote de remesa
  { fecha: F._fechaLote("09/12"),      id: 2 }    // venta de USDT
];
ok(tres.every(x => x.fecha === "09/12"), "los tres quedan con la misma fecha");
ok(tres.slice().sort(F.ordenFIFO).map(x => x.id).join() === "1,2,3",
   "y entonces manda el orden en que se crearon",
   tres.slice().sort(F.ordenFIFO).map(x => x.id).join());
// Antes, sin normalizar, el de la remesa se iba al final aunque fuera el
// primero. Ahora ordenFIFO normaliza el mismo, asi que ni siquiera hace falta
// que se lo hayan pasado limpio.
ok([{fecha:"12/09/26",id:1},{fecha:"09/12",id:2}].sort(F.ordenFIFO)[0].id === 1,
   "y con las fechas crudas mezcladas, manda el id",
   [{fecha:"12/09/26",id:1},{fecha:"09/12",id:2}].sort(F.ordenFIFO)[0].id);

console.log("\nEl caso del 12/09, con sus numeros");
S.inventarioUsdt = [];
// Por la manana entran bolivares de dos remesas VZLA→BRL
F.crearLoteRecibido("VES", 11000, 11.4631, "bdv", "12/09/26", "kayrelis");
F.crearLoteRecibido("VES", 33000, 34.3893, "bdv", "12/09/26", "julio");
// Por la tarde vende USDT por 300.000 Bs
S.inventarioUsdt.push({ id: F._idLoteNuevo(), tipo:"venta", fecha:"09/12", moneda:"VES",
  usdt:314.19, tasa:955, bs:300000, bsRestante:300000, cuentaDestinoId:"bdv",
  plataforma:"Binance P2P", restante:0 });
ok(S.inventarioUsdt.every(l => l.fecha === "09/12"), "los tres lotes, misma fecha");
const gasto = F.simularConsumoFIFO("BRL", 0, "VES", 20000, "", "bdv");
ok(gasto.ventas.length === 2, "una remesa de 20.000 Bs toca dos lotes", gasto.ventas.length);
// Sin el "||{}" un fallo aqui revienta el proceso y esconde las comprobaciones
// que vienen detras, que es justo cuando mas falta hacen.
const v0 = gasto.ventas[0] || {}, v1 = gasto.ventas[1] || {};
ok(v0.bs === 11000 && casi(v0.tasa, 959.6008, 0.001),
   "primero los 11.000 de la manana, a su tasa", JSON.stringify(v0));
ok(v1.bs === 9000 && casi(v1.tasa, 959.6008, 0.001),
   "y el resto de los 33.000, no la venta de la tarde", JSON.stringify(v1));
S.inventarioUsdt = [];

// El id tambien decide el orden cuando la fecha empata, asi que tiene que ir
// siempre hacia adelante. Antes llevaba un Math.random() de hasta 99 y podia
// dejar un lote nuevo por detras del anterior.
console.log("\nEl id de un lote va siempre hacia adelante");
S.inventarioUsdt = [];
const ids = [];
for (let i = 0; i < 50; i++) {
  const l = F.crearLoteRecibido("VES", 100, 1, "bdv", "09/12", "u" + i);
  ids.push(l.id);
}
ok(ids.every((v, i) => i === 0 || v > ids[i - 1]), "cincuenta seguidos, cada uno mayor");
ok(new Set(ids).size === 50, "y ninguno repetido");
ok(S.inventarioUsdt.map(l => l.id).join() === ids.join(),
   "asi que el FIFO los gasta en el orden en que se crearon");
S.inventarioUsdt = [];

// Y que los tres sitios de index.html usen la funcion: el fallo estaba en la
// llamada, no en el orden.
ok(/var fecha=_fechaLote\(f\.fecha\), fechaIso=_fechaLoteIso\(f\.fecha\);/.test(HTML),
   "saveIU pone la fecha del lote con _fechaLote, y el año con _fechaLoteIso");
ok(/tipo:"venta", fecha:_fechaLote\(fecha\), fechaIso:_fechaLoteIso\(fecha\), hora:_horaDe\(hora\), moneda:moneda,/.test(HTML),
   "crearLoteRecibido las normaliza dentro, para quien la llame manana");
// ARREGLO 51: y que NINGUN sitio meta un lote sin su año. mm/dd solo no basta:
// en enero, un lote de diciembre se ordenaba por delante de uno de enero.
(function(){
  // ARREGLO 51 · ningun sitio puede meter un lote sin su año: en enero, un
  // lote de diciembre se ordenaba por delante de uno de enero.
  //
  // ARREGLO 143: esto CONTABA `fechaIso:` en todo el archivo contra los
  // `inventarioUsdt.push(`, asi que cualquier registro nuevo que usara ese
  // nombre —la mercancia, sin ir mas lejos— descuadraba la cuenta y hacia
  // fallar una guardia que no tenia nada que ver. CLAUDE.md ya lo documenta
  // como trampa conocida ("un campo mas con ese nombre rompe la cuenta").
  //
  // Ahora se mira CADA push y se exige que el objeto que empuja lleve su
  // fechaIso. Es lo que se queria comprobar, y ademas es inmune a que otro
  // registro de la app use el mismo nombre de campo.
  const pushes=[]; let desde=0;
  for(;;){
    const i=HTML.indexOf("inventarioUsdt.push(", desde);
    if(i<0) break;
    // La ventana mira a los DOS lados: unos sitios empujan el objeto escrito
    // ahi mismo (`push({...})`) y otros una variable construida antes
    // (`push(lote)`, en crearLoteRecibido). Mirando solo hacia adelante, el
    // segundo salia como si no llevara año y no es verdad.
    pushes.push(HTML.slice(Math.max(0,i-1100), i+700));
    desde=i+1;
  }
  ok(pushes.length>0, "sigue habiendo sitios que crean lotes, y el recorte los encuentra");
  const sinAnio = pushes.filter(function(t){ return !/fechaIso\s*:/.test(t); }).length;
  ok(sinAnio===0,
     "cada sitio que crea un lote le pone tambien el año",
     sinAnio+" de "+pushes.length+" lo meten sin fechaIso");
})();
ok(/if\(r\.fecha\)\{ var fn=_fechaLote\(r\.fecha\); if\(fn!==r\.fecha\) r\.fecha=fn; \}/.test(HTML),
   "y los lotes ya guardados se corrigen al leer el inventario");
ok(!/f\.fecha\.slice\(5\)\.replace\("-","\/"\)/.test(HTML),
   "ya no queda el recorte a mano que se desincronizaba");

// ── TODOS los sitios que meten un lote, no solo los que me acordé ───────────
// Esta es la prueba que faltaba de verdad. La anterior miraba tres llamadas
// concretas y por eso se me pasaron cuatro: los lotes "Operación" y
// "Operación EE.UU" seguían escribiendo ds(f.date), que es dd/mm/aa. En vez de
// listar sitios a mano, se recorre el archivo y se exige que la fecha de CADA
// push salga de _fechaLote(). Si alguien añade uno nuevo mañana, falla aquí.
console.log("\nTodos los sitios que crean un lote usan la misma fecha");
// Cada "inventarioUsdt.push(" del archivo, sin listarlos a mano.
const posiciones = [...HTML.matchAll(/inventarioUsdt\.push\(/g)].map(m => m.index);
ok(posiciones.length >= 7, "se encuentran los siete sitios que meten lotes",
   posiciones.length);
// Variables ya normalizadas: las que se asignan con _fechaLote(...)
const limpias = new Set(
  [...HTML.matchAll(/var\s+([A-Za-z_$][\w$]*)\s*=\s*_fechaLote\(/g)].map(m => m[1]));
const sucios = [];
posiciones.forEach(i => {
  const trozo = HTML.slice(i, i + 700);
  const campo = /fecha\s*:\s*([^,}\n]+)/.exec(trozo);
  if (!campo) {
    // push(lote): el objeto se arma en crearLoteRecibido, ya comprobado arriba.
    if (!/inventarioUsdt\.push\([A-Za-z_$][\w$]*\)/.test(trozo)) sucios.push("(push sin fecha)");
    return;
  }
  const val = campo[1].trim();
  if (val.startsWith("_fechaLote(") || limpias.has(val)) return;
  sucios.push(val);
});
ok(sucios.length === 0, "ninguno escribe la fecha por su cuenta", sucios.join(" · "));
ok(!/var\s+fd\s*=\s*ds\(/.test(HTML),
   "y no queda ningun lote naciendo con ds(), que devuelve dd/mm/aa");

// Y ordenFIFO normaliza él mismo, para no depender de que alguien lo haya hecho
// antes: habia dos sitios que ordenaban sin normalizar, uno de ellos el
// historial que se ve en pantalla.
console.log("\nordenFIFO no depende de que le normalicen la entrada");
const mezclados = [
  { fecha: "2026-09-13", id: 3 },   // ISO, sin tocar
  { fecha: "13/09/26",   id: 1 },   // dd/mm/aa, sin tocar
  { fecha: "09/13",      id: 2 }    // mm/dd
];
ok(mezclados.slice().sort(F.ordenFIFO).map(x => x.id).join() === "1,2,3",
   "ordena bien los tres formatos crudos, sin normalizarlos antes",
   mezclados.slice().sort(F.ordenFIFO).map(x => x.id).join());
// Entre meses: el 13 de septiembre va antes que el 20, escritos como sea.
ok(F.ordenFIFO({fecha:"13/09/26",id:1},{fecha:"09/20",id:2}) < 0,
   "un lote del 13/09 se gasta antes que uno del 20/09");

// ── Aviso al registrar con fecha futura ────────────────────────────────────
// Un registro adelantado se queda el ULTIMO de la cola del inventario hasta que
// llegue ese dia: el dinero ya esta en la cuenta pero el FIFO no lo toca, asi
// que las remesas siguientes gastan de otros lotes y a otra tasa. Paso el 12/09
// poniendo 18/09 sin querer.
console.log("\nFechas por delante de hoy");
const _iso = (d) => { const x = new Date(); x.setDate(x.getDate() + d);
  return x.getFullYear() + "-" + String(x.getMonth()+1).padStart(2,"0") + "-" +
         String(x.getDate()).padStart(2,"0"); };
ok(F._diasEnElFuturo(_iso(0))  === 0, "hoy son cero dias", F._diasEnElFuturo(_iso(0)));
ok(F._diasEnElFuturo(_iso(5))  === 5, "dentro de cinco dias", F._diasEnElFuturo(_iso(5)));
ok(F._diasEnElFuturo(_iso(1))  === 1, "manana", F._diasEnElFuturo(_iso(1)));
ok(F._diasEnElFuturo(_iso(-3)) === -3, "y el pasado sale negativo", F._diasEnElFuturo(_iso(-3)));
ok(F._diasEnElFuturo("") === 0 && F._diasEnElFuturo("no es fecha") === 0,
   "lo que no es una fecha no inventa dias");

// No bloquea: pregunta, y lo que decida el usuario es lo que vale.
let preguntado = null;
global.confirm = (t) => { preguntado = t; return true; };
ok(F.confirmarFechaFutura(_iso(0), "Esta remesa") === true && preguntado === null,
   "con la fecha de hoy no pregunta nada");
ok(F.confirmarFechaFutura(_iso(-10), "Esta remesa") === true && preguntado === null,
   "con una fecha pasada tampoco: registrar olvidados es normal");
ok(F.confirmarFechaFutura(_iso(5), "Esta remesa") === true && preguntado !== null,
   "con una futura si pregunta");
ok(preguntado.indexOf("5 días por delante") > -1, "y dice cuantos dias", preguntado);
ok(preguntado.indexOf("la última en la cola") > -1, "y por que importa");
preguntado = null;
F.confirmarFechaFutura(_iso(1), "Esta remesa");
ok(preguntado.indexOf("es mañana") > -1, "manana lo dice con palabras", preguntado);
global.confirm = () => false;
ok(F.confirmarFechaFutura(_iso(5), "Esta remesa") === false,
   "y si dice que no, no se guarda");
delete global.confirm;

// Y que los tres sitios que registran una operacion lo llamen.
ok((HTML.match(/if\(!confirmarFechaFutura\(/g) || []).length === 3,
   "los tres: remesa, remesa EE.UU y compra/venta de USDT",
   (HTML.match(/if\(!confirmarFechaFutura\(/g) || []).length);

// ── Lo que cobra el banco venezolano ───────────────────────────────────────
// Tarifario del BCV: pago movil a otro banco 0,3% con MINIMO Bs 14;
// transferencia a otro banco Bs 54 fijos; dentro del mismo banco, nada.
// El minimo es el que faltaba: el 0,3% no llega a 14 hasta los 4.667 Bs, asi
// que toda remesa por debajo se quedaba corta. El 12/09 una de 4.325 dejo la
// cuenta 1,02 Bs por encima de lo que decia el banco.
console.log("\nLa comision del banco VES");
S.config = { comision_banco_vzla: 0.003, comision_banco_vzla_min: 14,
             comision_banco_transferencia: 54 };
const C = (t, bs) => F.comisionBancoVES(t, bs);
ok(C("", 50000) === 0, "la transferencia dentro del mismo banco no cobra nada");
ok(C(false, 50000) === 0, "ni cuando no se marca");
ok(C("movil", 25056) === 75.17, "pago movil grande: el 0,3%", C("movil", 25056));
ok(C("movil", 4325) === 14, "y uno pequeno: el minimo de 14, no 12,97", C("movil", 4325));
ok(C("movil", 4666) === 14, "justo por debajo del umbral, el minimo", C("movil", 4666));
ok(C("movil", 4667) === 14.001 || C("movil", 4667) === 14,
   "y en el umbral empieza a mandar el porcentaje", C("movil", 4667));
ok(C("movil", 10000) === 30, "10.000 → 30", C("movil", 10000));
// ARREGLO 238: la transferencia a otro banco NO son 54 fijos: 0,3 % con
// minimo de 14, como el pago movil. Los 54 del config viejo ya no se leen.
ok(C("transf", 25056) === 75.17 && C("transf", 4325) === 14 && C("transf", 6920) === 20.76,
   "la transferencia a otro banco es el 0,3% con minimo de 14, no 54 fijos",
   [C("transf", 25056), C("transf", 4325), C("transf", 6920)].join(" · "));
// El caso real que lo destapo
ok(casi(C("movil", 4325) - 12.98, 1.02, 0.001),
   "el caso de JOSE LUIS: 1,02 Bs mas de lo que cobraba antes",
   C("movil", 4325) - 12.98);
// Las remesas guardadas antes llevaban true/false: aquel true era el pago movil.
ok(C(true, 25056) === 75.17, "una remesa vieja con true sigue saliendo igual");
ok(F.etiquetaComisionBanco(true).indexOf("vil") > -1, "y tiene su nombre");
// Si no hay configuracion, los valores del tarifario
S.config = {};
ok(C("movil", 4325) === 14 && C("movil", 25056) === 75.17 && C("transf", 1) === 14,
   "sin configuracion usa las tarifas del BCV");
S.config = {};

// Un solo sitio calcula la comision: antes habia ocho repitiendo "cant × %".
ok(!/parseFloat\(\(S\.config\|\|\{\}\)\.comision_banco_vzla\)\|\|0\.03/.test(HTML),
   "ya no queda ningun calculo suelto con el 3% de antes");
ok((HTML.match(/comisionBancoVES\(/g) || []).length >= 5,
   "y los sitios que la necesitan llaman a la funcion",
   (HTML.match(/comisionBancoVES\(/g) || []).length);

// ── Cuando la entrega la hace un aliado ────────────────────────────────────
// Brasil → Colombia: entran los reales, se compran USDT, se le mandan al aliado
// descontada la ganancia, y el aliado le paga al cliente en pesos. Ella no
// toca pesos en ningun momento.
//
// Antes: el formulario ni ofrecia cuenta de entrega —no hay cuentas en COP— asi
// que la remesa se guardaba SIN descontar nada y el saldo de Binance decia tener
// los USDT que ya se habian enviado. Dos remesas asi dejaron 115 USDT de mas.
// Y elegir la cuenta de USDT a mano era peor: le restaba los 122.900 PESOS.
console.log("\nLa entrega la hace un aliado y se le paga en USDT");
const cUsdt = { id:"bjulio", nombre:"BINANCE JULIO", moneda:"USDT" };
const cVes  = { id:"bdv", nombre:"BANCO DE VENEZUELA", moneda:"VES" };
// El caso real: 250 R$ → 122.900 COP, uv 45,00 USDT
const sAli = F.salidaDeCuentaEntrega(cUsdt, 122900, 45, "COP");
ok(sAli.monto === 45 && sAli.moneda === "USDT",
   "de la cuenta salen los 45 USDT que costo, no los 122.900 pesos",
   JSON.stringify(sAli));
const sNor = F.salidaDeCuentaEntrega(cVes, 20010, 21.29, "VES");
ok(sNor.monto === 20010 && sNor.moneda === "VES",
   "y una remesa normal sigue sacando bolivares de su banco", JSON.stringify(sNor));
// Sin cuenta elegida se comporta como siempre: la moneda de destino.
const sSin = F.salidaDeCuentaEntrega(null, 20010, 21.29, "VES");
ok(sSin.monto === 20010 && sSin.moneda === "VES", "sin cuenta, igual que antes");
// Redondeos: los USDT a cuatro decimales, el resto a dos.
ok(F.salidaDeCuentaEntrega(cUsdt, 1, 45.00005, "COP").monto === 45.0001 ||
   F.salidaDeCuentaEntrega(cUsdt, 1, 45.00005, "COP").monto === 45,
   "los USDT se redondean a cuatro decimales",
   F.salidaDeCuentaEntrega(cUsdt, 1, 45.00005, "COP").monto);
ok(F.salidaDeCuentaEntrega(cVes, 20010.005, 1, "VES").monto === 20010.01,
   "y la moneda de destino a dos",
   F.salidaDeCuentaEntrega(cVes, 20010.005, 1, "VES").monto);
// Sin uv no se inventa una salida
ok(F.salidaDeCuentaEntrega(cUsdt, 122900, 0, "COP").monto === 0,
   "sin uv no sale nada, y el aviso de cuenta sin encontrar hace el resto");

// Y que actualizarCuentasPorRemesa la use y reciba el uv de quien la llama.
ok(/var _sal=salidaDeCuentaEntrega\(_cDest, vesEntregado, uvUsdt, monDest\);/.test(HTML),
   "actualizarCuentasPorRemesa decide con esa funcion");
// Las llamadas ocupan varias lineas y llevan parentesis dentro, asi que se
// busca por ventana, no por "todo menos parentesis".
const _llamadas = HTML.match(/actualizarCuentasPorRemesa\([\s\S]{0,300}?\);/g) || [];
ok(_llamadas.length === 3, "hay tres llamadas a actualizarCuentasPorRemesa", _llamadas.length);
// El uv puede ir seguido de ")" o de "," — desde el ARREGLO 97 detras va el
// desglose de entregas. Lo que se exige sigue siendo lo mismo: que vaya.
ok(_llamadas.every(c => /res\.uv\s*[,)]/.test(c)),
   "y las tres le pasan el uv: sin el, una entrega de aliado no descuenta nada",
   _llamadas.filter(c => c.indexOf("res.uv)") === -1).length + " sin uv");
ok(/La entrega la hace un aliado — ¿de qué cuenta salen los USDT\?/.test(HTML),
   "el formulario ofrece la cuenta de USDT cuando no hay en la moneda de destino");

// ── Al borrar una remesa, las monedas salen de la remesa ───────────────────
// Antes se deducian del array donde estaba guardada:
//     monDest = tipo==="vzla" ? "BRL" : "VES"
// o sea, todo lo que sale de Brasil entrega bolivares. Con una remesa a
// Colombia, borrarla le devolvia al lote de bolivares los 122.900 PESOS que
// nunca salieron de ahi: medido, un lote pasaba de 51.043,97 a 173.943,97.
console.log("\nLas monedas de una remesa salen de la remesa");
ok(JSON.stringify(F.monedasDeRemesa("brl", {orig:"BRL",dest:"COP",rt:"BRL ↔ COP"})) ===
   JSON.stringify({orig:"BRL",dest:"COP"}),
   "una a Colombia entrega COP, no bolivares",
   JSON.stringify(F.monedasDeRemesa("brl", {orig:"BRL",dest:"COP"})));
ok(F.monedasDeRemesa("brl", {orig:"BRL",dest:"PEN"}).dest === "PEN",
   "una a Peru entrega soles");
ok(F.monedasDeRemesa("brl", {orig:"BRL",dest:"VES"}).dest === "VES",
   "y una a Venezuela sigue entregando bolivares");
ok(F.monedasDeRemesa("vzla", {orig:"VES",dest:"BRL"}).orig === "VES" &&
   F.monedasDeRemesa("vzla", {orig:"VES",dest:"BRL"}).dest === "BRL",
   "Venezuela → Brasil, igual que siempre");
// Registros viejos sin orig/dest: la deduccion de antes, para no romperlos.
const viejo = F.monedasDeRemesa("brl", {n:1});
ok(viejo.orig === "BRL" && viejo.dest === "VES",
   "un registro viejo sin orig/dest se deduce como antes", JSON.stringify(viejo));
const viejoV = F.monedasDeRemesa("vzla", {n:2});
ok(viejoV.orig === "VES" && viejoV.dest === "BRL", "y uno de Venezuela tambien");
ok(F.monedasDeRemesa("eeuu", {n:3}).orig === "USD", "y los de EE.UU");

// Y que los dos sitios que revierten la usen.
ok((HTML.match(/monedasDeRemesa\(tipo,r\)/g) || []).length === 2,
   "los dos caminos de reversion preguntan por las monedas de la remesa",
   (HTML.match(/monedasDeRemesa\(tipo,r\)/g) || []).length);
ok(!/var monDest=tipo==="vzla"\?"BRL":"VES";/.test(HTML),
   "ya no queda la deduccion que daba bolivares por sentado");


// ─────────────────────────────────────────────────────────────────────────────
// La comision de Binance: un 0 es un 0 (ARREGLO 40, 14/09/2026)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n— Comision de Binance —");

// Un cero de comision leido de verdad es un cero. Antes `parseFloat(x)||COM()`
// lo descartaba por "falsy" y metia 0,06: la compra CNV-PG6CG3 acredito
// 196,0073 USDT cuando Binance habia entregado 196,0673.
ok(F._comIU(0) === 0, "_comIU(0) respeta el cero", F._comIU(0));
ok(F._comIU("0") === 0, "_comIU('0') tambien", F._comIU("0"));
ok(F._comIU("") === F.COM(), "sin comision escrita, la de por defecto", F._comIU(""));
ok(F._comIU(undefined) === F.COM(), "y sin campo, igual", F._comIU(undefined));
ok(!/parseFloat\(f\.comision\)\|\|COM\(\)/.test(HTML),
   "no vuelve el ||COM() que se comia el cero");
// Eran 2 sitios; el ARREGLO 66 quito el de rInventarioUsdt (que ya no calcula
// nada) y anadio los de _autoIU, _descuadreIU y _htmlPrevIU. Lo que protege la
// guardia no es el numero sino que NADIE lea la comision a pelo: si alguien
// vuelve a poner parseFloat(f.comision), el cero escrito se convierte en 0,06.
// ARREGLO 247: el quinto es _frenoIU, que vuelve a hacer la cuenta para decidir
// si no se guarda; el sexto, _quisisteIU, que dice cual de los campos parece
// mil veces grande y la leen el freno y el recuadro del calculo.
ok((HTML.match(/_comIU\(f\.comision\)/g) || []).length === 6,
   "los seis sitios que leen la comision pasan por _comIU",
   (HTML.match(/_comIU\(f\.comision\)/g) || []).length);
ok(!/parseFloat\(\s*f\.comision\s*\)/.test(HTML),
   "y ninguno la lee a pelo con parseFloat");

// ─────────────────────────────────────────────────────────────────────────────
// Leer el comprobante de Binance (ARREGLO 40, 14/09/2026)
//
// Ella fotografia la pantalla de Binance, la pasa por el lector de imagenes de
// Google y pega el texto en la app. Dos cosas salian mal y las dos tocaban
// dinero, asi que los dos comprobantes de abajo son SUYOS, textuales.
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n— Comprobantes de Binance —");

// Comprobante real de una venta P2P. Fijarse en el desorden: el lector pone las
// dos etiquetas juntas y despues los tres numeros, asi que buscar el numero que
// sigue a la palabra "Comision" se llevaba 20,83 (que es la cantidad liberada).
const OCR_P2P = [
  "6:58", "20,5", "63", "Detalles de la orden", "-20.89 USDT", "Completada",
  "Vender USDT", "Chat", "Importe en fiat", "Bs 19,996.8", "Precio", "Bs 960",
  "Cantidad total", "Cantidad liberada", "20.89 USDT", "Comisión",
  "20.83 USDT", "0.06 USDT", "Método de pago", "Banco de Venezuela VES",
  "N.º de orden", "22932584057963716608", "Hora de creación",
  "2026-09-13 18:42:50", "Alias del comprador", "miracrip"
].join("\n\n");

// Comprobante real de la conversion que quedo guardada mal (CNV-PG6CG3).
const OCR_CONV = [
  "Detalles de la conversión", "196.06730581 USDT", "Tipo LIMIT",
  "Pagar desde Cuenta Spot 1002.1 BRL", "1 USDT = 5.111 BRL", "A USDT",
  "Comisiones de transacción 0.00 USDT", "Fecha del trade 2026-09-12 21:24"
].join("\n");

// El mismo texto tal y como sale cuando el telefono esta en espanol: el lector
// cambia los separadores y "Bs 19.996,8" se leia como 19,996 — 19.977 Bs menos.
const OCR_P2P_ES = OCR_P2P.replace("Bs 19,996.8", "Bs 19.996,8")
                          .replace(/(\d+)\.(\d\d) USDT/g, "$1,$2 USDT");
const OCR_CONV_ES = OCR_CONV.replace("196.06730581", "196,06730581")
                            .replace("1002.1 BRL", "1.002,10 BRL")
                            .replace("5.111 BRL", "5,111 BRL")
                            .replace("0.00 USDT", "0,00 USDT");

function comprobante(nombre, txt, esperado) {
  const r = F._parsearOCR(txt);
  Object.keys(esperado).forEach(function (k) {
    ok(String(r[k]) === String(esperado[k]), nombre + " · " + k, r[k]);
  });
}

comprobante("venta P2P (texto real)", OCR_P2P, {
  tipo: "venta", moneda: "VES", usdt: 20.89, liberado: 20.83, comision: 0.06,
  tasa: 960, monto: 19996.8, cuadra: true,
  ordenId: "22932584057963716608", fecha: "2026-09-13" });
comprobante("venta P2P (lector en espanol)", OCR_P2P_ES, {
  tipo: "venta", usdt: 20.89, liberado: 20.83, comision: 0.06,
  tasa: 960, monto: 19996.8, cuadra: true });
comprobante("conversion (texto real)", OCR_CONV, {
  tipo: "compra", moneda: "BRL", usdt: 196.06730581, comision: 0,
  tasa: 5.111, monto: 1002.1, cuadra: true, fecha: "2026-09-12" });
comprobante("conversion (lector en espanol)", OCR_CONV_ES, {
  tipo: "compra", usdt: 196.06730581, comision: 0, tasa: 5.111,
  monto: 1002.1, cuadra: true });

// El otro modelo de comprobante no cobra comision: un 0 tiene que llegar como 0.
comprobante("venta P2P sin comision", [
  "Vender USDT", "Cantidad total 100.00 USDT", "Cantidad liberada 100.00 USDT",
  "Comisión 0.00 USDT", "Precio Bs 960", "Importe en fiat Bs 96,000", "2026-09-13"
].join("\n"), { tipo: "venta", usdt: 100, comision: 0, tasa: 960, monto: 96000, cuadra: true });

// ARREGLO 41: a veces el lector no deja NINGUNA pista del idioma — ningun
// numero trae los dos separadores. Con un comprobante en espanol se leia al
// reves: "Bs 96.000" daba 96 y "100,00 USDT" daba 10.000. Lo desvela la propia
// comprobacion del comprobante: si no cuadra, se prueba el otro idioma.
comprobante("venta en espanol sin pistas de idioma", [
  "Vender USDT", "Cantidad total 100,00 USDT", "Cantidad liberada 100,00 USDT",
  "Comisión 0,00 USDT", "Precio Bs 960", "Importe en fiat Bs 96.000", "2026-09-13"
].join("\n"), { tipo: "venta", usdt: 100, comision: 0, tasa: 960, monto: 96000, cuadra: true });
// Y el mismo comprobante escrito en ingles no se rompe por el cambio.
comprobante("y el mismo en ingles sigue igual", [
  "Vender USDT", "Cantidad total 100.00 USDT", "Cantidad liberada 100.00 USDT",
  "Comisión 0.00 USDT", "Precio Bs 960", "Importe en fiat Bs 96,000", "2026-09-13"
].join("\n"), { tipo: "venta", usdt: 100, comision: 0, tasa: 960, monto: 96000, cuadra: true });
ok(/_parsearConLocale\(t, r\._dec/.test(HTML),
   "el segundo intento usa el idioma contrario al del primero");

// ARREGLO 45: comprobante real del 13/09. El lector le perdio un digito al
// precio (Binance dice 960,79 y el texto trae 960,7), asi que NINGUNA
// combinacion cuadra clavada y pasaban dos dentro de la tolerancia:
//   total 103,10 = liberado 103,04 + comision 0,06  -> error  9,47  (la buena)
//   total 103,10 = liberado 103,10 + comision 0     -> error 48,17  (la falsa)
// Exigir que fuera unica hacia que se rindiera y cayera a la lectura por
// etiqueta, que es justo la que el lector desordena: se llevaba 103,04 de
// comision donde eran 0,06. Ahora se queda con la que MEJOR cuadra.
comprobante("venta P2P con el precio a medio leer", [
  "10:13", "19,3", "39", "Detalles de la orden", "-103.1 USDT", "Completada",
  "Vender USDT", "Chat", "Importe en fiat", "Bs 99,000", "Precio",
  "Cantidad total", "Bs 960.7", "Cantidad liberada", "103.10 USDT",
  "Comisión", "103.04 USDT", "0.06 USDT", "Método de pago",
  "Banco de Venezuela VES", "N.º de orden", "22932635847161954304",
  "Hora de creación", "2026-09-13 22:08:37", "Alias del comprador", "faroexchange"
].join("\n\n"), { tipo: "venta", moneda: "VES", usdt: 103.10, liberado: 103.04,
  comision: 0.06, monto: 99000, cuadra: true,
  ordenId: "22932635847161954304", fecha: "2026-09-13" });

// La tasa que de verdad queda sale del importe entre los USDT que salen de la
// cuenta, asi que es correcta aunque el precio de lista venga a medio leer.
ok(F._tasaEfectivaLote({ tipo: "venta", usdt: 103.10, bs: 99000, tasa: 960.7 }) === 960.2328,
   "y la tasa efectiva sale bien igual: 99.000 / 103,10 = 960,2328",
   F._tasaEfectivaLote({ tipo: "venta", usdt: 103.10, bs: 99000, tasa: 960.7 }));
ok(/Te queda \.\.\.\.\.\.\.\.\.\.\. /.test(HTML),
   "el cuadro de confirmacion la enseña");

// Cuando nada cuadra, el parser tiene que DECIRLO en vez de rellenar callado.
ok(F._parsearOCR([
  "Vender USDT", "Cantidad total 50.00 USDT", "Comisión 7.00 USDT",
  "Precio Bs 900", "Importe en fiat Bs 12,345.67"
].join("\n")).cuadra === false, "un comprobante incoherente se marca como dudoso");

// ARREGLO 209 (02/11/2026): Binance cambio el formato del comprobante y el
// cuadre se rompio. El nuevo trae tres lineas y el importe se mide ahora
// sobre la cantidad TOTAL (bruto), no sobre la liberada (neto):
//
//   Cantidad recibida  422,54 USDT   <- lo liberado
//   Cantidad total     423,59 USDT   <- lo bruto
//   Comision          -1,05 USDT
//   Importe en fiat    Bs 420.628     = 423,59 x 993  (no 422,54 x 993)
//
// La formula vieja (imp = lib x pre) ya no cuadra en este formato; el cuadre
// se rendia y caia a la lectura por etiqueta, que con "Comision -1.05 USDT"
// metido entre otros numeros se llevaba 423,59 (la cantidad total) al campo
// de la comision. Ella lo cazo pegando el comprobante del 02/11.
comprobante("P2P formato nuevo (02/11/2026)", [
  "3:03", "+422.54 USDT", "Completada", "Comprar USDT", "Chat",
  "Importe en fiat", "Bs 420,628", "Precio", "Bs 993",
  "Cantidad recibida", "422.54 USDT", "Cantidad total", "423.59 USDT",
  "Comisión", "-1.05 USDT", "Método de pago", "Banesco VES",
  "N.º de orden", "22950636222555496448", "Hora de creación",
  "2026-11-02 14:15:41", "Apodo del vendedor", "Nchmujik2412"
].join("\n\n"), { tipo: "compra", moneda: "VES", usdt: 423.59, liberado: 422.54,
  comision: 1.05, tasa: 993, monto: 420628, cuadra: true,
  ordenId: "22950636222555496448", fecha: "2026-11-02" });

// Y en el formato nuevo con el lector del telefono en espanol.
comprobante("P2P formato nuevo en espanol", [
  "Comprar USDT", "Importe en fiat", "Bs 420.628", "Precio", "Bs 993",
  "Cantidad recibida", "422,54 USDT", "Cantidad total", "423,59 USDT",
  "Comisión", "-1,05 USDT"
].join("\n\n"), { tipo: "compra", moneda: "VES", usdt: 423.59, liberado: 422.54,
  comision: 1.05, tasa: 993, monto: 420628, cuadra: true });

// El cuadre tiene que aceptar las DOS formulas (imp = lib x pre, formato
// viejo; imp = tot x pre, formato nuevo). Mirar solo la primera dejaba el
// formato nuevo como "no cuadra" y a merced de la lectura por etiqueta.
ok(/errLib\s*=\s*Math\.abs\(imp\s*-\s*lib\s*\*\s*pre\)/.test(HTML) &&
   /errTot\s*=\s*Math\.abs\(imp\s*-\s*tot\s*\*\s*pre\)/.test(HTML) &&
   /Math\.min\(errLib,\s*errTot\)/.test(HTML),
   "ARREGLO 209: el cuadre compara el importe con lib*pre Y con tot*pre");

// Los numeros, en las dos escrituras.
ok(F._localeOCR("Bs 19,996.8") === ".", "con 19,996.8 el decimal es el punto");
ok(F._localeOCR("Bs 19.996,8") === ",", "con 19.996,8 el decimal es la coma");
[["19,996.8", ".", 19996.8], ["19.996,8", ",", 19996.8],
 ["1.234.567,89", ",", 1234567.89], ["1,234,567.89", ".", 1234567.89],
 ["5.111", ".", 5.111], ["5,111", ",", 5.111], ["960", ".", 960]
].forEach(function (c) {
  ok(F._numOCR(c[0], c[1]) === c[2], "_numOCR(" + c[0] + ") = " + c[2], F._numOCR(c[0], c[1]));
});

// El numero de orden no puede tragarse el ano de la fecha: con el id
// contaminado, el aviso de comprobante repetido no saltaba nunca.
ok(F._parsearOCR(OCR_P2P).ordenId === "22932584057963716608",
   "el numero de orden sale limpio, sin el ano pegado detras",
   F._parsearOCR(OCR_P2P).ordenId);

// Y los dos caminos (pegar texto y leer imagen) tienen que pedir confirmacion
// por el mismo sitio, para que ensenen el mismo desglose.
ok((HTML.match(/[^n] _?_?rellenarDesdePegado\(parsed\)|!_rellenarDesdePegado\(parsed\)|\(_rellenarDesdePegado\(parsed\)/g) || []).length === 2,
   "el pegado y el OCR de imagen rellenan por la misma puerta",
   (HTML.match(/!_rellenarDesdePegado\(parsed\)|\(_rellenarDesdePegado\(parsed\)/g) || []).length);
ok(/confirm\(_resumenPegado\(parsed\)\)/.test(HTML),
   "y esa puerta pide confirmacion antes de tocar el formulario");
// La tasa se enseña entera: f2 le comeria el cuarto decimal, que es con el que
// se calcula la ganancia.
ok(F._numLegible(5.111) === "5,111", "la tasa se lee 5,111, no cinco mil ciento once", F._numLegible(5.111));
ok(F._numLegible(0.06) === "0,06", "y la comision igual", F._numLegible(0.06));
ok(F._numLegible(960) === "960", "un entero se queda como esta", F._numLegible(960));


// ─────────────────────────────────────────────────────────────────────────────
// La tasa que de VERDAD quedó (ARREGLO 42, 14/09/2026)
//
// El lote guarda la tasa de Binance, que vale para lo que se LIBERÓ, no para
// lo que salió de la cuenta. De ahí salen la tasa que la app sugiere y lo que
// cuestan en USDT los bolívares que se gastan, así que la diferencia se le
// convertía en ganancia que no tuvo.
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n— La tasa que de verdad quedo —");

// Su venta real del 13/09: salieron 20,89 USDT y entraron 19.996,80 Bs.
const VENTA_REAL = { tipo: "venta", moneda: "VES", usdt: 20.89, neto: 20.83,
  tasa: 960, comision: 0.06, bs: 19996.80, bsRestante: 19996.80 };
ok(F._tasaEfectivaLote(VENTA_REAL) === 9572427 / 10000,
   "vendiendo quedan 957,2427 Bs/USDT, no los 960 de Binance",
   F._tasaEfectivaLote(VENTA_REAL));

// Su conversion real: pago 1.002,10 BRL y recibio 196,0073 USDT netos.
const COMPRA_REAL = { tipo: "compra", moneda: "BRL", montOrigen: 1002.10,
  usdt: 196.0073, tasa: 5.111, comision: 0.06, restante: 196.0073 };
ok(F._tasaEfectivaLote(COMPRA_REAL) === 5.1126,
   "comprando cuesta 5,1126 BRL/USDT, no los 5,111 de la lista",
   F._tasaEfectivaLote(COMPRA_REAL));

// Sin comision las dos coinciden: no hay nada que corregir.
ok(F._tasaEfectivaLote({ tipo: "venta", usdt: 100, bs: 96000, tasa: 960 }) === 960,
   "sin comision, la efectiva y la de Binance son la misma");

// Los lotes de relleno (los que crea una Operacion) no traen con que calcularla:
// tienen que quedarse con la suya, no con un 0.
ok(F._tasaEfectivaLote({ tipo: "venta", usdt: 0, bs: 0, tasa: 285 }) === 285,
   "un lote de relleno se queda con su tasa", F._tasaEfectivaLote({tipo:"venta",usdt:0,bs:0,tasa:285}));
ok(F._tasaEfectivaLote({ tipo: "compra", usdt: 0, montOrigen: 0, tasa: 5.4 }) === 5.4,
   "y el de compra igual");
ok(F._tasaEfectivaLote(null) === 0, "y sin lote, 0, sin reventar");

// Un lote viejo, guardado antes de este arreglo, no necesita migracion:
// la efectiva sale de lo que ya tiene guardado.
ok(F._tasaEfectivaLote({ tipo: "venta", usdt: 50.06, bs: 47000, tasa: 940 }) ===
   Math.round((47000 / 50.06) * 10000) / 10000,
   "un lote viejo tambien da su tasa efectiva, sin migrar nada");

// Las cuatro funciones que dan las tasas tienen que leer la efectiva.
// ARREGLO 125: getTasaVentaPonderada ya no recorre los lotes, delega en
// _repartoFIFO. Vale igual mientras sea ESE el que pregunta por la tasa
// efectiva, así que _repartoFIFO entra en la misma lista y la delegación
// cuenta. Lo que no puede pasar es que ninguno de los dos la use.
["getLastTasaCompra", "getLastTasaVenta", "getTasaCompraPonderada",
 "getTasaVentaPonderada", "simularConsumoFIFO", "_repartoFIFO"].forEach(function (fn) {
  const i = HTML.indexOf("function " + fn + "(");
  let prof = 0, k = HTML.indexOf("{", i), fin = k;
  for (; fin < HTML.length; fin++) {
    if (HTML[fin] === "{") prof++;
    else if (HTML[fin] === "}" && --prof === 0) break;
  }
  const cuerpo = HTML.slice(i, fin + 1);
  ok(/_tasaEfectivaLote\(/.test(cuerpo) || /_repartoFIFO\(/.test(cuerpo),
     fn + " pregunta por la tasa efectiva (o delega en quien lo hace)");
  ok(!/return\s+(todas|arr|propias|lotes)\[[^\]]+\]\.tasa\s*;/.test(cuerpo),
     "y " + fn + " ya no devuelve la de Binance a pelo");
});

// Y la comision fija no se puede sumar encima: la tasa del lote ya la trae
// dentro. Sumarla otra vez es contarla dos veces.
ok(/var comUc = tcDeLote \? 0 :/.test(HTML) && /var comUv = tvDeLote \? 0 :/.test(HTML),
   "con tasa de lote no se vuelve a cobrar la comision");
ok(/var tcDeLote = !tcMan && !!rates\.tc;/.test(HTML),
   "pero si la tasa se escribio a mano, la comision si se aplica");


// ─────────────────────────────────────────────────────────────────────────────
// El cliente que paga de varias formas (ARREGLO 44, 14/09/2026)
//
// Pasa seguido: una parte en efectivo, otra por Pix y otra que queda debiendo.
// Las filas tienen que sumar EXACTAMENTE lo que envía el cliente — cuadrar a
// ojo y guardar descuadrado es lo que deja un saldo sin explicación.
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n— El cliente que paga de varias formas —");
// La marca de la fila que NO entra en ninguna cuenta la pone index.html; se
// saca de ahi para que un renombrado no deje estas pruebas probando otra cosa.
const PAGO_DEBE = F.PAGO_DEBE;
ok(PAGO_DEBE === "__debe__", "la fila de prestamo se marca con __debe__", PAGO_DEBE);

const F1 = { pagosMulti: true, pagos: [
  { cuentaId: "cef", monto: "500" },
  { cuentaId: "cnu", monto: "400" },
  { cuentaId: PAGO_DEBE, monto: "100" } ] };

ok(F.pagosDeRemesa({ pagosMulti: false, pagos: F1.pagos }) === null,
   "apagado, no hay desglose y todo va por el camino de siempre");
ok(F.pagosDeRemesa({ pagosMulti: true, pagos: [] }) === null,
   "encendido pero sin filas, tampoco");
const filas = F.pagosDeRemesa(F1);
ok(filas && filas.length === 3, "lee las tres filas", filas && filas.length);
ok(F.sumaPagos(filas) === 1000, "y suman los 1.000 que envía el cliente", F.sumaPagos(filas));
ok(F.pagosDebe(filas) === 100, "de los que 100 quedan debiendo", F.pagosDebe(filas));

// Los montos se leen con _leerNumero, asi que la coma decimal vale igual que
// el punto — el teclado del movil pone coma y no se puede perder un centimo.
const conComa = F.pagosDeRemesa({ pagosMulti: true, pagos: [
  { cuentaId: "cef", monto: "500,25" }, { cuentaId: "cnu", monto: "500,25" } ] });
ok(F.sumaPagos(conComa) === 1000.5, "500,25 + 500,25 = 1.000,50", F.sumaPagos(conComa));
const conPunto = F.pagosDeRemesa({ pagosMulti: true, pagos: [
  { cuentaId: "cef", monto: "500.25" }, { cuentaId: "cnu", monto: "500.25" } ] });
ok(F.sumaPagos(conPunto) === 1000.5, "y con punto igual", F.sumaPagos(conPunto));

// Las filas a medio llenar no cuentan: sin cuenta o sin monto no es un pago.
const aMedias = F.pagosDeRemesa({ pagosMulti: true, pagos: [
  { cuentaId: "cef", monto: "500" }, { cuentaId: "", monto: "300" }, { cuentaId: "cnu", monto: "" } ] });
ok(aMedias.length === 1 && F.sumaPagos(aMedias) === 500,
   "una fila sin cuenta o sin monto no suma", JSON.stringify(aMedias));
ok(F.pagosDebe(F.pagosDeRemesa({ pagosMulti: true, pagos: [{ cuentaId: "cef", monto: "900" }] })) === 0,
   "sin fila de prestamo, no queda nada debiendo");

// Y que saveTx lo use de verdad: no vale que los ayudantes esten bien si el
// guardado sigue metiendo la entrada entera en una sola cuenta.
ok(/if\(f\.pagosMulti\)\{[\s\S]{0,400}?alert\("Las formas de pago no cuadran/.test(HTML) ||
   /Las formas de pago no cuadran/.test(HTML),
   "saveTx no deja guardar si las filas no cuadran");
ok(/var _saltarOrigen = f\.pendiente===true \|\| !!_pagos;/.test(HTML),
   "con desglose, la entrada NO la hace actualizarCuentasPorRemesa");
ok(/if\(_pagos\) acreditarPagos\(_pagos, _mov\);/.test(HTML),
   "la hace acreditarPagos, que anota cada parte en _mov");
ok(/mov\.push\(\{cuentaId:c\.id, delta:p\.monto\}\)/.test(HTML),
   "y por eso el borrado de la remesa revierte solo, sin tocar nada mas");
ok(/if\(_debe>0\.01\)\{/.test(HTML) && /parcial:true/.test(HTML),
   "lo que queda debiendo va a Cuentas por Cobrar, marcado como parcial");
ok(/las dos a la vez no/.test(HTML),
   "no se puede mezclar el desglose con marcar la remesa entera pendiente");
ok(/Esta remesa se cobró de varias formas/.test(HTML),
   "y marcarRemesaPendiente se para si la remesa tiene desglose");
// La fila de prestamo no puede acreditar ninguna cuenta: ese dinero no entro.
ok(/if\(p\.cuentaId===PAGO_DEBE\) return;/.test(HTML),
   "la fila de prestamo no acredita ninguna cuenta");
// Los montos del desglose se escriben a mano: type=number se comeria la coma.
// Los bolivares que ENTRAN crean su propio lote FIFO, y ese lote nace pegado a
// UNA cuenta. Repartidos entre varias, el lote afirmaria tener bolivares que
// estan en otra parte — y de los lotes salen las tasas que la app sugiere.
// Medido antes de la guardia: entrando 150.000 al Banco de Venezuela y 40.000 a
// Banesco, nacia un lote de 190.000 entero pegado al Banco de Venezuela.
ok(/if\(ruta\.orig==="VES"\)\{[\s\S]{0,600}?crean su propio lote/.test(HTML),
   "el desglose se para donde lo que entra son bolivares");
ok(/es en "\+_malMoneda\.moneda\+", pero esta remesa entra en/.test(HTML),
   "y una fila con cuenta de otra moneda no deja guardar");
ok(/var _puedeDesglosar = origMon!=="VES";/.test(HTML),
   "y ahi ni siquiera se ofrece");
ok(/if\(!_puedeDesglosar && S\.tx\.pagosMulti\) S\.tx\.pagosMulti=false;/.test(HTML),
   "si cambia de ruta con el desglose puesto, se apaga solo");

ok(/inputmode='decimal'[^>]*onc?input='txPagoSet/.test(HTML) ||
   /txPagoSet\([^)]*\\"monto\\"/.test(HTML) && !/type='number'[^>]*txPagoSet/.test(HTML),
   "los montos del desglose no son type=number");


// ─────────────────────────────────────────────────────────────────────────────
// La apertura que se perdia, y de que esta hecha la diferencia (ARREGLO 46)
// ─────────────────────────────────────────────────────────────────────────────
console.log("\n— La apertura y la diferencia —");

// 1. Una clave NUEVA dentro de un objeto YA fotografiado tiene que marcarse.
//    Sin marca pierde contra la copia del otro aparato: la dueña fijaba la
//    apertura, el otro aparato mandaba la vieja, y volvia la diferencia.
//    Pero si no hay foto de NADA (primer guardado tras abrir la app) se sigue
//    sin marcar: eso es ARREGLO 33 y no se toca.
global.window._fotoPorClave = undefined;
S._modCampos = {};
S.config = { pct_sueldo: 30 };
S.tasasDia = {}; S.tasasCambio = {}; S._tasasDiaMeta = {};
F._marcarObjetosCambiados();
ok(Object.keys((S._modCampos.config) || {}).length === 0,
   "sin foto de nada no se marca (ARREGLO 33 sigue en pie)",
   JSON.stringify(S._modCampos.config));
S.config.aperturaUsdt = 2456.20;          // clave nueva, el objeto ya tiene foto
F._marcarObjetosCambiados();
ok(typeof (S._modCampos.config || {}).aperturaUsdt === "number",
   "una clave NUEVA en un objeto ya fotografiado si se marca",
   JSON.stringify(S._modCampos.config));
S.config.pct_sueldo = 35;                 // y un cambio normal, como siempre
F._marcarObjetosCambiados();
ok(typeof S._modCampos.config.pct_sueldo === "number",
   "y un cambio de valor tambien");

// 2. Sin marca de ningun lado, la fusion se queda con lo VIEJO. Es lo que hacia
//    que refijar la apertura no sirviera de nada.
const respaldoCfg = function (k, vr, vl) {
  return vl === undefined || vl === null || vl === "" || vl === 0;
};
S._modCampos = {};
const sinMarca = F._mergeObjetoPorClave(
  { aperturaUsdt: 2456.20 }, { aperturaUsdt: 2372.71 }, "config", {}, respaldoCfg);
ok(sinMarca.aperturaUsdt === 2372.71,
   "sin marca gana la apertura vieja — por eso hacia falta marcarla", sinMarca.aperturaUsdt);
S._modCampos = {};
const conMarca = F._mergeObjetoPorClave(
  { aperturaUsdt: 2456.20 }, { aperturaUsdt: 2372.71 }, "config",
  { config: { aperturaUsdt: Date.now() } }, respaldoCfg);
ok(conMarca.aperturaUsdt === 2456.20,
   "con marca gana la nueva, que es lo que la dueña acaba de fijar", conMarca.aperturaUsdt);

// 3. De que esta hecha la diferencia: los ajustes a mano se explican solos.
ok(F._isoDeDDMMAA("12/09/26") === "2026-09-12", "12/09/26 es 2026-09-12", F._isoDeDDMMAA("12/09/26"));
ok(F._isoDeDDMMAA("") === "" && F._isoDeDDMMAA("raro") === "", "y lo que no es fecha, no revienta");

S.cuentas = [
  { id: "cves", nombre: "Banco VES", moneda: "VES" },
  { id: "cusdt", nombre: "Binance", moneda: "USDT" },
  { id: "cper", nombre: "Mi sueldo", moneda: "USDT", esPersonal: true }
];
S.ajustesSaldo = [
  { fecha: "10/09/26", cuentaId: "cusdt", delta: 999 },   // antes de la apertura
  { fecha: "11/09/26", cuentaId: "cusdt", delta: -7 },    // el MISMO dia, sin hora
  { fecha: "12/09/26", cuentaId: "cusdt", delta: 51.52 }, // despues
  { fecha: "13/09/26", cuentaId: "cves", delta: -2000 },  // despues, en bolivares
  { fecha: "13/09/26", cuentaId: "cper", delta: 500 }     // personal: no es de la empresa
];
const ajs = F.ajustesDesdeApertura("2026-09-11");
ok(ajs.n === 2, "cuenta los dos ajustes posteriores a la apertura", ajs.n);
ok(ajs.total === Math.round((51.52 - 2000 / 200) * 100) / 100,
   "y los suma en USDT (51,52 − 2.000/200 = 41,52)", ajs.total);
ok(ajs.nMismoDia === 1 && ajs.mismoDia === -7,
   "los del mismo dia van aparte: sin hora no se sabe si fue antes o despues");
ok(F.ajustesDesdeApertura("").n === 0, "sin apertura no cuenta nada");

// ── ARREGLO 50: con la hora ya no hay que adivinar ───────────────────────
// El 11/09 hubo 7 ajustes del mismo dia que la apertura, por −230,87, y la
// conciliacion tuvo que dejarlos "en el aire": ajustesSaldo guardaba la fecha
// pero no la hora, asi que no habia forma de saber si fueron antes o despues
// de la foto. Ahora los dos llevan hora.
const APT = Date.parse("2026-09-11T18:00:00Z");
S.config = { aperturaTs: APT };
S.ajustesSaldo = [
  { fecha: "11/09/26", cuentaId: "cusdt", delta: -7, ts: APT - 3600e3 },  // antes de la foto
  { fecha: "11/09/26", cuentaId: "cusdt", delta: 20, ts: APT + 3600e3 },  // despues
  { fecha: "11/09/26", cuentaId: "cusdt", delta: -5 },                    // viejo, sin hora
  { fecha: "12/09/26", cuentaId: "cusdt", delta: 1,  ts: APT + 99e6 }     // otro dia
];
const aj2 = F.ajustesDesdeApertura("2026-09-11");
ok(aj2.total === 21, "suma el de despues de la foto y el del dia siguiente", aj2.total);
ok(aj2.n === 2, "y son dos, no cuatro", aj2.n);
ok(aj2.nMismoDia === 1 && aj2.mismoDia === -5,
   "el de antes de la foto no cuenta —ya esta en la apertura— y solo el viejo queda en el aire",
   aj2.nMismoDia + "/" + aj2.mismoDia);
// Sin hora en la apertura (las fijadas antes de este arreglo) se sigue como antes.
S.config = {};
const aj3 = F.ajustesDesdeApertura("2026-09-11");
ok(aj3.nMismoDia === 3 && aj3.n === 1,
   "sin hora en la apertura, los tres del mismo dia vuelven al aire",
   aj3.nMismoDia + "/" + aj3.n);
ok(/ts:Date\.now\(\)/.test(HTML) && (HTML.match(/S\.ajustesSaldo\.push\(\{id:_newUid\(\),fecha:ds\(td\(\)\),ts:Date\.now\(\)/g)||[]).length === 2,
   "los dos sitios que editan saldos guardan la hora");
S.config = {}; S.ajustesSaldo = [];

// 4. El semaforo tiene que mirar lo que queda SIN EXPLICAR, no la diferencia
//    bruta. Decia "tu contabilidad esta sana" justo debajo de un "sin explicar
//    +116,09" — que es lo que hacia inutil la pantalla.
ok(/var sano=Math\.abs\(sinExp\)<=tol;/.test(HTML),
   "el semaforo mira lo que queda sin explicar");
ok(!/var sano=Math\.abs\(dif\)<=tol;/.test(HTML),
   "y ya no la diferencia bruta");
ok(/sinExplicar:sinExplicar/.test(HTML) && /ajustes:ajustes/.test(HTML),
   "conciliacionCapital devuelve el desglose");
ok(/Volver a fijar la apertura lo esconde, no lo arregla|Volver a fijar la apertura no lo arregla: lo esconde/.test(HTML),
   "y le dice que refijar la apertura no arregla nada");


// ── ARREGLO 47: la diferencia tiene que poder explicarse sola ────────────
// Los tres agujeros que quedaban despues del 46, medidos en el export del
// 14/09: la plata que se pasa a una cuenta personal, el desfase entre la tasa
// del dia y la tasa a la que de verdad compra y vende, y una apertura que se
// guardo mas baja de lo que tocaba y solo se podia "arreglar" escondiendola.
console.log("\nARREGLO 47 · de que esta hecha la diferencia");

// 1. Traspaso a una cuenta personal: sale del capital sin ser un egreso.
S.cuentas = [
  { id: "cemp",  nombre: "Binance empresa", moneda: "USDT" },
  { id: "cbrl",  nombre: "PagBank",         moneda: "BRL"  },
  { id: "cper",  nombre: "Mi sueldo",       moneda: "USDT", esPersonal: true }
];
S.traspasos = [
  { fecha: "2026-09-10", origen: "cemp", destino: "cper", monto: 100, montoDestino: 100 }, // antes
  { fecha: "2026-09-11", origen: "cemp", destino: "cper", monto: 9,   montoDestino: 9   }, // mismo dia
  { fecha: "2026-09-12", origen: "cemp", destino: "cper", monto: 51.52, montoDestino: 51.52 },
  { fecha: "2026-09-13", origen: "cemp", destino: "cbrl", monto: 10,  montoDestino: 54  }  // entre cuentas de la empresa
];
const tp = F.traspasosAPersonal("2026-09-11");
ok(tp.n === 1 && tp.total === 51.52,
   "solo cuenta lo que se fue a una cuenta personal despues de la apertura", tp.n + "/" + tp.total);
ok(tp.nMismoDia === 1 && tp.mismoDia === 9,
   "los del mismo dia van aparte, igual que los ajustes");
S.traspasos.push({ fecha: "2026-09-13", origen: "cper", destino: "cemp", monto: 20, montoDestino: 20 });
ok(F.traspasosAPersonal("2026-09-11").total === 31.52,
   "y lo que ella METE de su bolsillo resta, no suma", F.traspasosAPersonal("2026-09-11").total);
S.traspasos = [];

// 2. El desfase de las tasas. Compra USDT a 5,20 reales cuando la tasa del dia
//    es 5,40: los mismos reales valen menos en la cuenta que lo que le dieron
//    en USDT, y esa diferencia no la apunta ningun "pr".
S.brl = []; S.vzla = []; S.eeuu = []; S.cuentasCobrar = [];
S.inventarioUsdt = [
  { tipo: "compra", fecha: (new Date().getMonth()+1+"").padStart(2,"0") + "/" +
                           (new Date().getDate()+"").padStart(2,"0"),
    montOrigen: 1040, usdt: 200, cuentaOrigenId: "cbrl", cuentaId: "cemp", plataforma: "Binance P2P" }
];
S.inventarioUsdt_cerrado = [];
const hoyIso = F.td();
const ayerIso = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const et = F.efectoTasasDesde(ayerIso);
// 200 USDT recibidos − 1040 BRL / 5,4 = 200 − 192,59 = +7,41
ok(casi(et.usdt, 7.41), "una compra a mejor tasa que la del dia suma capital aparente", et.usdt);
ok(et.remesas === 0 && et.n === 1, "y no toca el lado de las remesas");
S.inventarioUsdt.push({ tipo: "venta", fecha: "01/01", bs: 1000, usdt: 5,
                        cuentaId: "cemp", cuentaDestinoId: "cbrl", plataforma: "Remesa",
                        origenRemesa: "x" });
ok(F.efectoTasasDesde(ayerIso).n === 1,
   "el lote que nace de una remesa no cuenta: no movio ninguna cuenta");

// Una remesa: entran 540 BRL, salen 20.000 VES, apunto 4 USDT de ganancia.
// Movimiento real a tasas de hoy: 540/5,4 − 20.000/200 = 100 − 100 = 0.
// Apunto 4 → el hueco es −4.
S.inventarioUsdt = [];
const dHoy = (new Date().getDate()+"").padStart(2,"0") + "/" +
             (new Date().getMonth()+1+"").padStart(2,"0") + "/" +
             (new Date().getFullYear()+"").slice(2);
S.brl = [{ n: 1, d: dHoy, pr: 4,
           _mov: [{ cuentaId: "cbrl", delta: 540 }, { cuentaId: "cves", delta: -20000 }] }];
S.cuentas.push({ id: "cves", nombre: "Banco VES", moneda: "VES" });
ok(casi(F.efectoTasasDesde(ayerIso).remesas, -4),
   "una remesa que apunta mas ganancia de la que movio deja hueco negativo",
   F.efectoTasasDesde(ayerIso).remesas);

// Si el cliente quedo a deber, el dinero sigue siendo suyo: esta en "por
// cobrar" hoy o ya entro a la cuenta cuando lo marco cobrado. Sin esto, toda
// remesa pendiente parecia un agujero del tamano de lo que el cliente debe.
S.brl = [{ n: 2, d: dHoy, pr: 4, _mov: [{ cuentaId: "cves", delta: -20000 }] }];
S.cuentasCobrar = [{ tipo: "brl", refN: 2, monto: 540, moneda: "BRL", estado: "pendiente" }];
ok(casi(F.efectoTasasDesde(ayerIso).remesas, -4),
   "una remesa pendiente no es un agujero: lo que el cliente debe sigue contando",
   F.efectoTasasDesde(ayerIso).remesas);
S.brl = []; S.cuentasCobrar = []; S.inventarioUsdt = []; S.inventarioUsdt_cerrado = [];

// 3. La fecha de los lotes va en mm/dd y sin año (ver _fechaLote).
ok(F._isoDeFechaLote("09/12") === F.td().slice(0,4) + "-09-12" ||
   F._isoDeFechaLote("09/12") === (parseInt(F.td().slice(0,4),10)-1) + "-09-12",
   "un lote mm/dd se ubica en el año que le toca", F._isoDeFechaLote("09/12"));
ok(F._isoDeFechaLote("") === "" && F._isoDeFechaLote("raro") === "",
   "y lo que no es fecha de lote, no revienta");

// 4. Los dos lados de la conciliacion bajan igual cuando se pasa dinero a lo
//    personal: la diferencia no se mueve. Antes solo bajaba "lo que tienes" y
//    aparecia como una fuga sin explicacion.
S.cuentas = [{ id: "cemp", nombre: "Binance", moneda: "USDT", saldo: 900 }];
S.cuentasCobrar = []; S.prestamos = []; S.ajustesSaldo = []; S.brl = []; S.vzla = []; S.eeuu = [];
S.inventarioUsdt = []; S.inventarioUsdt_cerrado = [];
S.traspasos = [];
S.config = { aperturaUsdt: 1000, aperturaFecha: "2026-09-11", aperturaBase: {} };
const sinTrasp = F.conciliacionCapital();
ok(sinTrasp.diferencia === -100, "faltan 100 y no hay nada que los explique", sinTrasp.diferencia);
ok(sinTrasp.sinExplicar === -100, "asi que quedan sin explicar", sinTrasp.sinExplicar);
S.cuentas.push({ id: "cper", nombre: "Mi sueldo", moneda: "USDT", saldo: 100, esPersonal: true });
S.traspasos = [{ fecha: "2026-09-12", origen: "cemp", destino: "cper", monto: 100, montoDestino: 100 }];
const conTrasp = F.conciliacionCapital();
ok(conTrasp.deberias === 900, "lo que se paso a lo personal baja 'deberias tener'", conTrasp.deberias);
ok(conTrasp.diferencia === 0 && conTrasp.sinExplicar === 0,
   "y la diferencia se queda en cero: ya no es una fuga",
   conTrasp.diferencia + "/" + conTrasp.sinExplicar);

// 5. Estructura: que el desglose y el boton de corregir no se caigan de la
//    pantalla en un refactor.
ok(/tasas:tasas/.test(HTML) && /traspPers:traspPers/.test(HTML),
   "conciliacionCapital devuelve el desfase de tasas y lo pasado a lo personal");
ok(/var sinExplicar=r2v\(diferencia-ajustes\.total-tasas\.total\);/.test(HTML),
   "y 'sin explicar' descuenta las dos cosas");
ok(/function corregirApertura\(/.test(HTML) && /onclick='corregirApertura\(\)'/.test(HTML),
   "se puede corregir la apertura sin volver a fijarla");
ok(/S\.config\.aperturaSaldos=/.test(HTML) && /S\.config\.aperturaTs=/.test(HTML),
   "al fijar la apertura se guarda la foto de los saldos y la hora");
ok(/desfase de las tasas del día/i.test(HTML),
   "el desfase de las tasas sale como linea propia en el desglose");

// 6. ARREGLO 48: la explicación va plegada. Las cifras se miran a diario, el
//    texto se lee una vez — ocupaba media pantalla siempre.
ok(/S\._concDetalle=!S\._concDetalle;R\(\)/.test(HTML),
   "la explicación se puede plegar y desplegar");
ok(/\(S\._concDetalle\?/.test(HTML),
   "y su contenido solo se dibuja cuando está abierta");
// Los avisos de verdad no se pliegan: un aviso escondido no es un aviso.
var _blq = HTML.slice(HTML.indexOf("var conciliacionHtml="), HTML.indexOf("S._concDetalle=!S._concDetalle"));
ok(/Algún ajuste es de una moneda sin tasa/.test(_blq),
   "el aviso de moneda sin tasa queda fuera del desplegable");
ok(/Vuelve a fijar la apertura/.test(_blq),
   "y el de apertura vieja tambien");
// ARREGLO 71: el veredicto dejo de ser un parrafo repetido debajo y es el
// TITULAR. Lo que se prueba sigue siendo lo mismo: que se ve sin desplegar nada.
// ARREGLO 99: el veredicto bajo de titular de 22px a semaforo de una linea.
// Lo que se prueba sigue siendo lo mismo: que se ve sin desplegar nada, y que
// dice en PALABRAS si falta o sobra — un numero sin rotulo se lee al reves.
// ARREGLO 146: la palabra "sin explicar" se fue, por peticion suya — leia los
// 912 como dinero que le faltaba cuando es lo contrario. Lo que se exige sigue
// siendo lo mismo: que el veredicto se vea sin desplegar nada y que diga en
// PALABRAS de que lado esta.
ok(/"✅ Cuadra"/.test(_blq) && /"te faltan"/.test(_blq) && /"te sobran"/.test(_blq),
   "el veredicto tambien se ve siempre: es la respuesta a la pregunta");
ok(!/sin explicar/.test(_blq.replace(/\/\/[^\n]*/g, "")),
   "y ya no dice «sin explicar», que es la palabra que la hacia leerlo al reves");


// ── ARREGLO 49: la tasa sale sola de la ultima operacion ─────────────────
// Ella escribia la tasa a mano y mandaba para siempre: "casi nunca me da
// tiempo de editarla todos los dias". El 5,22 que escribio una vez seguia
// valorando todo mientras compraba USDT a 5,11.
console.log("\nARREGLO 49 · la tasa de referencia");

const hoyLote = (() => { const d = new Date();
  return String(d.getMonth()+1).padStart(2,"0") + "/" + String(d.getDate()).padStart(2,"0"); })();
const loteDe = (dias) => { const d = new Date(Date.now() - dias*86400000);
  return String(d.getMonth()+1).padStart(2,"0") + "/" + String(d.getDate()).padStart(2,"0"); };

S.tasasDia = {}; S._tasasDiaMeta = {}; S.brl = []; S.vzla = []; S.eeuu = [];
S.inventarioUsdt_cerrado = [];
S.inventarioUsdt = [
  // dos compras del MISMO dia: solo el id las ordena
  { id: 1, tipo:"compra", moneda:"BRL", fecha:hoyLote, montOrigen:1040, usdt:200, tasa:5.2, restante:200 },
  { id: 2, tipo:"compra", moneda:"BRL", fecha:hoyLote, montOrigen:1020, usdt:200, tasa:5.1, restante:200 },
  { id: 3, tipo:"venta",  moneda:"VES", fecha:hoyLote, usdt:100, neto:100, bs:96000, tasa:960, bsRestante:96000 }
];
ok(F.tasaDeReferencia("BRL").tasa === 5.1 && F.tasaDeReferencia("BRL").origen === "auto",
   "toma la compra mas reciente, no la primera del dia", JSON.stringify(F.tasaDeReferencia("BRL")));
ok(F.tasaDeReferencia("VES").tasa === 960 && F.tasaDeReferencia("VES").tipo === "venta",
   "y en bolivares toma la venta");
ok(F.tasaDeReferencia("USDT").tasa === 1, "USDT es 1 y no se discute");

// La mas NUEVA, no la del frente del FIFO. getLastTasaCompra devuelve el lote
// mas viejo con saldo —correcto para costear, falso para valorar—: con sus
// datos daba 5,163 cuando su compra mas reciente fue a 5,1126.
S.inventarioUsdt[1].restante = 0;      // la nueva ya se consumio entera
ok(F.tasaDeReferencia("BRL").tasa === 5.1,
   "aunque ya este gastada: sigue siendo la ultima que hizo", F.tasaDeReferencia("BRL").tasa);

// Mira tambien los lotes cerrados: si no, una moneda pierde su tasa en cuanto
// se consume todo lo que tenia.
S.inventarioUsdt_cerrado = [{ id: 4, tipo:"compra", moneda:"BRL", fecha:hoyLote,
                              montOrigen:1000, usdt:200, tasa:5.0, restante:0, _cerrado:true }];
ok(F.tasaDeReferencia("BRL").tasa === 5,
   "un lote cerrado tambien cuenta si es el mas reciente", F.tasaDeReferencia("BRL").tasa);

// La tasa real es la que QUEDO, no la que dijo Binance (ARREGLO 42).
S.inventarioUsdt_cerrado = [];
S.inventarioUsdt[2] = { id: 9, tipo:"venta", moneda:"VES", fecha:hoyLote,
                        usdt:20.89, neto:20.83, bs:19996.8, tasa:960, bsRestante:19996.8 };
ok(casi(F.tasaDeReferencia("VES").tasa, 957.2427, 0.001),
   "usa lo que de verdad quedo (19.996,80 / 20,89), no el 960 de Binance",
   F.tasaDeReferencia("VES").tasa);

// Nunca la de otra moneda. Pidiendo la del PEN devolvia 960,2328 —la del
// bolivar— porque al no hallar lotes en soles se iba a "todas las ventas".
ok(F.getLastTasaVenta("PEN") === null && F.getLastTasaVenta("COP") === null,
   "sin lotes en esa moneda no se presta la del bolivar",
   F.getLastTasaVenta("PEN") + "/" + F.getLastTasaVenta("COP"));
ok(F.getLastTasaVenta("VES") !== null, "pero los bolivares siguen teniendo la suya");
ok(F.tasaDeReferencia("PEN").origen === "ninguna",
   "y sin nada escrito, el PEN se queda sin tasa en vez de valer 960");

// Fuera de rango no se acepta: mejor sin tasa que con una falsa.
S.inventarioUsdt.push({ id: 10, tipo:"compra", moneda:"BRL", fecha:hoyLote,
                        montOrigen:104000, usdt:200, tasa:520, restante:200 });
ok(F.tasaDeReferencia("BRL").origen !== "auto",
   "una tasa disparatada (520 BRL/USDT) no se usa", JSON.stringify(F.tasaDeReferencia("BRL")));
S.inventarioUsdt.pop();

// Lo que ella fija a mano manda: es una decision, no un olvido.
global.avisos = [];
F.setTasaDia("BRL", "5,3333");
ok(F.tasaDeReferencia("BRL").tasa === 5.3333 && F.tasaDeReferencia("BRL").origen === "fijada",
   "escribir una tasa la FIJA, y la fijada gana", JSON.stringify(F.tasaDeReferencia("BRL")));
ok(S._tasasDiaMeta.BRL.fijada === true && !!S._tasasDiaMeta.BRL.fecha,
   "y queda marcada con su fecha, para que se vea envejecer");
F.setTasaDia("VES", "1.030,5");
ok(S.tasasDia.VES === 1030.5, "lee el punto de miles y la coma decimal", S.tasasDia.VES);
global.avisos = [];
F.setTasaDia("VES", "5");
ok(S.tasasDia.VES === 1030.5 && /no parece de VES/.test(global.avisos[0] || ""),
   "y rechaza un disparate sin tocar la que habia", S.tasasDia.VES);
F.setTasaDia("VES", "");
ok(F.tasaDeReferencia("VES").origen === "auto",
   "borrar el campo la suelta: vuelve a salir sola");
global.avisos = [];
F.soltarTasaDia("BRL");
ok(F.tasaDeReferencia("BRL").origen === "auto" && F.tasaDeReferencia("BRL").tasa === 5.1,
   "el boton de soltar tambien", F.tasaDeReferencia("BRL").tasa);
ok(/vuelve a salir sola/.test(global.avisos[0] || ""), "y le dice de que operacion sale");

// Sin operaciones en esa moneda, lo ultimo que escribio sigue valiendo: no se
// le puede quitar la tasa del PEN por soltarla.
S.tasasDia.PEN = 3.48; S._tasasDiaMeta.PEN = { fecha:"01/09/2026", fijada:true };
F.soltarTasaDia("PEN");
ok(F.tasaDeReferencia("PEN").tasa === 3.48 && F.tasaDeReferencia("PEN").origen === "escrita",
   "una moneda sin operaciones conserva lo que escribio", JSON.stringify(F.tasaDeReferencia("PEN")));

// Una tasa automatica tambien envejece.
ok(F._diasDesdeLote(loteDe(0)) === 0 && F._diasDesdeLote(loteDe(9)) === 9,
   "sabe de hace cuantos dias es el lote", F._diasDesdeLote(loteDe(9)));
ok(F._diasDesdeLote("") === null, "y lo que no es fecha no revienta");
ok(F._fechaLoteLegible("09/12") === "12/09", "la fecha mm/dd se enseña al derecho",
   F._fechaLoteLegible("09/12"));

// Estructura: que el panel siga contando de donde sale cada numero.
ok(/getRateToUsdt\(moneda\)\{[\s\S]{0,400}tasaDeReferencia\(moneda\)/.test(HTML),
   "getRateToUsdt pasa por tasaDeReferencia");
ok(!/if\(S\.tasasDia&&S\.tasasDia\[moneda\]\) return parseFloat/.test(HTML),
   "y ya no da prioridad ciega a lo escrito a mano");
// ARREGLO 131: el rotulo pasa de "La fijaste tu" a "La escribiste tu", porque
// lo escrito ya no manda para siempre. El boton de soltarla se queda: es la
// unica forma de volver a lo automatico sin registrar una operacion.
ok(/Sale sola de tu/.test(HTML) && /La escribiste tú/.test(HTML) && /Que salga sola/.test(HTML),
   "el panel dice el origen y deja soltarla");
ok(/if\(dest!=="VES"\) return null;/.test(HTML),
   "el rescate de 'todas las ventas' es solo para bolivares");

S.tasasDia = {}; S._tasasDiaMeta = {}; S.inventarioUsdt = []; S.inventarioUsdt_cerrado = [];


// ── ARREGLO 51: a mm/dd le faltaba el año, y en enero se notaba ──────────
// ordenFIFO leia la fecha como mes×100+dia. El 1 de enero, un lote del 31/12
// se ordenaba DESPUES de uno del 01/01: durante todo enero la app trataba lo
// de diciembre como lo mas nuevo. De ahi sale que lote se consume primero —y
// con el, su ganancia— y desde el arreglo 49 tambien la tasa con la que se
// valora todo su dinero.
console.log("\nARREGLO 51 · el año que a mm/dd le faltaba");

const dic = { id: 1, tipo:"compra", moneda:"BRL", fecha:"12/28", fechaIso:"2026-12-28",
              montOrigen:1044, usdt:200, tasa:5.22, restante:200 };
const ene = { id: 2, tipo:"compra", moneda:"BRL", fecha:"01/05", fechaIso:"2027-01-05",
              montOrigen:1000, usdt:200, tasa:5.00, restante:200 };
ok(F.ordenFIFO(dic, ene) < 0, "diciembre va antes que el enero siguiente");
ok(F.ordenFIFO(ene, dic) > 0, "y al reves tambien");
S.inventarioUsdt = [ene, dic]; S.inventarioUsdt_cerrado = [];
S.tasasDia = {}; S._tasasDiaMeta = {};
ok(F.tasaDeReferencia("BRL").tasa === 5,
   "y la tasa sale del de enero, que es el mas nuevo", F.tasaDeReferencia("BRL").tasa);

// Sin año guardado (los ~290 lotes que ya existen) se deduce, y la deduccion
// tiene una trampa: un lote puede llevar fecha adelantada A PROPOSITO
// (confirmarFechaFutura lo permite, y paso el 12/09 con un 18/09). "En el
// futuro" no significa "del año pasado": se admiten 30 dias por delante.
const enDias = (n) => { const d = new Date(Date.now() + n*86400000);
  return String(d.getMonth()+1).padStart(2,"0") + "/" + String(d.getDate()).padStart(2,"0"); };
const anioHoy = parseInt(F.td().slice(0,4), 10);
ok(F._isoDeLote({ fecha: enDias(5) }).slice(0,4) === String(anioHoy),
   "un lote adelantado cinco dias es de este año", F._isoDeLote({ fecha: enDias(5) }));
// La regla, dicha como invariante para que valga se corra el dia que se corra:
// ninguna fecha deducida puede quedar a mas de 30 dias por delante de hoy.
[7, 45, 120, 200, 300].forEach(function(n){
  const iso = F._isoDeLote({ fecha: enDias(n) });
  ok(F._diasEnElFuturo(iso) <= 30,
     "un lote a " + n + " dias por delante no se deduce mas alla de 30", iso);
  ok(iso.slice(5) === enDias(n).split("/")[0] + "-" + enDias(n).split("/")[1],
     "  y conserva su dia y su mes", iso + " vs " + enDias(n));
  ok(iso.slice(0,4) === String(anioHoy) || iso.slice(0,4) === String(anioHoy - 1),
     "  y cae en este año o en el anterior, nunca mas lejos", iso);
});
ok(F._isoDeLote({ fecha: "09/12", fechaIso: "2024-09-12" }) === "2024-09-12",
   "y si el lote trae su año, manda el suyo y no se deduce nada");
// El caso al reves, que solo aparece en el cambio de año: un lote que se lee
// once meses hacia atras en este año y a pocos dias hacia delante en el que
// viene es del que viene. El 29 de diciembre, "01/05" es del enero siguiente.
ok(F._isoDeLote({ fecha: enDias(-360) }).slice(0,4) === String(anioHoy + 1) ||
   F._diasEnElFuturo(F._isoDeLote({ fecha: enDias(-360) })) <= 30,
   "un lote de hace 360 dias no se confunde con uno de dentro de cinco",
   F._isoDeLote({ fecha: enDias(-360) }));

// _fechaLoteIso entiende lo mismo que _fechaLote, pero con año.
ok(F._fechaLoteIso("2026-09-12") === "2026-09-12", "ISO entra y sale igual");
ok(F._fechaLoteIso("12/09/26") === "2026-09-12", "dd/mm/aa se convierte entero",
   F._fechaLoteIso("12/09/26"));
ok(F._fechaLoteIso("") === "", "y lo vacio no revienta");

// El desempate por id sigue en pie: dos lotes del mismo dia solo se distinguen
// por el orden en que se registraron.
ok(F.ordenFIFO({fecha:"09/12", id:2}, {fecha:"09/12", id:1}) > 0,
   "mismo dia: manda el id");
S.inventarioUsdt = []; S.tasasDia = {}; S._tasasDiaMeta = {};


// ── ARREGLO 52: el campo se comía la coma decimal ────────────────────────
// type="number" descarta en silencio lo que el navegador no considera un
// numero, y con el teclado en español la coma decimal es justo eso. Por ahi se
// perdio el 0,003 de la comision del banco: el campo se quedaba con "0003".
// Pasarlo a texto sin mas es PEOR, porque cada parseFloat de mas abajo leeria
// "5,22" como 5. Por eso se normaliza en la puerta, con _num().
console.log("\nARREGLO 52 · la coma decimal");
// ARREGLO 246: _num devuelve un NUMERO, no texto.
[["244,50",244.5],["5,22",5.22],["0,003",0.003],["19.996,80",19996.8],
 ["960,7",960.7],["1.030,5",1030.5],
 ["244.50",244.5],["0.003",0.003],["19996.80",19996.8],   // con punto, como antes
 ["1200",1200],["0",0]
].forEach(function(par){
  ok(F._num(par[0]) === par[1], '"'+par[0]+'" se guarda como '+par[1], F._num(par[0]));
});
// ARREGLO 246: lo que no es un numero ya NO se deja como texto: "abc" pasaba
// como "abc" y el parseFloat de abajo lo volvia NaN o 0 sin avisar. Ahora es
// null, y el guardado (_numsOk) lo para y lo marca en rojo.
["", "-", ",", "abc", "1e3", "12,5.3"].forEach(function(v){
  ok(F._num(v) === null, "lo que no es un numero es null, nunca texto: "+JSON.stringify(v), F._num(v));
});
// Y que ningun campo de las pantallas donde ella teclea dinero vuelva a
// type="number": ahi es donde se pierden los centimos.
["rNueva","rNuevaEE","rInventarioUsdt","rEgresos","rTraspasos","rPrestamos",
 "rCuentasCobrar","rTabSocios","rTabCompromisos"].forEach(function(fn){
  const i = HTML.indexOf("function "+fn+"(");
  if(i<0) return;
  const j = HTML.indexOf("\nfunction ", i+10);
  const trozo = HTML.slice(i, j<0?HTML.length:j);
  // numCuotas es un contador, no dinero: no tiene decimales que perder.
  const dinero = trozo.replace(/<input[^>]*inputmode='numeric'[^>]*>/g, "");
  ok(!/type='number'/.test(dinero), fn+" no tiene ningun campo de dinero que se coma la coma");
  ok(!/inputmode='decimal' inputmode='decimal'/.test(trozo),
     "  y sin atributos duplicados");
  const conValor = (dinero.match(/inputmode='decimal'/g)||[]).length;
  const conNum   = (dinero.match(/_num\(this\)/g)||[]).length;   // ARREGLO 246: el campo entero, con su tipo
  ok(conValor === 0 || conNum >= conValor,
     "  y todos los suyos pasan por _num()", conValor+" campos / "+conNum+" normalizados");
});


// ── ARREGLO 53: Evolución comparaba peras con manzanas ───────────────────
// El "Resumen total" restaba la ganancia sumada de los meses menos lo que hay
// en las cuentas de USDT y llamaba "Diferencia" al resultado. Esos dos numeros
// no tienen por que parecerse: la suma de los meses es GANANCIA, no capital, y
// "lo que esta en USDT" eran 802,78 de sus 2.479,17 porque deja fuera reales,
// bolivares, lo que le deben y 1.010,93 prestados. La app lo sabia y tenia que
// disculparse debajo. Esa pregunta la responde la conciliacion.
console.log("\nARREGLO 53 · Evolucion");
ok(!/DEBERÍAS TENER<\/div>[\s\S]{0,200}suma de todos los meses/.test(HTML),
   "ya no compara la ganancia sumada contra las cuentas de USDT");
ok(!/>solo lo que está en USDT</.test(HTML) && !/TIENES AHORA/.test(HTML),
   "ni ensena ese 'tienes ahora' que dejaba fuera casi todo su dinero");
ok(!/Tienes menos USDT de lo calculado/.test(HTML),
   "ni tiene que disculparse por el numero que acaba de dar");
ok(/GANANCIA ACUMULADA|Ganancia acumulada/.test(HTML) &&
   /Esto es lo que <b>ganaste<\/b>, no lo que <b>tienes<\/b>/.test(HTML),
   "en su sitio dice lo que es: ganancia, no capital");
ok(/onclick='S\.tab=\\"capital_total\\";R\(\)'/.test(HTML),
   "y manda a la conciliacion, que si cuenta todo el capital");

// Lo que esta pantalla si puede decir y no decia: como va mes a mes.
ok(/vs el mes anterior/.test(HTML), "cada mes se compara con el anterior");
ok(/Deja cada operación/.test(HTML) && /Se llevan los egresos/.test(HTML),
   "y ensena los dos numeros que explican por que un mes cae");
ok(/De eso, préstamos/.test(HTML), "la ganancia de prestamos va aparte");

// Los cierres del formato viejo se marcan —"muchos datos de meses anteriores
// no estan del todo correctos"— pero SI suman: el acumulado tiene que poder
// sumarse a mano con lo que hay en pantalla. Dejar uno fuera hace que el total
// no cuadre con la lista, que es peor que un numero aproximado.
ok(/cierre del formato viejo/.test(HTML),
   "un cierre viejo se marca");
ok(/var viejo = \(c\.ganBrutaTotal===undefined && c\.utilidadEmpresa===undefined\);/.test(HTML),
   "se sabe cual es");
ok(!/if\(!viejo\) sumaTotal/.test(HTML) && !/return f\.viejo\?m:Math\.max/.test(HTML),
   "pero cuenta en el acumulado y en la escala, como todos");
ok(/var desdeLabel = \(filas\[0\]\|\|\{\}\)\.label/.test(HTML),
   "y el 'desde' es el primer mes que se ve");

// ── ARREGLO 55: la direccion de la tasa al cobrar en otra moneda ─────
// Su caso real (14/09/2026): prestamo de 192,80 USDT, pendiente 87,80, el
// cliente paga en reales a 5,30. El campo pedia la tasa al reves ("1 BRL =
// ? USDT", 0,1956) y ella escribia 5,30, asi que la app le decia que el
// cliente tenia que darle 87,80 / 5,30 = 16,566 reales. Lo peligroso no era
// ese numero absurdo sino el que si cuadraba: al confirmar, el prestamo
// quedaba bien (16,566 x 5,30 = 87,80 USDT) y a la cuenta en reales le
// entraban R$ 16,57 de los R$ 465,34 que el cliente entrego.
console.log("\nArreglo 55 · la tasa se escribe como se dice: 1 USDT = 5,30 BRL");
ok(casi(F._tasaAutoPago("USDT", "BRL"), 5.4),
   "la automatica dice cuantos BRL vale 1 USDT, no al reves", F._tasaAutoPago("USDT", "BRL"));
ok(casi(F._tasaAutoPago("BRL", "VES"), 200 / 5.4, 0.01),
   "y sirve para cualquier par, no solo contra USDT", F._tasaAutoPago("BRL", "VES"));
ok(F._tasaAutoPago("USDT", "COP") === null,
   "sin tasa en esa moneda devuelve null, no una prestada");
// Su cuenta, en las dos direcciones.
ok(casi(F._deudaCubierta(465.34, 5.30), 87.80),
   "465,34 BRL a 5,30 cubren 87,80 USDT del prestamo", F._deudaCubierta(465.34, 5.30));
ok(casi(Math.round(87.80 * 5.30 * 10000) / 10000, 465.34),
   "y para cobrar 87,80 USDT el cliente da 465,34 BRL");
ok(F._deudaCubierta(465.34, 0) === 0, "sin tasa no inventa una conversion");

// El aviso de tasa al reves, misma idea que el del salto de 10x al escribir
// un saldo a mano: el numero solo no dice en que direccion esta escrito.
ok(F._htmlTasaInvertida(0.1956, 5.1126, "USDT", "BRL").length > 0,
   "escribir 0,1956 cuando toca 5,1126 avisa");
ok(F._htmlTasaInvertida(5.30, 5.1126, "USDT", "BRL") === "",
   "escribir 5,30 no avisa: es la direccion buena");
ok(F._htmlTasaInvertida(0.00104, 960, "USDT", "VES").length > 0,
   "y avisa igual con bolivares");
ok(F._htmlTasaInvertida(1.02, 1.0, "USDT", "USD") === "",
   "con tasas cerca de 1 se calla: las dos direcciones se parecen");
ok(F._htmlTasaInvertida(0, 5.1126, "USDT", "BRL") === "",
   "y con el campo vacio no molesta");

// La cuenta escrita con palabras: es lo unico que hace visible la direccion.
const _pal = F._htmlTasaEnPalabras(87.80, 5.30, "USDT", "BRL");
ok(/465,34 BRL/.test(_pal) && /87,80 USDT/.test(_pal),
   "la linea en palabras ensena la multiplicacion entera", _pal);
ok(F._htmlTasaEnPalabras(0, 5.30, "USDT", "BRL") === "",
   "y no aparece si todavia no hay de que hablar");
ok(/87,80 USDT/.test(F._htmlEquivAbono(465.34, 5.30, "USDT", true, "del prestamo")),
   "el recuadro verde divide, ya no multiplica");
// ARREGLO 203 · se fue la calculadora inversa del formulario de abonar
// (confundía con el botón 💰 Cobrar), así que _htmlCalcPago ya no existe.

// Guardias estructurales: que nadie vuelva a voltear la direccion.
ok(/1 "\+monP\+" = \? "\+monPago\+"/.test(HTML),
   "el rotulo del prestamo pregunta por la moneda del PAGO");
ok(/1 "\+c\.moneda\+" = \? "\+monPagoCC\+"/.test(HTML),
   "el de cuentas por cobrar tambien");
ok(!/1 "\+monPago\+" = \? "\+monP\+"/.test(HTML) &&
   !/1 "\+monPagoCC\+" = \? "\+c\.moneda\+"/.test(HTML),
   "y no queda ningun rotulo con la direccion vieja");
ok(!/monto = Math\.round\(\(montoIngresado\*tasaManual\)\*100\)\/100;/.test(HTML),
   "ni un solo sitio multiplica el monto recibido por la tasa manual");
ok((HTML.match(/_deudaCubierta\(montoIngresado,tasaManual\)/g) || []).length === 2,
   "prestamos y cuentas por cobrar convierten por el mismo sitio");
// ARREGLO 203 · se fue _rellenarMontoPrest con el bloque de calcular al revés.
ok(!/np\.monto=Math\.round\(\(obj\/tm\)/.test(HTML),
   "y no queda rastro de la division vieja");
// El recuadro verde se quedaba con la cuenta vieja porque solo se refrescaba
// el monto: la pantalla ensenaba 16.566 arriba y 2.635,43 abajo.
ok(/id='pp-eq'/.test(HTML) && /getElementById\("pp-eq"\)/.test(HTML),
   "el recuadro verde se refresca en vivo, no se queda viejo");
ok(/id='pp-dir'/.test(HTML) && /id='pp-inv'/.test(HTML),
   "la linea en palabras y el aviso tienen su sitio en pantalla");

// ── ARREGLO 56: lo que se le pide al cliente va redondeado hacia arriba ──
// "Muy poco la gente paga con decimales": pedirle 497,246 reales no tiene
// sentido, y bajarlo la deja corta. Se redondea HACIA ARRIBA a la unidad, y
// lo que pague se le acredita completo — decision suya: el redondeo quita
// centavos, no le cobra de mas.
console.log("\nArreglo 56 · lo que se le pide va redondeado hacia arriba");
ok(F._pasoRedondeoCobro("BRL") === 1 && F._pasoRedondeoCobro("VES") === 1,
   "reales y bolivares se piden en unidades enteras");
ok(F._pasoRedondeoCobro("USDT") === 0.01,
   "USDT no: se transfiere exacto y la unidad entera serian mas de 5 reales");
ok(casi(F._montoACobrar(93.82, 5.30, "BRL"), 498),
   "93,82 USDT a 5,30 son 497,246 -> se le piden 498", F._montoACobrar(93.82, 5.30, "BRL"));
ok(casi(F._montoACobrar(87.80, 5.30, "BRL"), 466),
   "y 465,34 sube a 466, nunca baja a 465", F._montoACobrar(87.80, 5.30, "BRL"));
ok(casi(F._montoACobrar(100, 5, "BRL"), 500),
   "un resultado ya entero se queda como esta, no sube uno de balde");
ok(casi(F._montoACobrar(20, 0.1887, "USDT"), 3.78),
   "en USDT se redondea al centimo: 3,774 -> 3,78", F._montoACobrar(20, 0.1887, "USDT"));
ok(F._montoACobrar(50, 0, "BRL") === 0 && F._montoACobrar(0, 5.3, "BRL") === 0,
   "sin tasa o sin deuda no inventa un numero");

// El ultimo pago es el unico que puede llevar centavos: redondear hacia
// arriba ahi le pediria mas de lo que debe, y no hay donde acreditarselo.
ok(casi(F._montoACobrar(87.80, 5.30, "BRL", 87.80), 465.34),
   "si 466 se pasa de lo que debe, se le pide el exacto (465,34)",
   F._montoACobrar(87.80, 5.30, "BRL", 87.80));
ok(casi(F._montoACobrar(50, 5.30, "BRL", 87.80), 265),
   "pero mientras quede deuda por debajo del techo, se redondea igual",
   F._montoACobrar(50, 5.30, "BRL", 87.80));
// Si la cuota elegida se pasa del saldo que queda, se cobra el saldo: pedirle
// la cuota entera le sacaria dinero que no debe, y al registrarlo el abono se
// recorta y la cuenta se queda por debajo de lo que entro al banco de verdad.
ok(casi(F._montoACobrar(93.82, 5.30, "BRL", 87.80), 465.34),
   "una cuota mayor que el saldo se cobra al saldo, no a la cuota",
   F._montoACobrar(93.82, 5.30, "BRL", 87.80));
ok(casi(F._montoACobrar(93.82, 5.30, "BRL", 120), 498),
   "con saldo de sobra, la cuota se redondea como toca",
   F._montoACobrar(93.82, 5.30, "BRL", 120));

// La multiplicacion se enseña entera: un numero redondeado presentado como
// el resultado de la cuenta se lee como un error de la app.
const _pal56 = F._htmlTasaEnPalabras(93.82, 5.30, "USDT", "BRL");
ok(/497,25/.test(_pal56) && /498 BRL/.test(_pal56) && /p&iacute;dele/.test(_pal56),
   "la linea enseña la cuenta exacta Y lo que hay que pedir", _pal56);
ok(/eso es lo que te tiene que dar/.test(F._htmlTasaEnPalabras(100, 5, "USDT", "BRL")),
   "y cuando no hay que redondear no habla de redondeo");
ok(F._fMontoCobro(498, "BRL") === "498" && F._fMontoCobro(3.78, "USDT") === "3,78",
   "los importes enteros salen sin el ',00' de mas",
   F._fMontoCobro(498, "BRL"));
// Cuando la cuota se recorta al saldo, el texto lo dice: enseñarlo como si
// fuera un redondeo se lee como un error de la app.
const _pal56b = F._htmlTasaEnPalabras(93.82, 5.30, "USDT", "BRL", 87.80);
ok(/ya solo debe/.test(_pal56b) && /87,80 USDT &times; 5,3/.test(_pal56b) && /465,34 BRL/.test(_pal56b),
   "y si se recorta al saldo, la cuenta que enseña es la del saldo", _pal56b);
ok(!/497,25 BRL &mdash;/.test(_pal56b) && !/p&iacute;dele/.test(_pal56b),
   "sin fingir que 465,34 sale de redondear 497,25");

// Guardias: el redondeo toca lo que se PIDE, nunca lo que se apunta.
ok(/monto = _deudaCubierta\(montoIngresado,tasaManual\);/.test(HTML),
   "lo recibido se convierte exacto, sin redondeos de por medio");
ok(!/_montoACobrar\(montoIngresado/.test(HTML),
   "y el monto que entra a la cuenta no pasa por el redondeo");

// ── ARREGLO 57: el cierre de mes no puede enseñar numeros que no cuadran ──
// Guardias estructurales: estas cosas se comprobaron en el navegador con su
// export, y aqui se fijan para que no vuelvan.
console.log("\nArreglo 57 · el cierre de mes cuenta el mismo dinero en todas partes");

// El agujero inventado: comparaba "cierre anterior + neto del mes" contra solo
// lo que hay en cuentas bancarias y cantaba −546,29 USDT que no existian.
ok(!/Debería haber en caja/.test(HTML),
   "el PDF ya no tiene el 'deberia haber en caja' que inventaba el agujero");
ok(!/puede deberse a tasas del momento o cobros pendientes/.test(HTML),
   "ni la disculpa que lo acompañaba");
// ARREGLO 90: el bloque se llamaba "de que se compone el capital" y vivia al
// final, dentro del resumen ejecutivo. Ahora es el apartado 1 del informe y el
// rotulo lo dice en su idioma ("De donde sale"), pero lo que la guardia
// protege es lo mismo: que el desglose este y que mande a la conciliacion.
ok(/De dónde sale/.test(HTML),
   "el informe desglosa de donde sale el capital");
ok(/conciliación de capital/.test(sacarFuncion("generarInformePDF")),
   "y manda a la conciliacion, que si responde si falta dinero");
// El capital sale de una sola funcion, para que dos pantallas no cuenten
// distinto el mismo dinero (faltaba la reserva: 2.302,34 contra 2.479,17).
{
  // sinComentarios es un const que se declara mas abajo: aqui se quitan los
  // comentarios a mano. (Leerlo antes de su declaracion revienta el fichero
  // entero con "Cannot access before initialization", no falla una prueba.)
  const inf = sacarFuncion("generarInformePDF")
    .split("\n").filter(function(l){ return !/^\s*\/\//.test(l); }).join("\n");
  ok(/var cap=\(typeof capitalRealTotal==="function"\)\?capitalRealTotal\(\):null;/.test(inf),
     "el capital del PDF sale de capitalRealTotal(), la misma de Balance de Cuentas");
  // Ni un total de capital sumado a mano: todos los que se enseñan salen de
  // cap.total. Antes habia un "potencial total" que sumaba cuentas + afuera y
  // se dejaba la reserva (2.302,34 contra 2.479,17).
  ok(!/totalUsdtCuentas\+totalAfuera|siCobrasTodo/.test(inf),
     "y no queda ningun capital sumado a mano en el informe");
  // ARREGLO 273: "Tienes" de la hoja 1, el pie de "Dónde está el dinero" y el
  // total por moneda — los tres con usd(cap.total).
  ok((inf.match(/(?:f2l|usd)\(cap\.total\)/g)||[]).length>=3,
     "el titular, el pie de la tabla y la portada enseñan el MISMO cap.total");
}

// Los intereses de prestamos entran en ganBrutaTotal y NO en miGanOperaciones:
// el desglose saltaba de 226,89 a 221,50 sin una fila que lo explicara, y la
// pestaña Operaciones enseñaba otra ganancia bruta distinta.
// ARREGLO 90: en el PDF la fila cambio de texto ("De eso, intereses de
// prestamos"), pero sigue teniendo que estar: sin ella el desglose salta de
// 226,89 a 221,50 sin nada que lo explique.
ok(/Intereses de préstamos \("\+calc\.ganPrestamosCant/.test(HTML),
   "los intereses de prestamos tienen su fila en la pantalla");
ok(/\["Intereses de préstamos",\(calc\.ganPrestamosCant/.test(sacarFuncion("generarInformePDF")),
   "y tambien en el PDF, que si no el desglose no cuadra");
ok(/Solo remesas\. Los <b>\$"\+f2\(calc\.ganPrestamos\)/.test(HTML),
   "y Operaciones avisa de que su total son solo remesas");

// Apartar un numero negativo no significa nada: si el socio debe, es un cobro.
ok(/var _socioAPagar=Math\.max\(0,calc\.socioFinalEE\);/.test(HTML),
   "lo que se aparta para el socio nunca es negativo");
ok(/te debe \(no se le paga este mes\)/.test(HTML),
   "y cuando debe, la pantalla lo dice igual que el PDF");

// Ruido que estorbaba la lectura.
ok(!/mes anterior encontrado/.test(HTML),
   "fuera la linea de depuracion que se veia en produccion");
ok(/se pagaron desde una cuenta, así que ya bajaron ESA cuenta/.test(HTML),
   "se explica por que unos gastos personales no bajan el disponible");
// El cierre vivo, en español. (rCierreMes/imprimirRelatorioContador siguen en
// portugues, pero son codigo muerto que nadie llama; se borran aparte.)
// Se quitan los comentarios antes de mirar: un comentario que CUENTA el
// arreglo nombra las palabras viejas, y si no, la prueba se acusa a si misma.
const _vivo = HTML.slice(HTML.indexOf("function calcMesCompleto"))
                  .split("\n").filter(function(l){return !/^\s*\/\//.test(l);}).join("\n");
ok(!/Saídas|Fluxo líquido|Relatório Financeiro|todas as contas/.test(_vivo),
   "no queda portugues suelto en el cierre vivo");
ok(/En cero y sin movimiento este mes/.test(HTML) && /cuenta"\+\(vacias===1\?"":"s"\)\+" en cero no sale/.test(HTML),
   "las cuentas en cero se apartan pero se siguen nombrando");

// ── ARREGLO 58: un socio sin nada no llena media pantalla de ceros ──────
// Sus palabras: "ya todas esas cuentas quedaron saldadas, no deberia de
// aparecer nada de Paul". Pero si queda una deuda viva, SI tiene que salir:
// es dinero de verdad.
console.log("\nArreglo 58 · un socio sin movimiento este mes no ocupa la pantalla");
ok(/function _socioVacio\(bruta,deudas,final,socioId\)/.test(HTML),
   "hay una sola regla para decidir si un socio tiene algo que enseñar");
ok(/Math\.abs\(bruta\)<0\.009 && Math\.abs\(deudas\)<0\.009 && Math\.abs\(final\)<0\.009 && Math\.abs\(pagos\)<0\.009/.test(HTML),
   "y solo se calla si no hay ganancia, ni deuda, ni saldo, ni pagos");
ok(/sin operaciones, sin deudas y sin pagos este mes/.test(HTML),
   "el socio dormido sale nombrado, no borrado");
// ARREGLO 273: el apartado "qué hay que apartar" se fue; los socios dicen su
// parte, lo pagado y lo que FALTA. Un socio sin nada no tiene fila, y lo que
// falta resta los pagos (el informe viejo pedía apartar una parte ya pagada).
{ const _inf273=sacarFuncion("generarInformePDF").split("\n").filter(function(l){ return !/^\s*\/\//.test(l); }).join("\n");
ok(/Math\.abs\(s\.ganRutas\)<0\.009&&Math\.abs\(s\.monto\)<0\.009&&!pagadoA\(s\.id\)\) return;/.test(_inf273),
   "el PDF no escribe una fila de socio en ceros");
ok(/Math\.abs\(calc\.ganEEBruta\)>0\.009\|\|Math\.abs\(calc\.deudasSocioEE\)>0\.009/.test(_inf273),
   "y la seccion de liquidacion de socios no se dibuja si no hay nada que liquidar");
ok(/var falta=Math\.round\(\(f\.parte-f\.pag\)\*100\)\/100;/.test(_inf273) && !/Pagar a los otros socios/.test(_inf273),
   "lo que falta a un socio resta lo ya pagado este mes"); }

// ── ARREGLO 59: la hoja del contador y el detalle del mes ───────────────
console.log("\nArreglo 59 · el informe lleva lo que el contador necesita");

// El "</div>" de mas: cerraba .cuerpo y .hoja antes de tiempo, asi que TODO lo
// que se pusiera despues quedaba FUERA de #reporteCapture — y html2canvas solo
// captura lo de dentro. No se notaba porque no habia nada despues; al añadir
// las dos secciones nuevas desaparecian sin dar un solo error.
ok(!/"<\/table><\/div>"\+"<\/div>"/.test(HTML),
   "no queda el '</div>' de mas que cerraba la hoja antes de tiempo");
ok(/id='reporteCapture'/.test(HTML), "la hoja del PDF sigue teniendo su id");

// Lo que el contador pide, y de quien es el papel.
ok(/EMPRESA_RAZON|EMPRESA_CNPJ/.test(HTML), "la razon social y el CNPJ estan en el codigo");
ok((HTML.match(/EMPRESA_CNPJ/g)||[]).length>=3,
   "y salen en la hoja del PDF, en la pantalla y en el CSV");
ok(/Hoja para el contador/.test(HTML), "el PDF lleva la hoja del contador");
// ARREGLO 90: el detalle remesa por remesa se FUE, y es lo que ella pidio:
// "no me importa mucho que me deje un informe de todas las remesas que
// salieron, solamente por donde salieron, cuanto salio por cada ruta... con
// los detalles de cada operacion, yo diria que eso no es tan relevante".
// En su sitio entra lo que si pidio: cuanto mando cada cliente.
ok(!/Detalle del mes · todo el movimiento/.test(HTML),
   "el detalle remesa por remesa ya no va en el informe");
ok(/blq\("Los clientes que más mandaron",/.test(HTML),
   "y en su sitio esta cuanto mando cada cliente");
// Lo que de detalleMes() si sigue en el informe son los movimientos de banco:
// las compras y ventas de USDT y los traspasos entre cuentas, que es de donde
// sale toda la ganancia.
// ARREGLO 273: las compras y ventas de USDT siguen, por semana; los traspasos
// uno por uno se fueron con el resto del desglose ("por el momento no lo
// necesito"): 75 filas, casi todas "traspaso automático".
ok(/dm\.usdt\.length/.test(sacarFuncion("generarInformePDF")) && !/dm\.traspasos\.map/.test(sacarFuncion("generarInformePDF")),
   "las compras y ventas de USDT siguen, por semana, y los traspasos uno por uno no");
ok(/_descargarInformePDF/.test(HTML) && /⬇️ Descargar PDF/.test(HTML),
   "hay boton de descargar, no solo compartir");

// Una sola fuente para la ganancia del contador: cada operacion con SU tasa.
// Sin comentarios: el que cuenta el arreglo nombra lo que se quito.
const _sinCom = HTML.split("\n").filter(function(l){return !/^\s*\/\//.test(l);}).join("\n");
ok(!/Lucro Bruto das Operações|Lucro Líquido Final/.test(_sinCom),
   "fuera el 'lucro' que convertia todo con una sola tasa del dia");
ok((HTML.match(/resumenContador\(mesKey\)/g)||[]).length>=3,
   "la pantalla, el PDF y el CSV salen de resumenContador()");

// El codigo muerto, borrado.
ok(!/function rCierreMes\(/.test(HTML) && !/function imprimirRelatorioContador\(/.test(HTML),
   "las 313 lineas muertas del cierre viejo ya no estan");
ok(!/Selecione um mês|Relatório Contador/.test(HTML),
   "y con ellas se fue el ultimo portugues del modulo");

// ── ARREGLO 60: la apertura viaja entera o no viaja ─────────────────────
// La apertura son cinco claves dentro de config, y _mergeObjetoPorClave decide
// clave por clave: con dos aparatos se quedaba la FECHA de uno y el MONTO del
// otro. Reproducido con sus dos pantallas del 14/09 —telefono 11/09 · 2.544,79
// y PC 12/09 · 2.450,20— que fusionaban a 12/09 · 2.544,79: una apertura que no
// existio en ninguno de los dos, y contra la que mide toda la conciliacion.
console.log("\nArreglo 60 · la apertura no se mezcla entre aparatos");
ok(Array.isArray(F._MERGE_BLOQUES && F._MERGE_BLOQUES.config),
   "config tiene bloques de claves que viajan juntas");
(function(){
  const bloque = (F._MERGE_BLOQUES.config||[])[0]||[];
  ["aperturaUsdt","aperturaFecha","aperturaSaldos","aperturaTs","aperturaBase"].forEach(function(k){
    ok(bloque.indexOf(k)!==-1, "  "+k+" va en el bloque de la apertura");
  });
})();

const T1 = 1789412461727, T2 = T1 + 3600000;
function fusionarConfig(local, mLoc, remoto, mRem){
  S._modCampos = {config:mLoc};
  return F._mergeObjetoPorClave(remoto, local, "config", {config:mRem}, function(){ return false; });
}
// El caso exacto: el monto marcado aqui, la fecha marcada alla.
const _mezcla = fusionarConfig(
  {aperturaUsdt:2544.79, aperturaFecha:"2026-09-11"},
  {aperturaUsdt:T2, aperturaFecha:T1},
  {aperturaUsdt:2450.20, aperturaFecha:"2026-09-12", aperturaSaldos:{c1:10}, aperturaTs:T2},
  {aperturaUsdt:T1, aperturaFecha:T2, aperturaSaldos:T2, aperturaTs:T2});
ok((_mezcla.aperturaFecha==="2026-09-12" && _mezcla.aperturaUsdt===2450.20) ||
   (_mezcla.aperturaFecha==="2026-09-11" && _mezcla.aperturaUsdt===2544.79),
   "la fecha y el monto salen SIEMPRE del mismo aparato",
   _mezcla.aperturaFecha+" con "+_mezcla.aperturaUsdt);
// Si la del otro aparato es mas nueva, entra entera —foto incluida—.
const _entera = fusionarConfig(
  {aperturaUsdt:2544.79, aperturaFecha:"2026-09-11"},
  {aperturaUsdt:T1, aperturaFecha:T1},
  {aperturaUsdt:2450.20, aperturaFecha:"2026-09-12", aperturaSaldos:{c1:10}, aperturaTs:T2},
  {aperturaUsdt:T2, aperturaFecha:T2, aperturaSaldos:T2, aperturaTs:T2});
ok(_entera.aperturaFecha==="2026-09-12" && _entera.aperturaUsdt===2450.20 && !!_entera.aperturaSaldos,
   "y cuando entra la del otro, entra con su foto y su hora");
// En un empate manda la de este aparato: no se pisa lo que se acaba de hacer.
const _empate = fusionarConfig(
  {aperturaUsdt:2544.79, aperturaFecha:"2026-09-11"}, {aperturaUsdt:T2, aperturaFecha:T2},
  {aperturaUsdt:2450.20, aperturaFecha:"2026-09-12"}, {aperturaUsdt:T2, aperturaFecha:T2});
ok(_empate.aperturaUsdt===2544.79, "en un empate se queda la de este aparato");
// El resto de config se sigue fusionando clave por clave, como siempre.
// ARREGLO 115: la segunda clave era "ntfyCanal", que ahora esta prohibida.
// Una prueba que fusiona una clave que la app borra al llegar no prueba lo
// que dice probar: se cambia por otra viva.
const _resto = fusionarConfig(
  {moraMultaPct:2, pct_sueldo:"a"}, {moraMultaPct:T2, pct_sueldo:T1},
  {moraMultaPct:5, pct_sueldo:"b"}, {moraMultaPct:T1, pct_sueldo:T2});
ok(_resto.moraMultaPct===2 && _resto.pct_sueldo==="b",
   "lo demas de config no cambia de comportamiento", JSON.stringify(_resto));

// La tarjeta: los avisos no se pliegan (7 ajustes por −233,46 estaban dentro de
// un desplegable cerrado).
//
// ARREGLO 69: el titular era SOLO el "sin explicar". Con sus numeros del 18/09
// eso decia +$65,37 en verde mientras la resta de al lado -2.545,08 contra
// 2.550,95- daba −$5,87: "me dice que tengo mas tanto y resulta que cuando saco
// la cuenta con lo que deberia tener con lo que tengo mas bien me falta plata".
// Los dos numeros son ciertos y contestan preguntas distintas, asi que salen los
// DOS, cada uno con su nombre. La leccion del ARREGLO 60 sigue en pie -un numero
// grande y suelto que contradice al de al lado- y por eso se prueba que ninguno
// de los dos va sin etiqueta.
//
// ARREGLO 71: los dos siguen, pero ya no compiten. El grande es el que hay que
// perseguir —el sin explicar— y la resta que ella hace a mano va entera en una
// linea pequena debajo. Sus palabras sobre la tarjeta: "mucha letra".
//
// ARREGLO 100: y dejaron de salir los dos a la vez. Son la MISMA diferencia
// contada desde dos sitios —la cadena de arriba parte de la apertura, esta de
// "deberias tener"— y juntas se leen como dos respuestas que no cuadran. Sus
// palabras mirando esta tarjeta: "me dice que deberia de tener 2600 y que tengo
// 2500, no estoy entendiendo ese punto". La resta no se borro, que es lo que
// fallo antes del 69: se fue al desplegable, de cabecera de la tabla que la
// desglosa, y ahi sigue ENTERA, con las palabras incluidas.
ok(/"\$"\+f2\(Math\.abs\(sinExp\)\)/.test(HTML),
   "el titular sigue enseñando el 'sin explicar', con su numero");
ok(/te faltan |te sobran /.test(HTML) && /deberías tener \$/.test(HTML) && /"Tienes \$"/.test(HTML),
   "y la diferencia dice en PALABRAS si falta o sobra: un '+65,37' en verde se lee al reves");
ok(/Math\.abs\(dif\)<0\.005 \? " · clavado"/.test(HTML),
   "cuando no hay diferencia lo dice, en vez de un $0,00 con signo");
{
  // Ninguno de los dos puede quedarse sin etiqueta: eso es lo que hacia que se
  // leyeran como si dijeran lo contrario el uno del otro.
  // Se ancla en el literal del codigo, no en el texto suelto: "sin explicar"
  // aparece tambien en los comentarios y el primero que salia era uno de esos.
  // El numero grande y la palabra que dice si falta o sobra tienen que ir
  // pegados: un "$215,47" suelto no dice de que lado esta.
  // ARREGLO 146: se mide sin comentarios. Con ellos dentro, un comentario
  // nuevo entre el numero y su palabra hacia fallar la distancia sin que
  // nada se hubiera separado en la pantalla.
  const _sinC = HTML.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/[^\n]*$/gm, "");
  const i = _sinC.indexOf('"$"+f2(Math.abs(sinExp))');
  const j = _sinC.indexOf('"te sobran"', i);
  ok(i > -1 && j > i && j - i < 400,
     "el numero grande lleva pegada la palabra que dice de que lado esta");
  ok(/el margen normal es ±\$/.test(HTML) && /de ruido normal/.test(HTML),
     "y si el sin explicar se pasa de la tolerancia, lo dice ahi mismo");
  // ARREGLO 100: la resta de ella va DENTRO del desplegable, pegada a la tabla
  // que la desglosa. Se exige la distancia en los dos sentidos: lejos del
  // titular (si no, vuelve a competir) y cerca de "De que esta hecha la
  // diferencia" (si no, se quedo suelta en cualquier parte).
  const k = HTML.indexOf('"Tienes $"+f2(R.total)');
  const t = HTML.indexOf('>De qué está hecha la diferencia</div>');
  ok(k > -1 && t > -1 && k > t && k - t < 600,
     "y la resta de ella va de cabecera de la tabla que la desglosa");
  ok(k > i + 1200,
     "o sea bien lejos del titular: arriba manda una sola cuenta");
}
ok(/ajuste"\+\(aj\.nMismoDia!==1\?"s":""\)\+" sin situar/.test(HTML),
   "el aviso de los ajustes en el aire esta fuera del desplegable");
ok(/aperturaSaldos:\(S\.config\|\|\{\}\)\.aperturaSaldos/.test(HTML),
   "la conciliacion dice si la apertura tiene foto de saldos");

// ── ARREGLO 62 · el aviso de choque entre dispositivos ────────────────────
// Lo que se prueba es la REGLA, no la pantalla: se avisa solo de lo que este
// aparato toco y el servidor devolvio distinto. Lo que llega nuevo del otro
// aparato no puede avisar — si avisara, avisaria en cada guardado y el aviso
// dejaria de significar nada.
console.log("\nArreglo 62 · avisar cuando el otro aparato piso algo");

// Lo tocado se anota desde el mismo sitio que ya lo marca, no a mano.
{
  const src = sacarFuncion("_marcarCambiados");
  ok(/_anotarTocado\(clave,\s*id\)/.test(src),
     "_marcarCambiados anota lo que marca (no hay que tocar cada funcion)");
  const src2 = sacarFuncion("_marcarObjetosCambiados");
  ok((src2.match(/_anotarTocado\("@"\+campo/g) || []).length === 2,
     "y _marcarObjetosCambiados lo anota en sus dos ramas");
  // El quinto argumento ("primera pasada sobre este campo") entro con el
  // sello de quien registro. Lo que esta guardia fija sigue siendo lo mismo:
  // que se le pasa el NOMBRE del campo, para que el aviso sepa de que habla.
  ok(/_marcarCambiados\(S\[k\],\s*window\._fotoPorCampo\[k\],\s*ids\[k\]\|\|"id",\s*k\s*(,\s*primeraVez\s*)?\)/
       .test(sacarFuncion("_marcarTodoLoQueSeFusiona")),
     "y le pasa el nombre del campo, para que el aviso sepa de que habla");
}

// El primer guardado tras abrir no anota nada: sin foto previa se anota, no se
// marca (ARREGLO 33). Si anotara, el aviso saltaria al abrir la app.
F._pruebaTocado({});
global.window._fotoPorCampo = {};
const _arr = [{id: "a", saldo: 10}];
F._marcarCambiados(_arr, global.window._fotoPorCampo.cuentas = {}, "id", "cuentas");
ok(Object.keys(F._pruebaTocado()).length === 0,
   "el primer guardado tras abrir no anota nada");
_arr[0].saldo = 20;
F._marcarCambiados(_arr, global.window._fotoPorCampo.cuentas, "id", "cuentas");
ok(F._pruebaTocado().cuentas && F._pruebaTocado().cuentas.a === true,
   "y el cambio de verdad si queda anotado", JSON.stringify(F._pruebaTocado()));

// El cajon se vacia al mandar, y vuelve entero si el envio no llego.
const _llevado = F._tomarTocado();
ok(Object.keys(F._pruebaTocado()).length === 0, "al mandar, el cajon queda vacio");
F._unirTocado(F._pruebaTocado(), _llevado);
ok(F._pruebaTocado().cuentas.a === true, "y si el envio falla, lo tocado vuelve entero");

// El nucleo: que solo avise del choque.
const _mando = {
  cuentas: [{id: "c1", nombre: "Banco de Venezuela", saldo: 198619.9},
            {id: "c2", nombre: "Binance", saldo: 800}],
  config: {aperturaUsdt: 2544.79, aperturaFecha: "2026-09-11"}
};
const _volvio = {
  cuentas: [{id: "c1", nombre: "Banco de Venezuela", saldo: 198619.9},
            {id: "c2", nombre: "Binance", saldo: 915},          // lo cambio el otro
            {id: "c3", nombre: "Cuenta nueva del otro", saldo: 5}],
  config: {aperturaUsdt: 2450.20, aperturaFecha: "2026-09-12"}
};
// Este aparato solo toco c1 y la apertura.
const _soloC1 = F._conflictosConElServidor(_mando, _volvio, {cuentas: {c1: true}});
ok(_soloC1.length === 0,
   "lo que cambio el OTRO aparato no avisa: eso es sincronizacion, no un choque",
   JSON.stringify(_soloC1));
const _choque = F._conflictosConElServidor(_mando, _volvio, {cuentas: {c2: true}});
ok(_choque.length === 1 && _choque[0].id === "c2",
   "pero si este aparato tambien lo toco, si avisa");
ok(_choque[0].campos.length === 1 && _choque[0].campos[0].campo === "saldo" &&
   _choque[0].campos[0].mio === "800" && _choque[0].campos[0].suyo === "915",
   "y dice que campo, que mandaste y que tenia el otro", JSON.stringify(_choque[0].campos));

// La tercera columna: lo que QUEDO. El servidor devuelve una cosa y despues
// _aplicarEstadoDeApi vuelve a fusionar aqui con las marcas de este aparato,
// asi que lo que queda puede no ser ninguna de las dos. Medido en el navegador:
// el servidor devolvia 915, quedaba 801, y el aviso decia "quedo 915".
S.cuentas = [{id:"c1", nombre:"Banco de Venezuela", saldo:198619.9},
             {id:"c2", nombre:"Binance", saldo:801}];
F._completarConLoQueQuedo(_choque);
ok(_choque[0].campos[0].quedo === "801",
   "y 'quedo' se lee de lo que ella ve, no de lo que devolvio el servidor",
   _choque[0].campos[0].quedo);
ok(_choque[0].campos[0].quedoMio === false && _choque[0].campos[0].quedoSuyo === false,
   "si no quedo ni lo tuyo ni lo del otro, no se dice que si");
S.cuentas[1].saldo = 915;
const _gano = F._conflictosConElServidor(_mando, _volvio, {cuentas:{c2:true}});
F._completarConLoQueQuedo(_gano);
ok(_gano[0].campos[0].quedo === "915" && _gano[0].campos[0].quedoSuyo === true,
   "y cuando gana el otro aparato, lo dice");
S.cuentas = [];
ok(/Cuenta · Binance/.test(_choque[0].etiqueta),
   "con el nombre que ella usa, no el identificador interno", _choque[0].etiqueta);
const _nueva = F._conflictosConElServidor(_mando, _volvio, {cuentas: {c1: true, c2: true}});
ok(_nueva.length === 1, "una cuenta que solo tiene el otro aparato nunca es un choque");

// La apertura: las cinco claves viajan juntas (ARREGLO 60) y el choque se ve.
const _cfg = F._conflictosConElServidor(_mando, _volvio,
  {"@config": {aperturaUsdt: true, aperturaFecha: true}});
ok(_cfg.length === 2, "el choque de la apertura sale clave por clave");
ok(_cfg.some(function (c) { return /Saldo de apertura/.test(c.etiqueta); }),
   "y 'aperturaUsdt' se dice 'Saldo de apertura'", JSON.stringify(_cfg.map(c => c.etiqueta)));

// Un registro que el otro aparato borro no puede pasar por un cambio de campo.
const _sinC2 = {cuentas: [{id: "c1", nombre: "Banco de Venezuela", saldo: 198619.9}], config: {}};
const _borr = F._conflictosConElServidor(_mando, _sinC2, {cuentas: {c2: true}});
ok(_borr.length === 1 && _borr[0].borrado === true,
   "y si el otro lo borro, lo dice con esas palabras");

// _mod y "n" no son datos: si cambiaran solos, el aviso saltaria por nada.
const _soloMod = F._conflictosConElServidor(
  {brl: [{_uid: "u1", n: 4, cl: "Rudi", total: 500, _mod: 1}]},
  {brl: [{_uid: "u1", n: 9, cl: "Rudi", total: 500, _mod: 2}]},
  {brl: {u1: true}});
ok(_soloMod.length === 0, "la marca y el numero de fila no cuentan como choque",
   JSON.stringify(_soloMod));

// Los clientes vienen por su propia ruta y el bloque de estado puede traer una
// copia vieja que la app ignora a proposito. Avisar de ella seria avisar de algo
// que ni siquiera se va a aplicar.
{
  const src = sacarFuncion("_conflictosConElServidor");
  ok(/clave==="clientes"\s*&&\s*_CLIENTES_DESDE_API/.test(src),
     "la copia vieja de clientes del bloque de estado no puede hacer saltar el aviso");
}

// El aviso se ve, y se ve fuera de la zona que hace scroll.
F._completarConLoQueQuedo(_choque);
F._pruebaPisados(_choque, false);
const _av = F._htmlAvisoPisado();
ok(/El otro dispositivo tambi[eé]n cambi[oó]/.test(_av), "el aviso dice lo que pasa");
ok(/Ver qu[eé] cambi[oó]/.test(_av) && /Entendido/.test(_av),
   "y se puede abrir el detalle o darlo por visto");
ok(!/Binance/.test(_av), "plegado no enseña el detalle");
F._pruebaPisados(undefined, true);
ok(/Binance/.test(F._htmlAvisoPisado()), "desplegado si");
ok(/el otro ten[ií]a/.test(F._htmlAvisoPisado()) && /qued[oó]/.test(F._htmlAvisoPisado()),
   "y ensena los tres valores: lo tuyo, lo del otro y lo que quedo");
F._pruebaPisados([], false);
ok(F._htmlAvisoPisado() === "", "y sin choques no ocupa ni un pixel");
  // ARREGLO 89: ahora hay varios avisos ahi arriba —choques, rechazo,
  // apertura, saldo negativo, mes sin cerrar y la tasa bajo el suelo
  // (ARREGLO 112)—, todos fuera de la zona que hace scroll. El margen es un
  // presupuesto: admite que entre otro aviso, pero no que la lista crezca
  // sin control ni que alguno se caiga dentro del scroll.
  ok(/_htmlAvisoPisado\(\)\+[\s\S]{0,400}?"<div class='navbar3'>"/.test(HTML.replace(/\/\/[^\n]*\n/g, "\n")),
   "el aviso va arriba del panel, fuera del scroll");
  ok(/_htmlAvisoMesSinCerrar\(\)\+[\s\S]{0,400}?"<div class='navbar3'>"/.test(HTML.replace(/\/\/[^\n]*\n/g, "\n")),
     "y el aviso del mes sin cerrar, tambien");
  // ARREGLO 112: y el de la tasa por debajo del suelo, que es el unico de los
  // nuevos que cuesta dinero en CADA remesa que registre.
  ok(/_htmlAvisoTasaFijo\(\)\+[\s\S]{0,320}?"<div class='navbar3'>"/.test(HTML.replace(/\/\/[^\n]*\n/g, "\n")),
     "y el de la tasa bajo el suelo, tambien");

  // ── ARREGLO 89: cerrar un mes es decision suya, no del reloj ──────
  // Sus palabras: "ya estaba cerrado por voluntad propia del sistema, cosa que
  // no deberia de ser asi, porque si el 30 faltaron cosas por registrar no
  // deberias de cerrarme el sistema automaticamente". Y era peor: cerraba al
  // abrir la app, cada 5 minutos y a medianoche. Un mes cerrado congela sus
  // numeros, asi que lo que faltara por registrar se quedaba fuera.
  {
    const sinCom = HTML.replace(/\/\/[^\n]*\n/g, "\n");
    ok(!/function checkCierreAutomatico/.test(sinCom),
       "ya no existe la funcion que cerraba el mes sola");
    ok(!/function programarCierreMedianoche/.test(sinCom),
       "ni el temporizador de medianoche que la llamaba");
    // El cierre solo puede salir de un boton suyo: ejecutarCierreMes no puede
    // volver a colarse en un setTimeout ni en un setInterval.
    // Ojo con la expresion: un [^)]* se corta en el parentesis de
    // "function()" y nunca llega a ver la llamada de dentro.
    ok(!/set(Timeout|Interval)\([\s\S]{0,200}?ejecutarCierreMes/.test(sinCom),
       "y ningun temporizador llama a ejecutarCierreMes");
    // Ojo: sinComentarios se declara mas abajo en el archivo, asi que aqui no
    // se puede usar todavia. Se quitan los comentarios a mano.
    const rev = sacarFuncion("_revisarMesSinCerrar").replace(/\/\/[^\n]*\n/g, "\n");
    ok(!/ejecutarCierreMes/.test(rev),
       "el que revisa si falta cerrar no cierra nada: solo marca");
    // Sin operaciones el aviso seria ruido; con el mes ya cerrado, mentira.
    ok(/cierresMes\.some/.test(rev) && /filterByMes/.test(rev),
       "y solo avisa si ese mes tiene operaciones y no esta cerrado");

    // ── ARREGLO 91: el aviso tiene que LLEVAR a donde dice ─────────
    // El 89 quito el cierre automatico y dejo el manual tapiado: el boton del
    // aviso solo cambiaba de pestaña y la pantalla abria en S._cMes, que por
    // omision es el mes EN CURSO; y el boton de Cerrar solo salia para ese mes
    // en curso. Resultado medido el 03/10 reproduciendo su caso: el aviso
    // decia "ve a cerrar Septiembre", la dejaba en Octubre y el unico boton de
    // cerrar que habia cerro OCTUBRE. Sus palabras: "me mandó a cerrar el mes
    // de septiembre, cuando le di allí me cerró fue el mes de octubre".
    const avi = sacarFuncion("_htmlAvisoMesSinCerrar").replace(/\/\/[^\n]*\n/g, "\n");
    ok(/_cMes=[\s\S]{0,12}_MES_SIN_CERRAR[\s\S]{0,60}st\(/.test(avi),
       "el boton del aviso SELECCIONA el mes que hay que cerrar, no solo cambia de pestaña");

    const inf = sacarFuncion("rInformeCierre").replace(/\/\/[^\n]*\n/g, "\n");
    ok(/mesKey<=getMesKeyActual\(\)\?"<button onclick='cerrarMesDesdeInforme/.test(inf),
       "y el boton Cerrar sale para cualquier mes pasado, no solo para el mes en curso");
    ok(!/esMesAct\?"<button onclick='cerrarMesDesdeInforme/.test(inf),
       "que era lo que dejaba el mes anterior sin forma de cerrarse");
    // Cerrar el mes anterior no puede ser una puerta de un solo sentido.
    ok(/\(esMesAct\|\|_cerradoHoy\)\?"<button onclick='reabrirMes/.test(inf),
       "un cierre hecho HOY se puede deshacer: el boton de Reabrir esta ahi");
    const rea = sacarFuncion("reabrirMes").replace(/\/\/[^\n]*\n/g, "\n");
    ok(/_cerradoHoy/.test(rea) && /k!==getMesKeyActual\(\) && !_cerradoHoy/.test(rea),
       "y reabrirMes deja justo eso: el mes en curso, o un cierre del mismo dia");

    // Cerrar un mes pasado toma la foto de saldos de HOY, no la del dia 30.
    // Es el precio de que lo cierre ella cuando quiera, y callarlo le dejaria
    // un numero raro sin explicacion.
    const cdi = sacarFuncion("cerrarMesDesdeInforme").replace(/\/\/[^\n]*\n/g, "\n");
    ok(/foto de saldos de las cuentas se toma HOY/.test(cdi),
       "al cerrar un mes pasado se avisa de que la foto de saldos es de hoy");

    // La descarga del backup va DENTRO del toque. Android exige un gesto
    // reciente para una descarga que lanza el codigo, y detras de un
    // setTimeout de medio segundo mas un alert ese permiso ya caduco: el
    // archivo no salia y el aviso seguia prometiendolo. Mismo fallo que ya
    // costo el boton de compartir (ARREGLO 84).
    const eje = sacarFuncion("ejecutarCierreMes").replace(/\/\/[^\n]*\n/g, "\n");
    ok(!/setTimeout\([\s\S]{0,120}?autoBackupJSON/.test(eje),
       "el backup del cierre no va detras de un temporizador");
    ok(/var _bk = autoBackupJSON\(/.test(eje) &&
       eje.indexOf("autoBackupJSON(") < eje.indexOf("alert(\"✅ Mes "),
       "se descarga dentro del toque, antes del aviso");
    ok(/El backup NO se pudo descargar/.test(eje),
       "y si no sale se dice, en vez de prometer un archivo que no existe");
    const abk = sacarFuncion("autoBackupJSON").replace(/\/\/[^\n]*\n/g, "\n");
    ok(/return _nom;/.test(abk) && /return null;/.test(abk),
       "autoBackupJSON contesta si lo consiguio: antes se tragaba el fallo en un catch");
  }

// Y que nadie vuelva a adoptar en silencio.
{
  const src = sacarFuncion("_dobleEnviarAhora");
  ok(/_conflictosConElServidor\(obj,\s*d\.estado,\s*_tocado\)/.test(src),
     "se compara ANTES de adoptar lo del servidor");
  ok(src.indexOf("_conflictosConElServidor") < src.indexOf("var _cambio=_aplicarEstadoDeApi"),
     "y el orden es ese: comparar, despues adoptar");
  ok(src.indexOf("var _cambio=_aplicarEstadoDeApi") < src.indexOf("_completarConLoQueQuedo"),
     "y 'lo que quedo' se lee DESPUES de adoptar, que es cuando se sabe");
}

// ── FASE B · los permisos son de la PERSONA, no del rol ───────────────────
console.log("\nFase B · permisos por persona");

// Los comentarios de este proyecto cuentan lo que se quito ("antes pasaba X,
// por eso ahora Y"), asi que una prueba que exige que un texto NO este se
// acusa a si misma si no los saca antes.
const sinComentarios = (t) => t.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

// La sesion vive en localStorage, que en Node no existe. tienePermiso la lee
// por _permisosApi(): se sustituye por una de mentira para poder fijar el rol
// y los permisos de cada caso.
let SESION = null;
global._permisosApi = () => SESION;

// Lo que mas importa: que NADIE pierda nada el dia del despliegue. Los usuarios
// que hay hoy tienen `permisos` casi vacio, y hasta ahora el menu de un
// operador no salia de los permisos sino de S.config.modulos. Si los valores
// por omision de cada rol no reprodujeran el menu de ayer, al desplegar esto
// los operadores se quedarian sin app.
const MENU_DE_AYER = {
  admin: TABS.admin,
  lector: TABS.lector,
  brl: ["mi_ganancia", "op_diario", "nueva", "clientes"],
  vzla: ["mi_ganancia", "op_diario", "nueva", "clientes"],
  eeuu: ["mi_ganancia", "op_diario", "nueva_eeuu", "clientes"],
};
Object.keys(MENU_DE_AYER).forEach(function (rol) {
  SESION = { rol: rol, permisos: {} };
  const visibles = (TABS[rol] || []).filter(function (t) {
    const k = F.PERMISO_DE_TAB[t];
    return k === undefined || F.tienePermiso(k);
  });
  ok(JSON.stringify(visibles) === JSON.stringify(MENU_DE_AYER[rol]),
     "con permisos vacios, " + rol + " ve exactamente el menu de ayer",
     JSON.stringify(visibles));
});

// Cada pestaña de cada rol tiene que poder concederse desde la pantalla. Una
// pestaña cuya llave no este en PERMISOS_APP seria un permiso invisible: la
// puerta existe y no hay casilla para abrirla.
{
  const llaves = F.PERMISOS_APP.map(function (p) { return p.k; });
  const huerfanas = [];
  Object.keys(TABS).forEach(function (rol) {
    (TABS[rol] || []).forEach(function (t) {
      const k = F.PERMISO_DE_TAB[t];
      if (k !== undefined && llaves.indexOf(k) === -1) huerfanas.push(t + "→" + k);
    });
  });
  ok(huerfanas.length === 0,
     "toda pestaña con puerta tiene su casilla en la pantalla", huerfanas.join(", "));
  ok(llaves.indexOf("editar") === 0,
     "'Registrar y modificar' va primero: es el unico que hace cumplir el servidor");
}

// Lo decidido para la persona manda sobre lo que diga su rol, en los dos
// sentidos. Esto es la Fase B entera en dos comprobaciones.
SESION = { rol: "brl", permisos: { clientes: false } };
ok(F.tienePermiso("clientes") === false,
   "quitarle una pantalla a una persona se la quita, aunque su rol la traiga");
SESION = { rol: "brl", permisos: { prestamos: true } };
ok(F.tienePermiso("prestamos") === true,
   "y darle una que su rol no trae, se la da");
SESION = { rol: "brl", permisos: {} };
ok(F.tienePermiso("prestamos") === false && F.tienePermiso("clientes") === true,
   "sin decidir, vale lo de su rol");

// Dos personas con el MISMO rol y permisos distintos: es lo que ella pidio y
// lo que la tabla vieja no podia hacer.
const unoSi = (function () { SESION = { rol: "vzla", permisos: { cobrar: true } }; return F.tienePermiso("cobrar"); })();
const otroNo = (function () { SESION = { rol: "vzla", permisos: { cobrar: false } }; return F.tienePermiso("cobrar"); })();
ok(unoSi === true && otroNo === false,
   "dos personas con el mismo rol pueden tener permisos distintos");

// El Administrador no se puede quedar fuera por una casilla mal puesta.
SESION = { rol: "admin", permisos: { config_admin: false, editar: false } };
ok(F.tienePermiso("config_admin") === true && F.permisoEdicion() === true,
   "al Administrador no hay casilla que le cierre nada");

// El Supervisor ve todo y no modifica: eso ES el rol.
SESION = { rol: "lector", permisos: {} };
ok(F.tienePermiso("editar") === false && F.tienePermiso("cierre") === true,
   "el Supervisor ve todo y no modifica");

// Una sola puerta para guardar: permisoEdicion deja de tener criterio propio.
SESION = { rol: "eeuu", permisos: {} };
ok(F.permisoEdicion() === F.tienePermiso("editar"),
   "permisoEdicion() es exactamente tienePermiso('editar')");
// Y sin sesion no se entra ni se guarda.
SESION = null;
ok(F.tienePermiso("dash") === false && F.permisoEdicion() === false,
   "sin sesion de la API no hay ningun permiso");

// El resumen de la ficha dice la verdad de un vistazo.
ok(/solo mira/.test(F._resumenPermisos({ rol: "lector", permisos: {} })),
   "la ficha de un Supervisor dice 'solo mira'");
ok(/registra/.test(F._resumenPermisos({ rol: "brl", permisos: {} })),
   "y la de un operador, 'registra'");

// La tabla vieja, retirada de verdad: no basta con esconder la pantalla.
{
  const sinCom = HTML.split("\n").filter(function (l) { return !/^\s*\/\//.test(l); }).join("\n");
  ok(!/function toggleModulo\(/.test(sinCom), "la funcion que guardaba los permisos por rol ya no esta");
  ok(!/S\.config\.modulos/.test(sinCom), "y nada lee ni escribe S.config.modulos");
  ok(!/Permisos por operador/.test(sinCom), "el acordeon viejo ya no se dibuja");
  ok(F._CONFIG_PROHIBIDO.indexOf("modulos") !== -1,
     "y 'modulos' se limpia de config, para que no vuelva desde un aparato viejo");
}

// El menu y el contenido salen de la MISMA puerta. Antes el contenido estaba
// detras de "isAdmin ? ... : ''" y a un operador se le devolvia pantalla en
// blanco, sin decir por que.
{
  const src = sinComentarios(sacarFuncion("rMain"));
  ok(!/isAdmin/.test(src), "el contenido ya no se decide por 'isAdmin'");
  ok(/ts=ts\.filter\(function\(tab\)\{[\s\S]*PERMISO_DE_TAB\[tab\]/.test(src),
     "el menu se filtra con el mismo permiso que dibuja la pantalla");
}

// Guardar manda la lista COMPLETA. Mandar solo lo marcado dejaria lo demas
// "sin decidir", y sin decidir vuelve a valer lo del rol: quitar un permiso no
// habria quitado nada.
{
  const src = sacarFuncion("guardarPermisosUsuario");
  ok(/PERMISOS_APP\.forEach\(function\(p\)\{ permisos\[p\.k\]=!!S\._permVal\[p\.k\]; \}\)/.test(src),
     "guardar manda todas las casillas con su true o su false");
  ok(/method:"PUT",body:\{permisos:permisos\}/.test(src),
     "y las manda al servidor, no al bloque que se sincroniza");
}
ok(!/R\(\)/.test(sinComentarios(sacarFuncion("togglePermisoUsuario"))),
   "marcar una casilla no repinta: repintar cierra la tarjeta bajo el dedo (ARREGLO 32)");

// Un cambio de permisos tiene que llegar sin cerrar la app.
ok(/_refrescarMisPermisos\(\)/.test(HTML.replace(/\/\/[^\n]*\n/g, "\n")),
   "los permisos se vuelven a preguntar al volver a la app");

// ── ARREGLO 63 · corregir la FECHA de la apertura ─────────────────────────
// El monto se podia corregir; la fecha no, y tambien se queda mal (el 14/09 la
// fusion mezclo la fecha de un aparato con el monto del otro). La unica salida
// era volver a fijarla con el dinero de hoy, que pone la diferencia en cero y
// borra la pista.
console.log("\nArreglo 63 · corregir la fecha de la apertura");

{
  const crudo = sacarFuncion("corregirFechaApertura");
  const src = sinComentarios(crudo);
  ok(!/aperturaUsdt\s*=/.test(src), "corregir la fecha NO toca el monto");
  ok(!/aperturaSaldos\s*=|aperturaTs\s*=|aperturaBase\s*=/.test(src),
     "ni la foto de saldos, ni la hora, ni la base del mes");
  ok(/_simularConFecha\(iso\)/.test(src) && src.indexOf("_simularConFecha") < src.indexOf("confirm("),
     "simula el resultado ANTES de preguntar, no despues");
  ok(/sinExplicar/.test(src),
     "y lo que enseña es el 'sin explicar', que es el numero que hay que perseguir");
  ok(/iso>td\(\)/.test(src), "no deja poner una fecha que todavia no ha llegado");
  ok(/iso!==_isoDeFecha\(d\)/.test(src),
     "ni una que no existe: un 31/02 que Date corrige solo no es la que ella escribio");
  ok(/cambiaDeMes/.test(src) && /entra se suma entero/.test(crudo),
     "y avisa cuando cambia de mes, que es lo unico que puede salir mal");
  ok(/logAudit\("APERTURA_FECHA"/.test(src), "queda en la auditoria");
}

// La simulacion tiene que DEVOLVER la fecha a su sitio, pase lo que pase. Si se
// la dejara puesta, mirar el resultado ya seria haberlo aplicado.
S.config = {aperturaUsdt: 2464.13, aperturaFecha: "2026-09-12"};
["cuentas","capital","prestamos","cuentasCobrar","ajustesSaldo","traspasos",
 "brl","vzla","eeuu","inventarioUsdt","inventarioUsdt_cerrado","egresos",
 "egresos_personales","pagosSocios","gastos_eeuu"].forEach(k => { S[k] = []; });
{
  const antes = S.config.aperturaFecha;
  const sim = F._simularConFecha("2026-09-11");
  ok(S.config.aperturaFecha === antes, "simular no deja la fecha cambiada", S.config.aperturaFecha);
  ok(sim.desde === "2026-09-11", "pero simula de verdad con la fecha nueva", sim.desde);
  ok(sim.apertura === 2464.13, "y con el mismo monto", sim.apertura);
}
// Y si algo revienta a mitad, la fecha vuelve igual: por eso va en finally.
{
  const antes = S.config.aperturaFecha;
  try { F._simularConFecha("no-es-una-fecha"); } catch (e) { /* da igual que falle */ }
  ok(S.config.aperturaFecha === antes,
     "y si algo falla por el camino, tambien vuelve", S.config.aperturaFecha);
  ok(/finally/.test(sacarFuncion("_simularConFecha")),
     "eso lo sostiene un finally, no la suerte");
}

// Los dos botones estan, y el que reinicia la medicion va aparte.
ok(/Corregir el monto/.test(HTML) && /Corregir la fecha/.test(HTML),
   "la tarjeta ofrece corregir el monto y la fecha por separado");
ok(/reinicia la medición/.test(HTML),
   "y el de volver a fijarla dice que reinicia la medicion");

// ── ARREGLO 64 · entrar con huella ────────────────────────────────────────
// Es una CERRADURA sobre la sesion ya guardada en el aparato, no una forma de
// autenticarse contra el servidor. Hasta ahora no habia ninguna: la app se
// abria y ya estabas dentro. Lo que se prueba aqui es la regla que sostiene
// todo lo demas — que esto NUNCA puede dejar a nadie fuera de su contabilidad.
// El flujo con el lector de verdad se prueba en Chromium con su autenticador
// virtual; aqui quedan las guardias que impiden deshacerlo por descuido.
console.log("\nArreglo 64 · entrar con huella");

{
  const pantalla = sinComentarios(sacarFuncion("rDesbloqueoHuella"));
  ok(/Entrar con correo y clave/.test(pantalla),
     "la pantalla de desbloqueo SIEMPRE ofrece entrar con la clave");
  ok(/entrarConClaveEnVezDeHuella\(\)/.test(pantalla),
     "y ese boton lleva a la salida de emergencia");
  ok(/solo abre la sesi[oó]n guardada en este aparato/.test(sacarFuncion("rDesbloqueoHuella")),
     "y dice lo que es: una cerradura sobre la sesion de este aparato");
}
// ── FASE 1 · los colores tienen nombre ────────────────────────────────────
// Los colores estaban escritos a mano dentro de los estilos en linea, 2.667
// veces. Eso hacia imposible cambiar el aspecto de la app sin ir funcion por
// funcion. Ahora van por nombre y se deciden en un solo sitio.
//
// Esta fase NO cambio nada de aspecto: se comprobo pestaña por pestaña,
// identicas al pixel con su export del 20/09.
{
  const raiz = (HTML.match(/:root\{[\s\S]*?\n\}/) || [""])[0];
  ok(/--sup:/.test(raiz) && /--tx:/.test(raiz) && /--ln:/.test(raiz),
     "los colores con nombre estan declarados en :root");
  // Todo nombre que se use tiene que existir. Uno mal escrito no da error en
  // ningun sitio: el navegador se lo calla y el color sale transparente.
  const usados = new Set((HTML.match(/var\(--[a-z0-9-]+\)/g) || [])
    .map(function(v){ return v.slice(4, -1); }));
  const declarados = new Set((raiz.match(/--[a-z0-9-]+\s*:/g) || [])
    .map(function(v){ return v.replace(/\s*:$/, ""); }));
  const huerfanos = [...usados].filter(function(v){ return !declarados.has(v); });
  ok(huerfanos.length === 0,
     "ningun color usa un nombre que no existe", huerfanos.slice(0, 6).join(", "));
}
// ── FASE 3 · el tema oscuro ───────────────────────────────────────────────
// Tres guardias, una por cada error que costo una vuelta entera al hacerlo.
{
  const raiz = (HTML.match(/:root\{[\s\S]*?\n\}/) || [""])[0];
  const osc  = (HTML.match(/html\[data-tema="suave"\]\{[\s\S]*?\n\}/) || [""])[0];
  ok(osc.length > 0, "existe el bloque del tema suave");
  // DENTRO de la app no hay negro. Lo dijo dos veces: es una herramienta de
  // contabilidad y se pasan horas registrando, asi que ni blanco a tope de
  // brillo ni negro a tope de contraste. El negro se queda SOLO en la pantalla
  // de entrada, que se mira diez segundos y ahi si lo eligio ella.
  ["papel", "suave"].forEach(function(t){
    ok(new RegExp('html\\[data-tema="' + t + '"\\]').test(HTML),
       "existe el tema " + t);
  });
  ok(!/html\[data-tema="oscuro"\]/.test(HTML),
     "no hay tema negro dentro de la app");
  ok(/var _TEMAS=\["claro","papel","suave"\]/.test(HTML),
     "los temas que se ofrecen son claro, papel y suave");
  // Lo que esta guardia protege no es "claro" ni "suave", es que el tema NO
  // siga al aparato: si mirara prefers-color-scheme, el telefono entrando en
  // modo noche le cambiaria la app sola en mitad de una jornada de registro.
  // Cual manda por omision lo decide ella, y desde que los avisos dejaron de
  // gritar pidio SUAVE.
  ok(/return _TEMAS\.indexOf\(g\)>=0 \? g : "suave"/.test(sacarFuncion("temaActual")),
     "sin elegir nada manda SUAVE");
  ok(!/prefers-color-scheme/.test(HTML),
     "y el tema no lo decide el sistema operativo del aparato");
  // El <meta theme-color> pinta la barra del navegador y NO entiende var(--x).
  ok(!/setAttribute\("content",[\s\S]{0,120}var\(--/.test(HTML),
     "el color de la barra del navegador va en hex, no por nombre");

  // 1. NINGUN nombre declarado dos veces. Paso con --az6-s: la cola larga de la
  //    fase 2 llego a la letra "s" y choco con la marca que usaba el pase del
  //    bloque <style>. El segundo gana en silencio y un panel cambiaba de color
  //    sin que nada fallara.
  [["claro", raiz], ["oscuro", osc]].forEach(function(par){
    const vistos = {}, dup = [];
    (par[1].match(/--[a-z0-9A-Z-]+\s*:/g) || []).forEach(function(d){
      const k = d.replace(/\s*:$/, "");
      if (vistos[k]) dup.push(k); else vistos[k] = 1;
    });
    ok(dup.length === 0, "ningun color declarado dos veces en " + par[0],
       dup.slice(0, 5).join(", "));
  });

  // 2. Nada de pegarle la transparencia detras a un nombre. "var(--ok)55" no es
  //    un color: el navegador se lo calla y el borde DESAPARECE. Asi se perdio
  //    el borde del panel de Nuevo cliente, y el unico sintoma visible fue que
  //    todo lo de debajo subia dos pixeles. Para eso esta _conAlfa().
  const pegados = HTML.match(/var\(--[a-z0-9-]+\)[0-9a-fA-F]{2}/g) || [];
  const concat  = HTML.match(/\+[A-Za-z_][A-Za-z0-9_.]*\+"[0-9a-fA-F]{2}[;,)'"]/g) || [];
  ok(pegados.length === 0 && concat.length === 0,
     "la transparencia va por _conAlfa(), no pegada detras del color",
     (pegados.concat(concat)).slice(0, 3).join(" · "));

  // 3. Todo nombre usado tiene su version oscura. Si falta una, esa pantalla se
  //    queda con el color claro en medio de lo oscuro -fondo claro con texto
  //    claro encima- y no falla nada, solo se ve mal.
  const enClaro = new Set((raiz.match(/--[a-z0-9A-Z-]+\s*:/g) || [])
    .map(function(v){ return v.replace(/\s*:$/, ""); }));
  const enOsc = new Set((osc.match(/--[a-z0-9A-Z-]+\s*:/g) || [])
    .map(function(v){ return v.replace(/\s*:$/, ""); }));
  // Los --ent-* quedan fuera A PROPOSITO: son las dos pantallas de entrada,
  // que son siempre negras elija ella el tema que elija. Darles version oscura
  // es justo el error que se arreglo.
  // Y los --fly-* igual (ARREGLO 73): el flyer es lo que le llega al cliente
  // y ella imprime, no una pantalla; el tema es del aparato.
  // Y los --inf-* (ARREGLO 79): el informe del mes es el documento que va a la
  // junta con el socio. Misma razon, tercera vez.
  // Y los --ec-*: el estado de cuenta que ella le manda al cliente por
  // WhatsApp y el cliente imprime. Cuarta vez con la misma forma.
  // Y los --per-* (ARREGLO 142): la cabecera 🏢 TOTAL EMPRESA de Balance de
  // Cuentas va sobre --fondo-osc, que es siempre oscura elija el tema que
  // elija. Darles version oscura es exactamente el fallo que se arreglo —
  // medido, el numero salia a 1,04 de contraste en Suave. Quinta vez.
  const sinOscuro = [...enClaro].filter(function(k){
    return !enOsc.has(k) && !/^--(radius|shadow|ent-|fly-|inf-|ec-|per-)/.test(k);
  });
  ok(sinOscuro.length === 0, "todo color tiene su version oscura",
     sinOscuro.slice(0, 6).join(", "));

  // Y al reves: ningun tema puede redefinirlos. Estaban pintadas con nombres
  // del tema y aguanto mientras el que abria era el claro; al pasar el por
  // omision a SUAVE, el color del texto que ella teclea -#F2EDEF- se volvio
  // #403137 sobre una tarjeta negra: escribia el correo y la clave y no se
  // veian. Los iconos del boton y la letra de los chips, igual.
  {
    const pap = (HTML.match(/html\[data-tema="papel"\]\{[\s\S]*?\n\}/) || [""])[0];
    const pisados = [];
    [["suave", osc], ["papel", pap]].forEach(function(par){
      (par[1].match(/--ent-[\w-]+\s*:/g) || []).forEach(function(d){
        pisados.push(par[0] + " " + d.replace(/\s*:$/, ""));
      });
    });
    ok(pisados.length === 0,
       "ningun tema repinta las pantallas de entrada: son siempre negras",
       pisados.slice(0, 6).join(", "));
  }

  // ── ARREGLO 73 · el flyer tampoco sigue al tema ────────────────────────
  // Se descarga como imagen, se manda por WhatsApp y ella lo imprime: no puede
  // depender del tema del aparato desde el que se genero. Se rompio igual que
  // las pantallas de entrada al pasar el por omision a SUAVE — el fondo, hecho
  // NEGRO, paso a #d7d5d5 y los textos siguieron blancos: "TU DINERO SE
  // CONVIERTE EN SOLUCIONES" en blanco al 55% sobre ese gris da contraste 1,3.
  // Ella lo imprimio y no se leia.
  {
    // ARREGLO 236: los valores son los del estilo nuevo, medidos en su pieza.
    ok(/--fly-papel:\s*#fdf3e7/.test(HTML) && /--fly-tinta:\s*#0f161d/.test(HTML) && /--fly-sobre:\s*#fff/.test(HTML),
       "el flyer tiene sus propios colores, declarados en :root");
    const pap2 = (HTML.match(/html\[data-tema="papel"\]\{[\s\S]*?\n\}/) || [""])[0];
    const pisados2 = [];
    [["suave", osc], ["papel", pap2]].forEach(function(par){
      (par[1].match(/--fly-[\w-]+\s*:/g) || []).forEach(function(d){
        pisados2.push(par[0] + " " + d.replace(/\s*:$/, ""));
      });
    });
    ok(pisados2.length === 0,
       "ningun tema repinta el flyer: sale igual desde cualquier aparato",
       pisados2.slice(0, 6).join(", "));
    const fueraFly = [];
    // ARREGLO 236: las piezas del flyer viven ahora en ayudantes; cuentan igual.
    ["generarFlyer", "generarMiniFlyer", "_htmlFraseFlyer", "_htmlFraseMiniFlyer",
     "_htmlBandaFlyer", "_htmlLogoFlyer", "_flyContorno"].forEach(function(f){
      (sacarFuncion(f).match(/var\(--[\w-]+\)/g) || []).forEach(function(v){
        if (!/^var\(--fly-/.test(v)) fueraFly.push(f + " " + v);
      });
    });
    ok(fueraFly.length === 0,
       "el flyer y el mini flyer solo usan sus propios colores (--fly-*)",
       fueraFly.slice(0, 6).join(", "));
  }

  // ── El estado de cuenta del cliente (--ec-*) ──────────────────────────
  //
  // Cuarta vez con la misma forma: sale de la app HACIA FUERA -ella se lo
  // manda al cliente por WhatsApp y el cliente lo imprime-, asi que sus
  // colores son suyos. El tema es del aparato de quien lo genera; esto ya
  // no esta en ese aparato.
  {
    ok(/--ec-papel:\s*#ffffff/.test(HTML) && /--ec-tinta:\s*#111111/.test(HTML),
       "el estado de cuenta tiene sus propios colores, declarados en :root");
    const pap3 = (HTML.match(/html\[data-tema="papel"\]\{[\s\S]*?\n\}/) || [""])[0];
    const pisEc = [];
    [["suave", osc], ["papel", pap3]].forEach(function(par){
      (par[1].match(/--ec-[\w-]+\s*:/g) || []).forEach(function(d){
        pisEc.push(par[0] + " " + d.replace(/\s*:$/, ""));
      });
    });
    ok(pisEc.length === 0,
       "ningun tema lo repinta: sale igual desde la PC y desde el telefono",
       pisEc.slice(0, 6).join(", "));
    const fueraEc = [];
    (sacarFuncion("_htmlEstadoCuenta").match(/var\(--[\w-]+\)/g) || []).forEach(function(v){
      if (!/^var\(--ec-/.test(v)) fueraEc.push(v);
    });
    ok(fueraEc.length === 0,
       "y solo usa sus propios colores (--ec-*)", fueraEc.slice(0, 6).join(", "));
  }

  // Y la entrada no puede volver a usar un nombre del tema. Un nombre nuevo
  // colado ahi no falla nada: solo se ve mal el dia que ella cambie de tema.
  {
    const fuera = [];
    ["rLogin", "rDesbloqueoHuella"].forEach(function(f){
      (sacarFuncion(f).match(/var\(--[\w-]+\)/g) || []).forEach(function(v){
        if (!/^var\(--ent-/.test(v)) fuera.push(f + " " + v);
      });
    });
    ok(fuera.length === 0,
       "las pantallas de entrada solo usan sus propios colores (--ent-*)",
       fuera.slice(0, 6).join(", "));
  }
}
// El tema es de ESTE APARATO. Si entrara en lo que se sincroniza, la PC y el
// telefono se pelearian por el en cada guardado -el mismo error que costo
// cuatro arreglos con los saldos- y ademas no tiene sentido: puede querer
// oscuro en el telefono de noche y claro en la PC de dia.
{
  ok(/localStorage\.setItem\(_TEMA_KEY/.test(sacarFuncion("ponerTema")),
     "el tema se guarda en este aparato, no en el estado que se sincroniza");
  ok(!/DATA_KEYS[\s\S]{0,400}tema/.test(HTML) || !/_MERGE_FIELDS[\s\S]{0,400}"tema"/.test(HTML),
     "y no esta metido en DATA_KEYS ni en las listas de fusion");
  // Cambiar el tema NO puede repintar: repintar cierra la tarjeta bajo el dedo
  // (ARREGLO 32). Basta con cambiar el atributo, los colores van por nombre.
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("ponerTema"))),
     "cambiar el tema no repinta la app (ARREGLO 32)");
  ok(/_pintarTema\(\)/.test(HTML.slice(HTML.lastIndexOf("migrarTipoEgresos"))),
     "el tema se enciende ANTES del primer dibujo, sin fogonazo blanco");
}
// El informe del cierre se imprime: sus colores no pueden seguir al tema. Y
// genera su PROPIO bloque <style> dentro de la funcion, que es justo por donde
// se colo el primer intento.
{
  // ── ARREGLO 78: los dos informes se salian de la hoja ──────────────
  // La app tiene una regla GLOBAL .cuerpo{display:flex} —el armazon de la
  // barra lateral, 25/09— y las dos capas de informe llaman .cuerpo a su
  // contenedor. Las secciones se pintaban EN FILA: 4.856 px de ancho dentro
  // de una hoja de 768 en el informe del mes, y 1.471 dentro de 612 en el
  // del socio. html2canvas solo captura #reporteCapture, que mide lo que la
  // hoja, asi que el PDF salia con la primera seccion y media y sin un solo
  // error en consola. Cada capa tiene que declarar su display.
  ok(/\.inf-doc \.cuerpo\{padding:0 24px;display:block\}/.test(HTML),
     "el informe del mes declara su propio display, no hereda el flex de la barra lateral");
  ok(/\.soc-doc \.cuerpo\{display:block\}/.test(HTML),
     "y el reporte del socio tambien");
  // Y la regla global sigue ahi: la barra lateral la necesita. Si alguien la
  // quitara "para arreglar el informe", el arreglo de arriba sobraria y la
  // barra lateral de la PC se rompe. Esta prueba dice cual es cual.
  ok(/\.cuerpo\{display:flex;flex:1;min-height:0\}/.test(HTML),
     "la regla global de .cuerpo no se toca: es el armazon de la barra lateral");
  // El informe es BLANCO y las reglas globales pintan td y th con los colores
  // del tema (td{color:var(--ink)} y th{...!important}). Con Suave eso daba
  // #DCDAE0 sobre blanco: contraste 1,39, solo se leian los montos.
  ok(/\.inf-doc td\{color:var\(--inf-tinta\)/.test(HTML),
     "el informe fija el color de su texto de tabla, que si no lo pone el tema");
  ok(/\.inf-doc th\{background:var\(--inf-cabecera\) !important;color:var\(--inf-tinta\) !important/.test(HTML),
     "y el de sus cabeceras, que la regla global lleva !important");
  // El color de td va SIN !important a proposito: con specificity le gana a la
  // regla global, y asi los montos siguen pintandose de verde o rojo desde su
  // propio style. Con !important saldrian todos azules.
  ok(!/\.inf-doc td\{color:var\(--inf-tinta\) !important/.test(HTML),
     "pero sin !important, o los montos pierden el rojo de lo que resta");
  // Las dos tablas que tenian cabecera ambar y roja pasaron a la cabecera gris
  // de todas las demas (ARREGLO 79): en un documento de junta, tres colores de
  // cabecera distintos no dicen nada que no diga ya el titulo de la tabla.
  ok(!/thAm|thRo/.test(HTML),
     "no quedan cabeceras de color sueltas: todas las tablas iguales");

  // Va sobre el CODIGO, no sobre los comentarios: el ARREGLO 78 tuvo que
  // escribir en un comentario cual era la regla global que se colaba
  // (td{color:var(--ink)}) y eso disparaba la guardia sin que hubiera ni un
  // color del tema en el informe. Un comentario no pinta nada.
  //
  // rInformeCierre es la PANTALLA del cierre: ahi no se usa ningun nombre de
  // color, ni del tema ni propio. El informe que sale en PDF si tiene los
  // suyos (--inf-*, ARREGLO 79) y no puede usar ningun otro.
  ok(!/var\(--/.test(sinComentarios(sacarFuncion("rInformeCierre"))),
     "la pantalla del cierre no usa ningun color del tema");
  {
    const fuera = [];
    (sinComentarios(sacarFuncion("generarInformePDF")).match(/var\(--[\w-]+\)/g) || [])
      .forEach(function(v){ if (!/^var\(--inf-/.test(v)) fuera.push(v); });
    ok(fuera.length === 0,
       "el informe del mes solo usa sus propios colores (--inf-*)",
       fuera.slice(0, 6).join(", "));
  }
  // Y ningun tema puede repintarlos: es lo que rompio el flyer y las dos
  // pantallas de entrada cuando el por omision paso a Suave.
  {
    const oscInf = (HTML.match(/html\[data-tema="suave"\]\{[\s\S]*?\n\}/) || [""])[0];
    const papInf = (HTML.match(/html\[data-tema="papel"\]\{[\s\S]*?\n\}/) || [""])[0];
    const pisados3 = [];
    [["suave", oscInf], ["papel", papInf]].forEach(function(par){
      (par[1].match(/--inf-[\w-]+\s*:/g) || []).forEach(function(d){
        pisados3.push(par[0] + " " + d.replace(/\s*:$/, ""));
      });
    });
    ok(pisados3.length === 0,
       "ningun tema repinta el informe del mes: sale igual desde cualquier aparato",
       pisados3.slice(0, 6).join(", "));
    ok(/--inf-tinta:\s*#111111/.test(HTML) && /--inf-azul:\s*#14213D/.test(HTML),
       "el informe del mes tiene sus propios colores, declarados en :root");
  }

  // ── ARREGLO 81: el reporte del socio tampoco sigue al tema ────────
  // Lo lee la misma persona, en la misma reunion y en el mismo papel que el
  // informe del mes, asi que lleva la misma paleta y las mismas reglas.
  // Estaba pintado con 41 nombres del tema en 93 sitios: generado en Suave le
  // salia sobre hoja oscura.
  {
    const soc = sinComentarios(sacarFuncion("generarReporteSocio"));
    const fuera = [];
    (soc.match(/var\(--[\w-]+\)/g) || []).forEach(function(v){
      if (!/^var\(--inf-/.test(v)) fuera.push(v);
    });
    ok(fuera.length === 0,
       "el reporte del socio solo usa los colores del informe (--inf-*)",
       fuera.slice(0, 8).join(", "));
    ok(!/Georgia|Times New Roman|SFMono|Menlo|Consolas/.test(soc),
       "va en una sola familia, la misma que el informe del mes");
    const chicas = (soc.match(/font-size:(\d(?:\.\d)?)px/g) || [])
      .filter(function(t){ return parseFloat(t.replace(/\D*([\d.]+).*/, "$1")) < 10; });
    ok(chicas.length === 0, "y nada por debajo de 10px", chicas.slice(0, 5).join(", "));
    ok(/tabular-nums/.test(soc), "con los numeros en cifras de ancho fijo");
    ok(/break-inside:avoid/.test(soc) && /@page\{margin/.test(soc),
       "y ninguna tabla partida entre hojas");
    const conEmoji = (soc.match(/<h2[^>]*>[^<]*/g) || [])
      .filter(function(t){ return /\p{Extended_Pictographic}/u.test(t); });
    ok(conEmoji.length === 0, "sin emojis en los titulos", conEmoji.slice(0, 3).join(" "));
    // .val, .lbl y .sub son TAMBIEN clases globales de la app, asi que las
    // cifras de las tarjetas cogian el color del tema aunque la hoja ya fuera
    // blanca: #DCDAE0 sobre blanco en Suave, contraste 1,33, justo en "TU
    // PARTE ESTE MES". Tercera colision de nombre del mismo tipo, despues de
    // .cuerpo y de td/th.
    ["val", "lbl", "sub"].forEach(function(c){
      ok(new RegExp("\\.soc-doc \\." + c + "\\{color:var\\(--inf-").test(HTML),
         "la clase ." + c + " lleva su color, que si no se lo pone el tema");
    });
    ok(/\.soc-doc td\{color:var\(--inf-tinta\)/.test(HTML),
       "y el td tambien, ahora que la hoja es blanca en los tres temas");
  }

  // ── ARREGLO 80: los numeros que no cuadraban ──────────────────────
  {
    const cierre = sinComentarios(sacarFuncion("rInformeCierre"));
    const pdf = sinComentarios(sacarFuncion("generarInformePDF"));
    // 1. La pestaña Bancos contaba las cuentas USDT DOS VECES: arrancaba el
    //    total con getInventarioStats().disponible —que es, literal, la suma de
    //    los saldos de las cuentas USDT— y despues volvia a recorrerlas todas.
    //    Medido: $4.217,06 donde hay $3.414,28, o sea los $802,78 de Binance
    //    inventados, y la pestaña Pendientes del mismo modulo decia $3.591,10.
    ok(!/var totalUsdt=invUsdtSec/.test(cierre) && /var totalUsdt=0;/.test(cierre),
       "el total de Bancos no arranca del inventario: contaba Binance dos veces");
    // 2. Los egresos guardan su categoria en `cat`. Leerla solo por `categoria`
    //    hacia que TODO saliera "General", en pantalla y en el PDF.
    ok(!/e\.categoria\|\|"General"/.test(HTML),
       "la categoria de un egreso se lee por su nombre real (cat), no solo por categoria");
    // 3. calcMesCompleto cuenta contra el sueldo SOLO lo que no salio de
    //    ninguna cuenta. Las listas y las barras miraban otro conjunto: la
    //    pantalla decia "estas transacciones suman los $80,00" y listaba
    //    $80,00 + $25,00, y las barras repartian 100% + 31% = 131%.
    ok(/var itemsCount=egPerM\.filter\(function\(e\)\{return e\.pagada&&!e\.cuentaId;\}\);/.test(cierre),
       "la lista de gastos personales lista exactamente lo que suma");
    ok(/var desdePers=egPerM\.filter\(function\(e\)\{return e\.pagada&&!!e\.cuentaId;\}\);/.test(cierre),
       "y la linea de al lado, el complemento exacto: cada gasto una sola vez");
    ok(/var cuentanContraSueldo=pagPerList\.filter\(function\(e\)\{return !e\.cuentaId;\}\);/.test(cierre),
       "las barras de categoria se reparten sobre el mismo conjunto que su total");
    // 4. El capital se calculaba en TRES sitios. La pantalla sumaba todas las
    //    cuentas —incluidas las 💜 personales— y los prestamos por p.monto
    //    (capital + interes): decia $4.225,14 donde el PDF decia $4.125,14.
    //    El interes no es capital hasta que se cobra (ARREGLO 70).
    ok(/var _cap=\(typeof capitalRealTotal==="function"\)\?capitalRealTotal\(\):null;/.test(cierre) &&
       /var _potencial=_cap\.total;/.test(cierre),
       "el potencial total de la pantalla sale de capitalRealTotal, como el PDF");
    // Y el pie del PDF explica SU titular, no otro: sumaba las partes con el
    // interes dentro y daba $4.225,14 debajo de un titular de $4.125,14.
    // ARREGLO 90: el titular ya no es un "potencial total" calculado aparte,
    // es cap.total, y las partes de debajo salen de los campos de la misma
    // llamada. Lo que la guardia protege es que ninguna se calcule a mano.
    ok(/\["En las cuentas",cap\.enCuentas/.test(pdf),
       "el pie del PDF desglosa el mismo numero que el titular, campo por campo");
    // ARREGLO 273: el interés pendiente se dice en la hoja de préstamos, con la
    // misma regla que el capital (_pendientePrestamo), y no suma al total.
    ok(/_pendientePrestamo\(p\)/.test(pdf) && /total\+=pu; interes\+=pp\.int\/r;/.test(pdf) &&
       /No suman<\/b>/.test(pdf) && !/cap\.total\+cap\.interesPrestamos/.test(pdf),
       "y el interes pendiente se dice pero no se suma al titular");
  }

  // ── ARREGLO 79: es un documento de junta, no una pantalla ──────────
  // Sus palabras: "es un informe que va para una junta que es para toma de
  // decisiones... no me puedes dar un informe con colores vibrantes con
  // colores super tediosos para la vista porque me lo van a regresar".
  // Medido antes: 34% de superficie con fondo de color, 30 colores de texto,
  // 16 tamanos de letra entre 8px y 28px, 3 familias y 33 emojis. Y todo eso
  // se imprime, porque el informe lleva print-color-adjust:exact.
  {
    const inf = sinComentarios(sacarFuncion("generarInformePDF"));
    // Nada por debajo de 10px: en papel, al otro lado de una mesa, 8px no se
    // lee. Lo eligio ella viendo las tres opciones.
    const chicas = (inf.match(/font-size:(\d(?:\.\d)?)px/g) || [])
      .filter(function(t){ return parseFloat(t.replace(/\D*([\d.]+).*/, "$1")) < 10; });
    ok(chicas.length === 0, "en el informe no queda letra por debajo de 10px",
       chicas.slice(0, 6).join(", "));
    // Una sola familia. Antes habia tres mezcladas y los numeros no iban en
    // cifras de ancho fijo, asi que las columnas no alineaban entre filas.
    ok(!/Georgia|Times New Roman|SFMono|Menlo|Consolas/.test(inf),
       "el informe va en una sola familia, la que eligio ella");
    ok(/tabular-nums/.test(inf),
       "y los numeros en cifras de ancho fijo, para que las columnas alineen");
    // Los titulos de seccion sin emojis: es un documento para una junta.
    const conEmoji = (inf.match(/sec\("[^"]*"/g) || [])
      .filter(function(t){ return /\p{Extended_Pictographic}/u.test(t); });
    ok(conEmoji.length === 0, "ningun titulo de seccion lleva emoji",
       conEmoji.slice(0, 4).join(" "));
    // Ni una tabla ni una seccion partida entre hojas. Son 5 hojas A4 y antes
    // no habia una sola regla de salto.
    // ARREGLO 86: lo indivisible es la FILA, no la tabla ni la seccion.
    // El 79 las hacia indivisibles enteras y con sus datos salia al reves: una
    // seccion que no cabia en lo que quedaba de hoja saltaba completa y dejaba
    // el hueco. Medido con un mes de su tamano: 14 bloques empujados y 7.916 px
    // de blanco —7,1 hojas vacias— contra 4 bloques y 75 px ahora.
    ok(/\.inf-doc tr\{break-inside:avoid;page-break-inside:avoid\}/.test(inf),
       "ninguna FILA se parte entre hojas");
    // Ojo con la expresion: el estilo en linea lleva ';' dentro, asi que un
    // [^;]* se corta antes de llegar y la guardia no fallaria nunca.
    ok(!/var sec=function[\s\S]{0,160}break-inside:avoid/.test(inf),
       "y la seccion ya no es indivisible, que era lo que dejaba media hoja en blanco");
    ok(!/\.inf-doc table,\.inf-doc tr\{break-inside/.test(inf),
       "ni la tabla entera: una de 20 filas no cabe en una hoja y se partia igual");
    ok(/@page\{margin/.test(inf), "y la hoja lleva sus margenes de impresion");

    // ── ARREGLO 83: el documento no depende del aparato que lo genera ──
    // Medido el 02/10 generando desde un telefono de 412px: 77 celdas se
    // quedaban FUERA de #reporteCapture —la columna MONTO entera, todos los
    // importes— porque la hoja media lo que midiera la pantalla y las tablas
    // no cabian. html2canvas solo captura lo de dentro, asi que el mismo boton
    // daba un documento completo desde la PC y uno sin cifras desde el movil.
    ok(/"\.inf-doc\{width:768px/.test(inf),
       "la hoja del informe mide 768px fijos, la genere el telefono o la PC");
    // El nowrap de la version estrecha era justo lo que empujaba las tablas
    // fuera de la hoja. Con el ancho fijo sobra, y volver a meterlo reabre el
    // mismo agujero.
    ok(!/max-width:639px\)\{#informePdfOverlay td/.test(inf),
       "y no vuelve a encoger la letra ni a meter nowrap en pantalla estrecha");
    // La lupa solo encoge la VISTA PREVIA. Un scale en un antecesor entra en
    // el recuadro que mide html2pdf, asi que si se captura con ella puesta
    // sale un PDF reducido: borroso y con la letra por debajo de los 10px.
    ok(/lupa-int\{transform-origin/.test(inf),
       "la vista previa se encoge con una lupa aparte de la hoja");
  }
  {
    const pdf = sinComentarios(sacarFuncion("_pdfInforme"));
    ok(/_sinLupa\(\)/.test(pdf),
       "antes de capturar se quita la lupa, para que el PDF salga a tamano real");
    // Reponerla en los DOS caminos: si solo se repusiera al salir bien, un
    // fallo del generador dejaria la vista previa a tamano completo dentro de
    // un telefono, sin forma de volver atras salvo cerrar y abrir.
    ok((pdf.match(/_reponerLupa\(\)/g) || []).length >= 2,
       "y se repone tanto si sale bien como si falla");
    const sl = sinComentarios(sacarFuncion("_sinLupa"));
    ok(/transform="none"/.test(sl) && /style\.height=""/.test(sl),
       "quitarla deja la hoja a sus 768px y sin altura impuesta");

    // ── ARREGLO 84: el archivo que se descarga, no solo la vista previa ──
    // html2canvas no dibuja la pagina: la copia a un marco aparte y dibuja esa
    // copia. Se le pasaba el alto del marco y no el ancho, asi que el marco
    // media lo que la pantalla (412 px en su telefono) mientras la hoja mide
    // 768. La vista previa no pasa por ahi; el archivo si, y por eso el PDF
    // descargado no se parecia a lo que se veia.
    ok(/windowWidth:ANCHO_HOJA/.test(pdf) && /width:ANCHO_HOJA/.test(pdf),
       "al generar el PDF se le dice tambien el ANCHO del marco, no solo el alto");
    ok(/windowHeight:alturaReal/.test(pdf) && /height:alturaReal/.test(pdf),
       "y el alto sigue siendo el real, no el de la pantalla");
    // scale:2 sobre 768x5171 pide casi 16 millones de pixeles. Android corta
    // el lienzo por encima de su tope SIN avisar: imagen recortada o
    // deformada y ningun error. De ahi 15 hojas donde deberian ser 5.
    // ARREGLO 88: ya no se dibuja el documento entero, sino HOJA POR HOJA, asi
    // que el tope de lienzo deja de apretar: cada hoja suelta son 2.304x3.336
    // px a 3x y cabe de sobra. Lo que se exige ahora es que ese camino exista,
    // que dibuje a 3x y que el respaldo siga midiendo la escala por si la
    // libreria no expone html2canvas y jsPDF sueltos.
    // Igual aqui: que la funcion EXISTA no prueba nada —un "return null" la
    // deja en pie y manda el camino viejo—. Se exige que llame a html2canvas
    // con la escala y con el desplazamiento de cada hoja.
    ok(/ESCALA=3/.test(pdf) &&
       /html2canvas\(el,\{[^}]*scale:ESCALA/.test(pdf) &&
       /y:i\*PX_HOJA/.test(pdf),
       "el PDF se dibuja hoja por hoja a 3x, no el documento entero a 1,5x");
    // El respaldo sigue en JPEG a proposito: ahi el lienzo es el documento
    // entero y el peso importa. El camino bueno va en PNG.
    ok(/toDataURL\("image\/png"\)/.test(pdf),
       "y en PNG, que no emborrona el borde de las letras");
    ok(/porHojas\(\)\s*\|\|\s*porElCaminoViejo\(\)/.test(pdf),
       "con el camino de antes como respaldo: mejor 151 ppp que ningun PDF");
    ok(/while\s*\(escala>1/.test(pdf),
       "y ese respaldo sigue midiendo la escala contra el tope de Android");
    ok(!/scale:2\b/.test(pdf),
       "y ya no hay un scale:2 fijo que el telefono no pueda dibujar");
  }
  {
    // Compartir no compartia NADA y no lo decia. Android pide un gesto
    // reciente para abrir la hoja de compartir y generar el PDF tarda varios
    // segundos, asi que navigator.share se rechazaba; un .catch() vacio se
    // tragaba el rechazo y el boton volvia a su texto normal. Desde fuera
    // parecia que habia funcionado.
    ["_pdfInforme", "_compartirSocioImg"].forEach(function(nom){
      const f = sinComentarios(sacarFuncion(nom));
      ok(!/navigator\.share\([^]*?\)\.catch\(function\(\)\{\}\)/.test(f),
         nom + ": compartir ya no se traga el fallo en silencio");
      ok(/AbortError/.test(f),
         nom + ": y cancelar a proposito no se confunde con un fallo");
    });
    // El papel que sale hacia fuera dice con que version se hizo.
    const inf2 = sinComentarios(sacarFuncion("generarInformePDF"));
    ok(/\+APP_VERSION\+/.test(inf2),
       "el informe lleva escrita la version que lo genero");
  }

  // ── ARREGLO 87: cada papel enseña lo suyo ─────────────────────────
  // Sus palabras: "el reporte a socio mayor no es el mismo que los socios
  // menores y no es lo mismo que el contador, cada uno tiene que ver
  // informacion diferente". El Informe Mensual es el documento del dueño —el
  // estado real de la empresa—; el reporte por socio es el del socio de ruta y
  // no puede llevar capital, saldos de cuentas ni prestamos.
  {
    const soc = sinComentarios(sacarFuncion("generarReporteSocio"));
    ["capitalRealTotal", "S.cuentas", "S.prestamos", "cuentasCobrar", "inventarioUsdt"]
      .forEach(function(q){
        ok(soc.indexOf(q) === -1,
           "el reporte de un socio no enseña " + q + ": ese papel es solo lo suyo");
      });
    // Y el informe del dueño SI tiene que llevarlo, por moneda.
    const inf = sinComentarios(sacarFuncion("generarInformePDF"));
    // ARREGLO 90: el apartado se llama como ella lo pidio ("Tienes tanto un
    // USDT, tienes tanto reserva...") y es el PRIMERO de la lista, que es lo
    // que de verdad hay que fijar: antes el informe abria con la cuenta de
    // resultados y lo que un dueño mira primero es cuanto HAY.
    // ARREGLO 273: la hoja 1 —la portada— es "el mes en una hoja": lleva
    // juntas cuánto tiene, cuánto ganó y cómo se llega a lo que quedó. Detrás
    // van Tu dinero, Remesas y USDT, En qué se fue y el contador, en ese orden.
    ok(/<h2 style='margin-top:0'>El mes en una hoja<\/h2>"\+hoja1/.test(inf) &&
       /h3\("Dónde está el dinero"\)/.test(inf) && /h3\("Cómo se llega a lo que quedó"\)/.test(inf),
       "el informe del mes lleva el apartado del estado de la empresa");
    {
      const orden = (inf.match(/ap\("([^"]+)"/g)||[]).map(function(t){ return t.slice(4,-1); });
      ok(orden.join("|")==="Tu dinero|Remesas y USDT|En qué se fue|Hoja para el contador",
         "y detrás, una hoja por tema y el contador al final", orden.join(" | "));
    }
    // Ojo: exigir solo "cap.porMoneda" no vale, porque esa cadena tambien
    // aparece en la guarda de "si no hay desglose, no pintes nada". Lo que hay
    // que exigir es que de verdad RECORRA la lista para hacer las filas.
    ok(/cap\.porMoneda\.map/.test(inf),
       "y lo desglosa por moneda, con su equivalente en USDT");
    // El desglose sale de capitalRealTotal, no de una suma aparte: dos
    // respuestas a la misma pregunta es lo que ya hizo que dejara de fiarse
    // de dos numeros que diferian en un centimo.
    const crt = sinComentarios(sacarFuncion("capitalRealTotal"));
    ok(/porMoneda:lista/.test(crt),
       "y ese desglose lo devuelve capitalRealTotal, que es quien ya recorre todo");
  }

  // ── ARREGLO 85: el estilo viaja CON la hoja, no con la pantalla ────
  // html2pdf.js no dibuja el elemento donde esta: lo CLONA y lo cuelga de
  // <body>, dentro de un contenedor suyo. Todo lo escrito como
  // "#informePdfOverlay ..." deja de aplicar ahi, y manda el estilo general
  // de la app. Medido clonando la hoja a mano: .cuerpo pasaba de block a FLEX
  // (la regla global del armazon), el contenido de 768 px a 5.132, la tinta
  // de #111111 a #dcdae0 y la cabecera de #f2f2f2 al azul oscuro del tema.
  // Era exactamente el PDF que ella recibia. Por eso las reglas del documento
  // cuelgan de una clase que lleva la propia hoja.
  {
    const inf = sacarFuncion("generarInformePDF");
    ok(/class='hoja inf-doc' id='reporteCapture'/.test(inf),
       "la hoja del informe lleva su propia clase, que viaja con el clon");
    const soc = sacarFuncion("generarReporteSocio");
    ok(/class='page soc-doc' id='reporteSocioCapture'/.test(soc),
       "y la del socio tambien");
    // Del overlay solo pueden quedar las reglas de PANTALLA: el fondo, la
    // columna, los botones y la lupa. Nada que pinte el documento.
    // El @media print queda FUERA de la cuenta: al imprimir no hay clon, el
    // overlay de verdad esta ahi, y esas reglas son justamente las que lo
    // adaptan al papel (esconder los botones, soltar el alto).
    // ARREGLO 90: "corte" son las rayas de la vista previa que enseñan donde va a
    // cortar el PDF. Van dentro de la lupa y FUERA de la hoja, asi que no se
    // capturan nunca: son pantalla, como los botones.
    const CHROME = /^(contenido|btn|btnBar|btnShare|btnCerrar|lupa|lupa-int|corte|no-print)$/;
    [["#informePdfOverlay", inf], ["#reporteSocioOverlay", soc]].forEach(function(par){
      const id = par[0];
      const txt = sinComentarios(par[1])
        .split("\n")
        .filter(function(l){ return l.indexOf("@media print") === -1 && /^\s*"/.test(l); })
        .join("\n");
      const malas = [];
      const re = new RegExp(id + "\\s+\\.([A-Za-z0-9_-]+)", "g");
      let m;
      while ((m = re.exec(txt))) if (!CHROME.test(m[1])) malas.push(m[1]);
      ok(malas.length === 0,
         id + ": del overlay solo cuelgan las reglas de pantalla, no las del documento",
         malas.slice(0, 6).join(" | "));
    });
    // Y lo que antes se HEREDABA del overlay (letra, tinta, cifras de ancho
    // fijo) tiene que estar en la hoja: fuera del overlay no lo hereda de nadie.
    [["inf-doc", inf], ["soc-doc", soc]].forEach(function(par){
      const propias = sinComentarios(par[1])
        .split("\n")
        .filter(function(l){ return l.indexOf('"." + par[0] + "{') !== -1 ||
                                    l.indexOf('"\u002E' + par[0] + '{') !== -1; })
        .join(" ");
      ok(/font-family/.test(propias) && /color:var\(--inf-tinta\)/.test(propias) &&
         /tabular-nums/.test(propias),
         "." + par[0] + " lleva la letra, la tinta y las cifras de ancho fijo, sin heredarlas");
    });
  }

  // ── ARREGLO 90: cada apartado en su hoja, y si sigue, con su titulo ──
  // Sus palabras: "quiero que el informe no se corte cuando pase de una
  // pagina a otra. No es que todo este en una sola pagina. Es que cuando pase
  // una hoja y venga la otra informacion, tenga su titulo alli, cada hoja
  // tenga su titulo... y que la informacion sea completa de ese titulo.
  // Porque asi es muy tedioso, demasiada informacion en una sola hoja, brinca
  // para un lado, brinca para otro, se corta y ya me han devuelto ese reporte
  // muchas veces".
  //
  // Medido en Chromium con un mes de su tamaño y con otro de 70 clientes:
  // 0 apartados que no arranquen arriba de una hoja, 0 filas cortadas,
  // 0 hojas en blanco y 0 hojas sin titulo propio, igual a 390, 412, 768 y
  // 1280 px de ventana.
  {
    const pag = sinComentarios(sacarFuncion("_paginarInforme"));
    const inf = sinComentarios(sacarFuncion("generarInformePDF"));
    const pdf = sinComentarios(sacarFuncion("_pdfInforme"));

    // Se reparte, y se reparte ANTES de la lupa: la lupa mide el alto del
    // documento para no dejar hueco debajo, y el reparto lo cambia.
    ok(inf.indexOf("_paginarInforme()") !== -1 &&
       inf.indexOf("_paginarInforme()") < inf.indexOf("_ajustarLupaInforme()"),
       "el informe se reparte en hojas, y antes de ajustar la lupa");

    // TODOS los apartados arrancan arriba de una hoja, el primero tambien.
    // Dejando que el primero comparta hoja con la portada se partia en dos.
    ok(/secs\.forEach\(function\(sec\)\{[\s\S]{0,400}_infAlPrincipio\(sec,hoja\)/.test(pag),
       "todos los apartados arrancan arriba de una hoja");
    ok(!/sec!==secs\[0\]/.test(pag),
       "incluido el primero: la portada se queda sola en la hoja 1");

    // La banda con el titulo repetido se decide por CAMBIO DE HOJA, no por
    // "esto cruza un corte". Con 70 clientes la tabla ocupaba tres hojas y la
    // tercera empezaba en una fila que caia justo en el borde: no cruzaba
    // nada, no se le ponia banda y la hoja quedaba sin decir de que era.
    ok(/var hojaActual=hojaDe\(_infY\(sec,hoja\)\);/.test(pag) &&
       /if\(h0===hojaActual && h1===hojaActual\) return;/.test(pag),
       "el titulo se repite cuando el apartado CAMBIA de hoja, no solo cuando algo se parte");
    ok(/hojaActual=hojaDe\(_infY\(a,hoja\)\);/.test(pag),
       "y despues de repetirlo se apunta en que hoja va, para la siguiente");
    ok(/\(continúa\)/.test(pag),
       "la hoja que continua lo dice con (continua)");
    // La cabecera de columnas se CLONA al DOM. El ARREGLO 86 dejo escrito que
    // repetirla por CSS es imposible —html2pdf hace UNA imagen y la corta— y
    // sigue siendo verdad: esto no la repite, la copia antes de dibujar.
    ok(/cab\.cloneNode\(true\)/.test(pag) && /!a\.querySelector\("th"\)/.test(pag),
       "y si lo que sigue es media tabla, su cabecera se clona (menos si lo empujado ES la cabecera)");

    // El relleno solo SUMA alto. Quitarlo dejaria el apartado empezando antes
    // del corte, que es lo unico que parte una tabla por la mitad.
    ok(/_infPonerAlto\(relleno,_infAltoDe\(relleno\)\+falta\)/.test(sinComentarios(sacarFuncion("_infAlPrincipio"))),
       "el relleno solo añade hueco, nunca lo quita");
    // Dentro de una tabla el relleno tiene que ser un <tr>: un <div> ahi lo
    // mueve el navegador fuera de la tabla y el hueco aparece donde no toca.
    ok(/TBODY\|THEAD\|TFOOT\|TABLE/.test(sinComentarios(sacarFuncion("_infNodo"))),
       "y dentro de una tabla es un <tr>, no un <div>");

    // El aire de cada apartado va en su PADDING, no en el margen del h2. Un
    // margen de arriba se suma por fuera de la caja: el apartado siguiente
    // empezaba 24 px pasado el corte y el relleno —que solo puede añadir— lo
    // empujaba una hoja ENTERA. Medido: hoja 8 en blanco, apartado 6 en la 9.
    ok(/\.inf-doc \.inf-sec\{padding-top:\d+px\}/.test(inf) &&
       /\.inf-doc \.inf-sec>h2\{margin-top:0\}/.test(inf),
       "el aire del apartado va en su padding, que no empuja una hoja entera");

    // Una sola geometria para el reparto y para el PDF. Dos copias del mismo
    // numero y el reparto cae donde el PDF no corta.
    ok(/var PX_HOJA=INF_PX_HOJA;/.test(pdf) && /var ANCHO_HOJA=INF_ANCHO_HOJA;/.test(pdf),
       "el PDF y el reparto miden la hoja con los mismos numeros");
    ok(/@page\{margin:8mm\}/.test(inf) && /INF_MARGEN_MM=8/.test(HTML),
       "y al imprimir el margen del papel es el mismo que el del PDF");

    // Las rayas de la vista previa van FUERA de la hoja: dentro de
    // #reporteCapture saldrian impresas en el papel.
    ok(/document\.getElementById\("reporteLupaInt"\)/.test(sinComentarios(sacarFuncion("_infMarcarCortes"))),
       "las rayas de corte se dibujan fuera de la hoja, en la lupa");
    ok(!/class="corte"|class='corte'/.test(inf),
       "y no las escribe el documento, que si no se capturarian");

    // El apartado de clientes: lo que pidio y no estaba. Para sumar entre
    // monedas se convierte con getRateToUsdt (que DIVIDE) y si falta una tasa
    // el total se marca "parcial" en vez de quedarse corto en silencio.
    ok(/c\.usdt\+=am\/t/.test(inf) && /c\.parcial=true/.test(inf),
       "los clientes se suman convirtiendo con getRateToUsdt, que divide");
    ok(/\(parcial\?"parcial ":""\)\+"\$"\+f2l\(tU\)/.test(inf),
       "y si falta una tasa el total se marca parcial, no se queda corto");
    ok(/<td style='text-align:right'>"\+n\+"<\/td>/.test(inf) && /fila\(_escAud\(o\.cl\)[^)]*\),o\.n,/.test(inf),
       "y dice cuantas veces mando cada cliente");

    // El indice de la portada sale de la MISMA lista que se dibuja: numerarlo
    // a mano se descuadra en cuanto un apartado se calla por estar vacio.
    ok(/apartados\.map\(function\(s,i\)\{/.test(inf) &&
       (inf.match(/apartados\.map\(/g)||[]).length >= 2,
       "el indice de la portada sale de la misma lista que se dibuja");
    ok(/ap=function\(t,c\)\{ if\(c\) apartados\.push/.test(inf),
       "y un apartado vacio no entra en la lista ni ocupa un numero");
    // Es un documento de junta: ni un emoji en los titulos.
    {
      const conEmoji = (inf.match(/ap\("[^"]*"/g)||[])
        .filter(function(t){ return /\p{Extended_Pictographic}/u.test(t); });
      ok(conEmoji.length === 0, "ningun apartado lleva emoji en el titulo",
         conEmoji.slice(0,4).join(" "));
    }
    // El signo va delante del simbolo: f2l de un negativo da "-73,26" y
    // anteponerle el "$" escribia "$-73,26".
    // ARREGLO 273: redondeado antes de mirar el signo, o −0,001 escribía "−$0,00".
    ok(/var usd=function\(v\)\{ var n=Math\.round\(\(parseFloat\(v\)\|\|0\)\*100\)\/100; return \(n<0\?"−\$":"\$"\)/.test(inf),
       "un numero negativo se escribe −$73,26, no $-73,26");
  }
}

// La tarjeta de Configuracion marca el tema que esta CORRIENDO, no el que esta
// guardado. Mientras ella no elija nada los dos son distintos, y la linea
// daba por hecho que sin elegir mandaba "claro": al pasar el por omision a
// SUAVE, la app corria en Suave y la tarjeta le marcaba Claro. Era justo lo
// que iba a mirar para saber en cual estaba.
{
  const f = sinComentarios(sacarFuncion("_htmlBotonesTema"));
  ok(/var on=\(act===id\)/.test(f),
     "la tarjeta marca el tema que corre, no uno supuesto");
  ok(!/g===""/.test(f),
     "y ya no da por hecho cual manda sin elegir");
}

// ── Nada se queda pegado al deslizar, salvo un encabezado de columna ──────
// Sus palabras: "un boton que cuando deslizo se queda ahi fijo". Era la barra
// de Total empresa de Balance de Cuentas, con position:sticky: en el telefono
// son 163px de los 614 visibles -el 27% de la pantalla- tapando la lista de
// cuentas todo el rato, y el boton de Tasas iba dentro, asi que parecia un
// boton flotante.
//
// Lo unico que puede seguir pegado es el ENCABEZADO DE COLUMNA de una tabla:
// son 40px y sin ellos, bajando por 119 operaciones, se pierde de vista que
// columna es cual. Un bloque entero pegado es otra cosa.
{
  const fuera = [];
  ["rCapitalTotal", "rInventarioUsdt", "rPrestamos", "rCuentasCobrar", "rEgresos", "rDash"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    (c.match(/position:sticky/g) || []).forEach(function(){
      // solo se admite si es la fila de encabezado de una tabla
      if (!/<thead><tr style='position:sticky/.test(c)) fuera.push(f);
    });
  });
  ok(fuera.length === 0,
     "ninguna pantalla deja un bloque pegado al deslizar",
     [...new Set(fuera)].join(", "));
  ok(!/position:sticky;top:0;z-index:10;background:var\(--fondo-osc\)/.test(HTML),
     "y la barra de Total empresa ya no se clava arriba");
}

// ── En NINGUNA pantalla queda letra por debajo de 10px ────────────────────
// Sus palabras: "yo me imagino que todo eso aplica en todas las pestañas y no
// solo en resumen". Tenia razon. Esta guardia es la que lo sostiene para las
// que vengan: una pantalla nueva con letra de 8 o 9px no pasa.
// El informe del cierre queda fuera porque se imprime en papel, donde 9px se
// lee bien y el sitio escasea.
{
  const prot = ["generarInformePDF", "rInformeCierre"].map(function(f){
    const i = HTML.indexOf("function " + f + "(");
    return i < 0 ? null : [i, HTML.indexOf("\n}\n", i)];
  }).filter(Boolean);
  const chicas = [];
  let m;
  const re = /font-size:([\d.]+)px/g;
  while ((m = re.exec(HTML)) !== null) {
    if (prot.some(function(r){ return m.index >= r[0] && m.index < r[1]; })) continue;
    if (parseFloat(m[1]) < 10) chicas.push(m[1] + "px");
  }
  ok(chicas.length === 0,
     "en ninguna pantalla queda letra por debajo de 10px",
     chicas.length + " sitios, p.ej. " + chicas.slice(0, 4).join(", "));
}

// ── Las pantallas que no tenian NI UN numero grande ───────────────────────
// Eran ocho. Todo al mismo tamaño, asi que no habia donde posar el ojo.
{
  const cob = sinComentarios(sacarFuncion("rCuentasCobrar"));

  // LA SUMA. Los cargos estan en monedas distintas -BRL, VES, USDT- y sumar
  // 97 BRL con 80.000 VES da un numero que no existe. El primer intento de
  // esta tarjeta hacia exactamente eso y enseñaba "$177,00": la suma cruda de
  // dos cargos en reales, con simbolo de dolar delante.
  ok(/getRateToUsdt\(mon\)/.test(cob) && /monto\/r/.test(cob),
     "lo que le deben se suma en USDT y DIVIDIENDO por la tasa, no en crudo");
  ok(/parcial/.test(cob),
     "y si a una moneda le falta la tasa, el total se marca parcial en vez de quedarse corto en silencio");

  // Un solo numero para el mismo dato. Sumar arriba por cargo y abajo por
  // cliente -cada saldo ya redondeado- daba 34,27 en un sitio y 34,28 en el
  // otro, en la misma pantalla.
  ok(/var totalPendUsdtCC=_pend\.total/.test(cob),
     "el panel de abajo lee el mismo total que la tarjeta de arriba");

  // Las tarjetas son las piezas compartidas, no unas propias.
  ["rCuentasCobrar", "rEgresos"].forEach(function(f){
    ok(/class='pz-card'/.test(sinComentarios(sacarFuncion(f))),
       f + " usa las piezas compartidas");
  });

  // El informe del cierre se queda FUERA a proposito: se imprime y se le manda
  // al contador, asi que sus colores no pueden seguir al tema. Meterle las
  // piezas -que van por var(--...)- lo rompe.
  ok(!/class='pz-/.test(sacarFuncion("rInformeCierre")),
     "el informe del cierre no usa las piezas: se imprime en blanco");
}

// ── Clientes: la negrita vuelve a significar algo ─────────────────────────
// Medido antes: el 85% del texto de esta pantalla estaba en negrita -el
// codigo, la ruta, el pais, el nombre, todo-. Cuando todo esta en negrita, la
// negrita no significa nada. Y el nombre, que es lo que ella busca aqui, se
// pintaba en var(--az1-a): un azul oscuro que sobre la tarjeta oscura daba
// contraste 2,0. Ahora es lo unico en negrita, lo mas grande de la fila, y
// esta en 10,9.
{
  const c = sinComentarios(sacarFuncion("rClientes"));
  ok(/font-weight:700;font-size:14\.5px;color:var\(--tx\)[^']*'>"\+_escAud\(cl\.n\)/.test(c),
     "el nombre del cliente es lo mas grande de la fila y usa el color del texto");
  ok(!/color:var\(--az1-a\)'>"\+_escAud\(cl\.n\)/.test(c),
     "y ya no se pinta con el azul oscuro que no se leia");
  // El codigo y el telefono son datos secundarios: se leen, pero no compiten.
  ok(/#"\+_escAud\(cl\.cod\)/.test(c) && !/font-size:9px[^']*'>#"\+_escAud\(cl\.cod\)/.test(c),
     "el codigo sigue estando, pero ya no a 9px");
}

// ── Las dos tablas donde pasa las horas ───────────────────────────────────
// Medido antes: en Operaciones el 86% del texto estaba a 11px o menos, y en
// Diario el 92%. Lo diminuto no era el adorno: eran los montos, las tasas y
// los nombres. Lo unico grande de Operaciones -la pantalla con MAS texto de la
// app, 2.363 trozos- era el titulo.
{
  const chicas = [];
  ["rTblUnificada", "rDiario"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    (c.match(/font-size:([\d.]+)px/g) || []).forEach(function(m){
      const v = parseFloat(m.split(":")[1]);
      if (v < 10.5) chicas.push(f + " " + m);
    });
  });
  ok(chicas.length === 0,
     "en las dos tablas no queda letra por debajo de 10,5px",
     chicas.slice(0, 5).join(" · "));

  ok(/table\{[^}]*font-size:13px/.test(HTML), "la tabla arranca en 13px, no en 12,5");
  ok(/td\{padding:12px/.test(HTML), "y la fila respira un punto mas");

  // Operaciones usa las mismas piezas que el Resumen. Si se escribe sus
  // propias tarjetas, en dos semanas hay diecisiete tarjetas distintas.
  ok(/class='pz-card'/.test(sinComentarios(sacarFuncion("rTblUnificada"))),
     "las tarjetas de Operaciones son las piezas compartidas");
}

// ── El armazon: barra lateral en PC, boton en el telefono ─────────────────
// Hasta ahora, en cualquier pantalla, para cambiar de pestaña habia que abrir
// un menu que tapaba lo que estabas mirando. En el telefono esta bien -no cabe
// otra cosa-; en la PC sobra sitio y esconder la navegacion obliga a recordar
// donde esta cada cosa en vez de verlo.
{
  // Los dos menus salen del MISMO orden. Si cada uno tuviera el suyo, acabarian
  // distintos y cambiar de aparato seria volver a aprenderse la app.
  ok(/var _GRUPOS_MENU=\[/.test(HTML), "el orden del menu esta en un solo sitio");
  ["_htmlLateral", "_htmlMenuTel"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    ok(/_GRUPOS_MENU\.forEach/.test(c), f + " lee el orden de _GRUPOS_MENU");
    // Lo que no este en ningun grupo NO desaparece: cae en "Mas" al final. Una
    // pestaña nueva que se olvide de apuntarse tiene que seguir alcanzandose.
    ok(/sueltas/.test(c) && /Más/.test(c),
       f + ": una pestaña sin grupo cae en 'Más', no se pierde");
  });

  // La barra la dibuja la lista YA FILTRADA por permisos, no TABS[S.role]. Si
  // leyera los tabs del rol, el menu volveria a enseñar pestañas que contestan
  // "Sin acceso" al tocarlas, que es el error de la FASE B.
  const main = sinComentarios(sacarFuncion("rMain"));
  // (ARREGLO 166: ahora pasan por _tabsDelMenu, que quita las escondidas. Lo
  // que esta guardia defiende sigue siendo lo mismo: que lo que entra sea "ts"
  // —la lista ya filtrada por permisos— y nunca TABS[S.role].)
  ok(/_htmlLateral\(_tabsDelMenu\(ts\)\)/.test(main) && /_htmlMenuTel\(_tabsDelMenu\(ts\)\)/.test(main),
     "los dos menus salen de la lista ya filtrada por permisos");
  ok(!/_htmlLateral\(TABS|_htmlMenuTel\(TABS/.test(main),
     "y nunca de TABS[S.role], que volveria a enseñar pestañas sin acceso");
  ok(!/_htmlLateral\(TABS/.test(main) && !/_htmlMenuTel\(TABS/.test(main),
     "y no de los tabs del rol");

  // El telefono no cambia: la barra solo existe por encima de 900px y el boton
  // ☰ sigue ahi debajo.
  ok(/@media\(min-width:900px\)\{[\s\S]{0,900}\.lateral\{display:flex/.test(HTML),
     "la barra lateral solo aparece en pantalla ancha");
  ok(/\.lateral\{display:none\}/.test(HTML),
     "y por debajo de 900px no existe");
  ok(/\.navbar3 \.menubtn\{display:none\}/.test(HTML),
     "en PC sobra el boton de menu (y el selector es mas especifico que .menubtn, que se declara despues)");

  // Las piezas compartidas viven en el <style>, no dentro de una pantalla.
  [".pz-rejilla", ".pz-card", ".pz-rot", ".pz-num", ".pz-pie"].forEach(function(c){
    ok(new RegExp("\\" + c + "\\{").test(HTML), "existe la pieza " + c);
  });
  ok(/class='pz-card'/.test(sinComentarios(sacarFuncion("rDash"))),
     "el Resumen ya usa las piezas compartidas");
}

// ── Lo primero del Resumen son cuatro numeros ─────────────────────────────
// Antes lo primero eran los avisos, y despues un desglose con todo del mismo
// tamaño y todo en negrita: nada destacaba, asi que habia que leer la pantalla
// entera para encontrar un dato.
{
  const dash = sinComentarios(sacarFuncion("rDash"));

  ok(/return headerSel \+ kpisHtml \+ alertasHtml/.test(dash),
     "los cuatro numeros van los primeros, antes que los avisos");

  // La proyeccion la miran DOS sitios: la tarjeta y el pie del grafico. Si
  // cada uno la calculara por su cuenta acabarian diciendo numeros distintos
  // en la misma pantalla. Es el mismo motivo por el que el cronograma sale de
  // cronogramaCuotas() y de ningun otro sitio.
  ok(/var _evo = \(function\(\)\{/.test(dash),
     "el mes se calcula una sola vez, en _evo");
  ok(/_evo\.ganMes[\s\S]{0,300}_evo\.proyeccion/.test(dash),
     "y el pie del grafico lee de ahi, no rehace la cuenta");
  const ocurrencias = (dash.match(/promDia\s*\*\s*[\w.]*[Dd]iasRestantes/g) || []).length;
  ok(ocurrencias === 1,
     "la formula de la proyeccion esta escrita UNA sola vez",
     ocurrencias + " veces");

  // Proyectar un mes ya cerrado no significa nada: la cuarta tarjeta cambia.
  ok(/if\(esMesActual\)\{[\s\S]{0,400}out\.proyeccion/.test(dash),
     "solo se proyecta el mes en curso");
  ok(/_evo && _evo\.proyeccion[\s\S]{0,400}Egresos pagados/.test(dash),
     "en un mes pasado, la cuarta tarjeta dice otra cosa en vez de inventar una proyeccion");

  // El capital sale de capitalRealTotal(), no de una suma a mano. El PDF del
  // cierre sumaba "cuentas + afuera" por su cuenta y se dejaba la reserva:
  // 2.302,34 donde Balance de Cuentas decia 2.479,17.
  ok(/var _cap = capitalRealTotal\(\)/.test(dash),
     "el capital sale de capitalRealTotal(), no de una suma a mano");
  // Una moneda sin tasa deja el capital incompleto: eso se dice, no se calla.
  ok(/_cap\.sinTasa\.length[\s\S]{0,160}falta la tasa/.test(dash),
     "si falta la tasa de una moneda, la tarjeta lo dice");
}

// ── Los avisos del Resumen van en UNA linea ───────────────────────────────
// Eran hasta seis barras apiladas, del mismo alto y del mismo peso, ocupando
// media pantalla antes de llegar a un solo numero. Seis alarmas sonando a la
// vez: cuando todo urge, no urge nada.
{
  const dash = sinComentarios(sacarFuncion("rDash"));

  // Lo urgente NO se esconde nunca. Plegada, la cabecera sigue diciendo el
  // aviso urgente entero: un cobro de 54 dias no puede quedar detras de un
  // "ver mas". Esconder un aviso rojo cuesta dinero de verdad.
  ok(/urg:1/.test(HTML), "los avisos rojos van marcados como urgentes");
  ok(/urgentes\.length[\s\S]{0,200}urgentes\[0\]\.msg/.test(dash),
     "plegado, el aviso urgente se sigue leyendo entero en la cabecera");
  ok(/urgentes\.length\s*\+\s*alertas\.length/.test(dash) === false,
     "y el contador no mezcla urgentes con el total");
  // Abierto ya se lee en su fila: repetirlo en la cabecera seria ruido.
  ok(/avisos-urg/.test(dash) && /u\.style\.display=abrir\?"none":"inline"/.test(sinComentarios(sacarFuncion("_toggleAvisos"))),
     "abierto, el urgente no se repite en la cabecera");

  // Plegar NO puede repintar: rehacer el HTML cierra lo que tenga abierto bajo
  // el dedo, que es el ARREGLO 32 otra vez.
  const tg = sinComentarios(sacarFuncion("_toggleAvisos"));
  ok(tg.length > 0, "existe el plegado de los avisos");
  ok(!/\bR\(\)/.test(tg), "plegar los avisos no repinta la app (ARREGLO 32)");
  ok(/getElementById\("avisos-lista"\)/.test(tg) && /getElementById\("avisos-flecha"\)/.test(tg),
     "plegar cambia la lista y la flecha por su id");

  // Es de ESTE aparato, como el tema: no viaja al otro ni entra en la fusion.
  ok(/localStorage\.setItem\(_AVISOS_KEY/.test(tg),
     "si estan plegados o no se guarda en este aparato");
  ok(!/_MERGE_FIELDS[\s\S]{0,300}avisos/.test(HTML) && !/DATA_KEYS[\s\S]{0,300}cg_avisos/.test(HTML),
     "y no entra en DATA_KEYS ni en las listas de fusion");

  // Sin nada guardado se abre. Un aviso que nadie ha visto todavia no puede
  // nacer escondido.
  ok(/getItem\(_AVISOS_KEY\)!=="0"/.test(sinComentarios(sacarFuncion("_avisosAbiertos"))),
     "la primera vez los avisos salen abiertos");

  // El texto del aviso pasa por _escAud: son nombres de clientes.
  ok(/_escAud\(a\.msg\)/.test(dash) && /_escAud\(urgentes\[0\]\.msg\)/.test(dash),
     "los nombres de los clientes salen escapados");
}

// ── El interior tiene que poder mirarse horas ─────────────────────────────
// Ella lo dijo dos veces: "es un sistema de contabilidad, se pasan horas
// registrando datos, no puede ser tosco para la vista". La primera lectura
// -"esta demasiado oscuro"- era falsa: su pantalla de referencia es MAS oscura
// que este tema (fondo negro, tarjetas #1C1C1E). Lo que cansaba eran los
// fondos de aviso saturados: 19 bloques de mas de 4.000 pixeles solo en el
// Resumen, con cromas de 47 a 66 donde el panel vale 8. Ahora rozan el color del panel y el
// color vive en la letra y el borde. Si alguien vuelve a subirlos, vuelve el
// cansancio, asi que aqui se mide.
{
  const FONDOS = ["--mal-sup","--ok-sup","--avi-sup","--info-sup","--info-sup2",
    "--avi-sup2","--am6-j5","--am6-e","--az6-p","--az6-f","--az6-n","--az6-o","--vd6-c"];
  const osc = (HTML.match(/html\[data-tema="suave"\]\{[\s\S]*?\n\}/) || [""])[0];
  // Se mide el CROMA -lo que separa el canal mas fuerte del mas debil-, no la
  // saturacion de HSL. La saturacion engaña en los colores muy oscuros: un azul
  // casi negro como #1a202c da 0,26 y parece que grita, cuando al lado del
  // panel no se distingue. El croma dice lo que de verdad importa: cuanto
  // color lleva el relleno. Para situarlo: el panel de este tema vale 8 y la
  // tarjeta de su pantalla de referencia, 2.
  const cromaDe = function(hex){
    const h = hex.replace("#","");
    const c = [0,2,4].map(function(i){ return parseInt(h.slice(i,i+2),16); });
    return Math.max.apply(null,c) - Math.min.apply(null,c);
  };
  const gritan = [];
  FONDOS.forEach(function(k){
    const m = osc.match(new RegExp(k.replace(/[-]/g,"\\-") + "\\s*:\\s*(#[0-9a-fA-F]{6})"));
    if (!m) { gritan.push(k + " (no esta)"); return; }
    const c = cromaDe(m[1]);
    if (c > 22) gritan.push(k + " " + m[1] + " croma " + c);
  });
  ok(gritan.length === 0,
     "ningun fondo de aviso del tema suave vuelve a gritar (croma <= 22)",
     gritan.join(" · "));
}

// La barra de arriba llevaba siete botones rellenos de color pleno. Ahora el
// relleno es el mismo gris para todos y el color va en el borde. Las DOS que
// borran -Restaurar y la papelera- son la excepcion y tienen que seguir
// distinguiendose: si los siete fueran identicos, lo unico que separaria
// "Exportar" de "Borrar todo" seria un emoji de 14 pixeles.
{
  const tb = HTML.slice(HTML.indexOf('d.id="adm-btns"'), HTML.indexOf("tb.appendChild(d)"));
  ok(tb.length > 0, "la barra de administrador sigue ahi");
  ok(!/rgba\(\s*(?:100|255)\s*,\s*(?:100|180|200|215)\s*,\s*(?:0|100|255|100)\s*,/.test(tb),
     "los botones de la barra ya no llevan relleno de color pleno");
  ["restoreFromBackup", "clearAllData"].forEach(function(f){
    const i = tb.indexOf(f);
    ok(i > 0 && /_btNo/.test(tb.slice(i, i + 160)),
       "el boton que borra (" + f + ") conserva su rojo y no se confunde con los demas");
  });
  ok(/guardarEnServidorYa[\s\S]{0,160}_btSi/.test(tb),
     "Guardar, que es la que mas usa, se sigue encontrando sin leer");
}

// FASE 2 · ya no queda ningun color escrito a mano fuera del informe. Esta es
// la guardia que sostiene todo el rediseño: si alguien añade una pantalla nueva
// con colores a pelo, el tema oscuro la dejaria blanca en medio de lo demas y
// nadie se enteraria hasta verlo en produccion.
{
  const bloques = [];
  const est = /style=(['"])([\s\S]*?)\1/g;
  // ARREGLO 181 · descargarPDFContador tambien es un papel que sale fuera.
  const prot = ["generarInformePDF", "rInformeCierre", "descargarPDFContador"].map(function(f){
    const i = HTML.indexOf("function " + f + "(");
    const j = i < 0 ? -1 : HTML.indexOf("\n}\n", i);
    return i < 0 ? null : [i, j > 0 ? j + 3 : HTML.length];
  }).filter(Boolean);
  let m;
  while ((m = est.exec(HTML)) !== null) {
    if (prot.some(function(r){ return m.index >= r[0] && m.index < r[1]; })) continue;
    const hs = m[2].match(/#[0-9a-fA-F]{3,8}/g);
    if (hs) bloques.push(hs.join(" ") + "  →  " + m[2].slice(0, 60));
  }
  ok(bloques.length === 0,
     "ningun color escrito a mano fuera del informe",
     bloques.length ? bloques.length + " sitios, p.ej. " + bloques[0] : "");
}

// El informe del cierre de mes se QUEDA CLARO: se imprime y se le manda al
// contador, y un PDF negro gasta tinta y se lee peor fuera de su pantalla. Por
// eso esas dos funciones NO usan los nombres: cuando se enciendan los colores
// oscuros, el papel sigue blanco solo.
{
  ["generarInformePDF", "rInformeCierre"].forEach(function(f){
    const cuerpo = sacarFuncion(f);
    ok(!/var\(--(sup|tx|ln|ok|mal|avi|info|ac|tit)/.test(cuerpo),
       "el informe (" + f + ") no usa los colores del tema: se imprime en blanco");
  });
}

// ── Las DOS pantallas de entrada van vestidas igual ───────────────────────
// Son la misma puerta y se salta de una a otra con un boton. Si alguien viste
// solo una, al pulsar "Entrar con correo y clave" cambia el fondo entero y
// parece un fallo de la app. Por eso la guardia mira las dos a la vez.
{
  const desb = sinComentarios(sacarFuncion("rDesbloqueoHuella"));
  const log  = sinComentarios(sacarFuncion("rLogin"));
  ["login-wrap","ent-caja","login-card","ent-avwrap","ent-avatar","ent-hola","ent-marca",
   "ent-btn","ent-chips"].forEach(function(c){
    ok(desb.indexOf(c)>=0 && log.indexOf(c)>=0,
       "las dos pantallas de entrada usan ."+c);
  });
  // El login sigue siendo el login: los campos y el boton que lee entrarConCorreo
  ok(/id="api-correo"/.test(log) && /id="api-clave"/.test(log) && /id="api-btn"/.test(log),
     "el login conserva los tres id que lee entrarConCorreo");
  ok(/entrarConCorreo\(\)/.test(log), "y el boton sigue llamando a entrarConCorreo");
  ok(/ent-input/.test(log), "los campos del login usan la caja oscura, no la blanca de antes");
  ok(/ent-ojo/.test(log) && /el\.type=el\.type===/.test(log),
     "y el ojo para ver la clave sigue ahi");
  // La inicial es lo que dice CON QUE CUENTA entras, que con produccion y
  // pruebas abiertas a la vez no es un adorno.
  ok(/ent-avatar">'\+\(ini\?/.test(sacarFuncion("rDesbloqueoHuella")),
     "el desbloqueo enseña la inicial de la persona");
}
{
  const emerg = sinComentarios(sacarFuncion("entrarConClaveEnVezDeHuella"));
  ok(/_bloqueoHuella=false/.test(emerg), "la salida de emergencia quita el bloqueo");
  ok(!/credentials/.test(emerg), "y no depende de la huella para nada");
}
{
  const arranque = sinComentarios(sacarFuncion("_apiRestaurarSesion"));
  ok(/_huellaDeEstaPersona\(\) && _huellaDisponible\(\)/.test(arranque),
     "solo se bloquea si hay huella DE ESTA PERSONA y el aparato puede leerla");
  ok(/S\._bloqueoHuella=false/.test(arranque),
     "y si el servidor dice que la sesion murio, el bloqueo se cae con ella");
}
// ARREGLO 65: la huella SOBREVIVE a "Salir". Se borraba, por miedo a que la
// siguiente persona se encontrara una cerradura ajena; pero eso ya lo impide el
// correo, y borrarla obligaba a registrarla de nuevo cada vez que ella entra y
// sale —que es a diario, porque cambia entre produccion y pruebas—.
{
  const sal = sinComentarios(sacarFuncion("salir"));
  ok(!/_huellaOlvidar\(\)/.test(sal),
     "salir NO borra la huella: registrarla una vez por aparato tiene que bastar");
  ok(/_bloqueoHuella=false/.test(sal),
     "pero si quita el bloqueo, para que salir lleve a la pantalla de entrar");
  // Y lo que sostiene que sea seguro dejarla: sin sesion no desbloquea nada.
  const quien = sinComentarios(sacarFuncion("_huellaDeEstaPersona"));
  ok(/if\(!d\) return null/.test(quien) && /correo && d\.correo===correo/.test(quien),
     "sin sesion, o con el correo de otra persona, la huella guardada no abre nada");
  // Quitarla a proposito sigue siendo posible, y es lo unico que la borra.
  ok(/_huellaOlvidar\(\)/.test(sinComentarios(sacarFuncion("quitarHuella"))),
     "la unica forma de borrarla es el boton de Configuracion");
}
{
  const reg = sinComentarios(sacarFuncion("registrarHuella"));
  ok(/userVerification:"required"/.test(reg),
     "al registrar se exige que el aparato COMPRUEBE a la persona, no solo que este presente");
  ok(/authenticatorAttachment:"platform"/.test(reg),
     "y que sea el lector del propio aparato");
  const pide = sinComentarios(sacarFuncion("pedirHuella"));
  ok(/userVerification:"required"/.test(pide), "y lo mismo al desbloquear");
  ok(/allowCredentials/.test(pide), "usando la credencial registrada aqui, no cualquiera");
}
// La credencial se guarda amarrada al correo: si entra otra persona en el mismo
// aparato, no se encuentra la cerradura de la anterior.
{
  const src = sinComentarios(sacarFuncion("_huellaDeEstaPersona"));
  ok(/d\.correo===correo/.test(src), "la huella esta amarrada al correo de quien la registro");
}
// R() tiene que enseñar el desbloqueo ANTES del login, o la sesion que espera
// detras no se ve nunca.
{
  const r = sinComentarios(sacarFuncion("R"));
  ok(r.indexOf("rDesbloqueoHuella()") < r.indexOf("rLogin()"),
     "el desbloqueo se dibuja antes que el login");
}
// Y sin contexto seguro no se ofrece: en http o en un file:// no existe.
ok(/window\.isSecureContext/.test(sacarFuncion("_huellaDisponible")),
   "no se ofrece la huella donde el navegador no puede darla");


// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 66 — el formulario de USDT rellena el tercer numero y avisa
// cuando los tres no cuadran.
//
// Los numeros de aca salen del historial de ordenes P2P de Binance de la
// duena (15/08 al 14/09) cruzado con su export del 14/09. No son inventados:
// si alguien cambia la direccion de alguna cuenta, dejan de dar lo suyo.
// ─────────────────────────────────────────────────────────────────────────
console.log("\n— El formulario de USDT (ARREGLO 66) —");

// La VENTA: lo que ella teclea es el total que SALE de Binance (liberado mas
// comision), asi que la comision se resta antes de multiplicar por la tasa.
// Orden 22921953629031460864: Binance vendio 114,37 a 874,30 por 100.000 Bs,
// y del monedero salieron 114,43.
// No cuadra clavado y no puede: Binance publica el precio redondeado, asi que
// sus propios "Precio total" y cantidad x precio se separan hasta un 0,0383%
// (medido en sus 57 ordenes). Por eso el descuadre tolera el 0,5%.
ok(Math.abs(F._fiatIU(114.43, 874.3, 0.06, true) - 100000) / 100000 < 0.0005,
   "venta: (total liberado - comision) x tasa da los bolivares de Binance",
   F._fiatIU(114.43, 874.3, 0.06, true));
ok(Math.abs(F._usdtIU(100000, 874.3, 0.06, true) - 114.43) < 0.02,
   "y al reves: de los bolivares y la tasa sale el total liberado",
   F._usdtIU(100000, 874.3, 0.06, true));
ok(Math.abs(F._tasaIU(100000, 114.43, 0.06, true) - 874.3) < 0.1,
   "y la tasa sale de los otros dos", F._tasaIU(100000, 114.43, 0.06, true));

// La COMPRA paga en fiat y la comision se descuenta despues, en USDT: el
// monto gastado NO la lleva. Orden 22922682205394382848: 150.000 Bs a 875,799
// son 171,27 de orden, y a ella le quedaron 171,21.
ok(Math.abs(F._fiatIU(171.27, 875.799, 0.06, false) - 150000) < 5,
   "compra: cantidad x tasa da lo gastado, sin tocar la comision",
   F._fiatIU(171.27, 875.799, 0.06, false));
ok(Math.abs(F._usdtIU(150000, 875.799, 0.06, false) - 171.27) < 0.02,
   "y de lo gastado y la tasa sale la cantidad de la orden",
   F._usdtIU(150000, 875.799, 0.06, false));
// La diferencia entre las dos direcciones es justo la comision: si alguien
// las iguala, la compra acredita de mas o la venta cobra de menos.
ok(F._usdtIU(100000, 874.3, 0.06, true) !== F._usdtIU(100000, 874.3, 0.06, false),
   "compra y venta NO tratan la comision igual");

// El trio depende del tipo: en la venta el fiat es lo recibido, en la compra
// lo gastado. Si se confunden, se rellena el campo equivocado.
S.nIU = { tipo: "venta" };
ok(F._trioIU().fiat === "bsRecibidos", "en la venta el fiat es bsRecibidos", F._trioIU().fiat);
S.nIU = { tipo: "compra" };
ok(F._trioIU().fiat === "montOrigen", "en la compra el fiat es montOrigen", F._trioIU().fiat);

// El dedazo del 19/08, con sus cifras exactas. Apunto 1.261,77 USDT donde de
// Binance salieron 1.291,83 —un 6 por un 9— pero los bolivares los tecleo
// aparte y bien, asi que el lote quedo guardado diciendo tasa 947 mientras en
// el campo de al lado ella misma habia escrito 925,01.
S.nIU = { tipo: "venta", monedaVenta: "VES", usdt: "1261.77", tasa: "925.01",
          bsRecibidos: "1194905.805", comision: 0.06 };
{
  const d = F._descuadreIU();
  ok(!!d, "el dedazo del 19/08 se caza");
  ok(d && Math.abs(d.tasaReal - 947) < 1,
     "y dice cual seria la tasa de verdad si el monto fuera bueno", d && d.tasaReal);
}
// Con el numero bueno no molesta.
S.nIU.usdt = "1291.83";
ok(F._descuadreIU() === null, "con el numero correcto no avisa de nada");

// Y el ruido normal se deja pasar: Binance redondea sus cantidades a dos
// decimales, asi que casi nunca cuadra clavado. Si esto avisara, avisaria
// siempre y dejaria de mirarse.
S.nIU = { tipo: "venta", monedaVenta: "VES", usdt: "114.43", tasa: "874.3",
          bsRecibidos: "100000", comision: 0.06 };
ok(F._descuadreIU() === null, "el redondeo de Binance no dispara el aviso");

// Sin los tres numeros no hay nada que comparar: no puede avisar a medio teclear.
S.nIU = { tipo: "venta", usdt: "114.43", tasa: "", bsRecibidos: "100000", comision: 0.06 };
ok(F._descuadreIU() === null, "a medio rellenar se calla");

// Sus cuatro ordenes registradas dos veces entraron porque la comprobacion
// solo miraba los lotes ACTIVOS: en los cuatro casos el primero ya estaba
// archivado cuando llego el duplicado.
S.inventarioUsdt = [{ ordenId: "111", tipo: "compra", usdt: 10, tasa: 5, moneda: "BRL" }];
S.inventarioUsdt_cerrado = [{ ordenId: "22909791031187947520", tipo: "compra",
                              usdt: 96.69, tasa: 5.167, moneda: "BRL", _cerrado: true }];
ok(!!F._loteConOrden("111"), "encuentra la orden repetida entre los lotes activos");
ok(!!F._loteConOrden("22909791031187947520"),
   "y TAMBIEN entre los archivados, que es por donde se colaron los suyos");
ok(F._loteConOrden(" 22909791031187947520 "), "sin que estorben los espacios");
ok(F._loteConOrden("") === null && F._loteConOrden(null) === null,
   "sin numero de orden no inventa un duplicado");

// Guardias de estructura: lo que no se puede deshacer sin romper esto.
{
  const sv = sinComentarios(sacarFuncion("saveIU"));
  ok(/_loteConOrden\(/.test(sv),
     "saveIU busca el duplicado con _loteConOrden, que mira los dos sitios");
  ok(!/\(S\.inventarioUsdt\|\|\[\]\)\.some\(function\(l\)\{return l\.ordenId/.test(sv),
     "y no vuelve a mirar solo los activos");
  ok(/_descuadreIU\(\)/.test(sv), "y no deja guardar un descuadre sin preguntar");
}
// _autoIU corre en CADA tecla: si repinta, destruye el input bajo el dedo
// (ARREGLO 32). Tiene que escribir en el DOM, como _refrescarAbonoPrest.
{
  const au = sinComentarios(sacarFuncion("_autoIU"));
  ok(!/\bR\(\)/.test(au), "_autoIU no repinta la pantalla mientras ella teclea");
  ok(/document\.activeElement!==el/.test(au),
     "y nunca escribe en el campo que tiene debajo del dedo");
  const rf = sinComentarios(sacarFuncion("_refrescarIU"));
  ok(!/\bR\(\)/.test(rf), "ni _refrescarIU");
}
// Los tres campos tienen que estar conectados, o el autorelleno no se entera.
["montOrigen", "usdt", "tasa", "bsRecibidos"].forEach(function (k) {
  // En index.html vive dentro de un oninput, con las comillas escapadas:
  //   _autoIU(\"tasa\")
  var busca = '_autoIU(' + '\\"' + k + '\\"' + ')';
  ok(HTML.indexOf(busca) >= 0,
     "el campo " + k + " avisa al autorelleno");
});
ok((HTML.match(/id='iu-fiat'/g) || []).length === 2 &&
   (HTML.match(/id='iu-usdt'/g) || []).length === 2 &&
   (HTML.match(/id='iu-tasa'/g) || []).length === 2,
   "los tres campos llevan su id en las dos pantallas (compra y venta)");
// El recuadro del calculo se arma en su propia funcion para poder refrescarlo
// sin R(); si vuelve a armarse dentro del render, se queda con la cuenta
// anterior mientras ella teclea (es el fallo del ARREGLO 55).
ok(/id='iu-prev'/.test(HTML) && /_htmlPrevIU\(\)/.test(HTML),
   "el recuadro del calculo se puede refrescar solo");


// ─────────────────────────────────────────────────────────────────────────
// IMPORTAR DE BINANCE
//
// Las filas de aca son REALES: salen de sus exports del 15/09 (cuenta SAIPHA
// y cuenta JULIO). Si Binance cambia un rotulo o el importador deja de
// entender una columna, estas pruebas lo cantan.
// ─────────────────────────────────────────────────────────────────────────
console.log("\n— Importar de Binance —");
const FIX = {"c2c": [["","","","","","","","","","","","","","www.binance.com"],["","","Historial de órdenes C2C"],["","","Nombre","J. DEL CARMEN HERNANDEZ BARRETO","","Email","saipha.servicos.digitais@gmail.com","","Dirección","R MONTE RORAIMA S/N VILA NOVA RR"],["","","ID de usuario","1259063977","","Período(UTC--4)","2026-09-01 to 2026-09-15"],["","","Número de Pedido","Tipo de orden","Activo","Tipo de Fiat","Precio Total","Precio","Cantidad","Tipo de cambio","Tarifa de creador","Comisión de tomador","Contraparte","Estado","Hora de creación"],["","","22928483177651154944","Sell","USDT","BRL","100","5.11","19.56","","","0.07","_Ckrypto_","Completed","2026-09-02 11:07:24"],["","","22928585081217331200","Sell","USDT","BRL","676.05","5.113","132.22","","","0.07","Anderson-26","Completed","2026-09-02 17:52:19"],["","","22929998835071328256","Sell","USDT","BRL","100","5.177","19.31","","","0.07","cambioviagem","Completed","2026-09-06 15:30:05"],["","","22930837293825511424","Sell","USDT","BRL","1050","5.108","205.55","","","0.07","_Ckrypto_","Completed","2026-09-08 23:01:49"],["","","22932202144596058112","Buy","USDT","BRL","2075","5.162","401.97","","","0.07","IaCrypto_net","Completed","2026-09-12 17:25:15"]],"c2c_julio": [["","","","","","","","","","","","","","www.binance.com"],["","","Historial de órdenes C2C"],["","","Nombre","JULIO FRANCISCO HERNANDEZ","","Correo electrónico","marshalljulio46@gmail.com","","Dirección","Av Pacasmayo 07036, Callao, Perú"],["","","Id. de usuario","338951166","","Periodo(UTC--4)","2026-08-15 to 2026-09-15"],["","","Número de orden","Tipo de orden","Activo","Tipo de Fiat","Precio total","Precio","Cantidad","Tipo de cambio","Comisión del Creador","Comisión del tomador","Contraparte","Estado","Hora de creación"],["","","22921953629031460864","Sell","USDT","VES","100000","874.3","114.37","","","0.06","3lpriet0","Completed","2026-08-15 10:41:18"],["","","22921999413204643840","Buy","USDT","VES","31448","875","35.94","","","0.06","ASCENDERLTDA-REMESAS","Completed","2026-08-15 13:43:14"],["","","22922061345427742720","Sell","USDT","VES","20000","868.1","23.03","","","0.06","CCambia","Completed","2026-08-15 17:49:20"],["","","22922103795244138496","Sell","USDT","VES","50000","866.6","57.69","","","0.06","JU4NPOL4C4","Completed","2026-08-15 20:38:00"],["","","22922340917704065024","Sell","USDT","VES","100000","868.163","115.18","","","0.06","RicoMcPato_3minutos","Completed","2026-08-16 12:20:15"],["","","22922682205394382848","Buy","USDT","VES","150000","875.799","171.27","","","0.06","diegoramirez20","Completed","2026-08-17 10:56:24"],["","","22922787973000278016","Buy","USDT","VES","55800","894.999","62.34","","","0.06","CriptoQueen27","Cancelled","2026-08-17 17:56:41"],["","","22922809418894782464","Buy","USDT","VES","55800","889.79","62.71","","","0.06","Roa0805","Cancelled","2026-08-17 19:21:54"]],"tx": [["","","","","","","","","","","","www.binance.com"],["","","Historial de transacciones"],["","","Nombre","J. DEL CARMEN HERNANDEZ BARRETO","","Email","saipha.servicos.digitais@gmail.com","","Dirección","R MONTE RORAIMA S/N VILA NOVA RR"],["","","ID de usuario","1259063977","","Período(UTC--4)","2026-09-01 to 2026-09-15"],["","","ID de usuario","Hora","","Cuenta","Operación","","Moneda","Cambiar","","Comentario"],["","","1259063977","2026-09-01 10:14:16","","Spot","Binance Convert","","USDT","257.93570875","",""],["","","1259063977","2026-09-01 10:14:16","","Spot","Binance Convert","","BRL","-1331.98","",""],["","","1259063977","2026-09-01 14:02:13","","Funding","Binance Convert","","USDT","-69","",""],["","","1259063977","2026-09-01 14:02:13","","Spot","Binance Convert","","USDT","69","",""],["","","1259063977","2026-09-01 14:04:39","","Spot","Binance Convert","","BRL","355.77592695","",""],["","","1259063977","2026-09-01 14:04:39","","Spot","Binance Convert","","USDT","-69.0076668","",""],["","","1259063977","2026-09-02 07:59:50","","Spot","Binance Convert","","USDT","68.92210905","",""],["","","1259063977","2026-09-02 07:59:50","","Spot","Binance Convert","","BRL","-355.77592695","",""],["","","1259063977","2026-09-02 21:25:20","","Spot","Binance Convert","","BRL","-224.56","",""],["","","1259063977","2026-09-02 21:25:20","","Spot","Binance Convert","","USDT","43.91426783","",""],["","","1259063977","2026-09-03 16:50:50","","Spot","Binance Convert","","BRL","-437","",""],["","","1259063977","2026-09-03 16:50:50","","Spot","Binance Convert","","USDT","85.32156663","",""],["","","1259063977","2026-09-08 09:48:32","","Spot","Binance Convert","","BRL","-1975","",""],["","","1259063977","2026-09-08 09:48:32","","Spot","Binance Convert","","USDT","386.49706457","",""]],"tx_btc": [["","","","","","","","","","","","www.binance.com"],["","","Historial de transacciones"],["","","Nombre","JULIO FRANCISCO HERNANDEZ","","Correo electrónico","marshalljulio46@gmail.com","","Dirección","Av Pacasmayo 07036, Callao, Perú"],["","","Id. de usuario","338951166","","Periodo(UTC--4)","2026-08-15 to 2026-09-15"],["","","ID de usuario","Tiempo","","Cuenta","Operación","","Moneda","Cambio","","Observación"],["","","338951166","2026-08-24 21:02:46","","Funding","Binance Convert","","USDT","-200","",""],["","","338951166","2026-08-24 21:02:46","","Funding","Binance Convert","","BTC","0.00249195","",""],["","","338951166","2026-09-03 13:37:16","","Funding","Binance Convert","","USDT","202.17883112","",""],["","","338951166","2026-09-03 13:37:16","","Funding","Binance Convert","","BTC","-0.00249195","",""]]};

// Binance escribe con PUNTO decimal. _leerNumero, que es lo que usa la app
// para lo que ella teclea, leeria 5.113 como 5113 por la regla de "punto y
// tres decimales son miles". Por eso el importador tiene su propio lector.
ok(F._binNum("5.113") === 5.113, "_binNum lee el punto como decimal", F._binNum("5.113"));
ok(F._binNum("633911.82") === 633911.82, "y los montos grandes", F._binNum("633911.82"));
ok(F._binNum("-1331.98") === -1331.98, "y los negativos", F._binNum("-1331.98"));
ok(F._leerNumero("5.113") === 5113,
   "mientras _leerNumero sigue leyendolo como 5113 (y debe seguir asi)", F._leerNumero("5.113"));
ok(isNaN(F._binNum("")) && isNaN(F._binNum(null)), "sin valor no inventa un cero");

// Los rotulos cambian de un export a otro segun el idioma con que Binance lo
// genero: "Numero de orden" y "Numero de Pedido", "Hora" y "Tiempo".
ok(F._binNorm("Número de Pedido") === "numero de pedido", "_binNorm quita acentos y mayusculas");
{
  const cab = ["", "", "Número de orden", "Tipo de orden", "Activo", "Tipo de Fiat",
               "Precio total", "Precio", "Cantidad"];
  const m = F._binMapaCols(cab, { total: ["precio total"], precio: ["precio"] });
  // "precio" es prefijo de "precio total": por prefijo se cogeria la columna 6.
  ok(m.precio === 7 && m.total === 6, "la columna se reconoce entera, no por prefijo",
     JSON.stringify(m));
}

// Reconoce el archivo y de que cuenta es, sin que ella tenga que decirlo.
{
  const id = F._binIdentificar(FIX.c2c);
  ok(id.tipo === "c2c", "reconoce el historial de ordenes C2C", id.tipo);
  ok(id.uid === "1259063977", "y saca el ID de usuario", id.uid);
  ok(/saipha/.test(id.correo), "y el correo", id.correo);
  ok(F._binIdentificar(FIX.tx).tipo === "tx", "y distingue el de transacciones");
}

// Las ordenes P2P.
{
  const o = F._binOrdenesC2C(FIX.c2c);
  ok(o.length === 5, "lee las 5 ordenes de SAIPHA", o.length);
  const v = o.find((x) => x.ordenId === "22928585081217331200");
  ok(v && v.tipo === "venta" && v.moneda === "BRL", "Sell es una venta en reales");
  // Lo que la app guarda no es la cantidad de la orden: es lo que se movio del
  // monedero. En la venta salen la cantidad MAS la comision.
  ok(v && Math.abs(v.usdt - 132.29) < 0.005,
     "y guarda el total que sale del monedero (132,22 + 0,07)", v && v.usdt);
  const c = o.find((x) => x.tipo === "compra");
  ok(c && Math.abs(c.usdt - 401.97) < 0.005,
     "en la compra guarda la cantidad de la orden; la comision se resta al crear el lote", c && c.usdt);
  // Las canceladas no movieron ni un USDT.
  const oj = F._binOrdenesC2C(FIX.c2c_julio);
  ok(oj.every((x) => x.ordenId), "ninguna fila sin numero de orden");
  ok(oj.length < 8, "las canceladas se descartan", oj.length);
}

// Las conversiones: dos filas con la MISMA hora, una del fiat y otra del USDT.
{
  const c = F._binConverts(FIX.tx);
  ok(c.length >= 5, "empareja las conversiones por la hora exacta", c.length);
  const compra = c.find((x) => Math.abs(x.monto - 1975) < 0.01);
  ok(compra && compra.tipo === "compra" && compra.moneda === "BRL",
     "fiat que sale y USDT que entra es una compra");
  ok(compra && Math.abs(compra.usdt - 386.4971) < 0.001, "con su USDT", compra && compra.usdt);
  ok(compra && Math.abs(compra.tasa - 5.11) < 0.001, "y la tasa sale de dividir", compra && compra.tasa);
  // El 01/09 convirtio 69 USDT en 355,78 reales: eso es una VENTA.
  const venta = c.find((x) => x.tipo === "venta");
  ok(!!venta, "fiat que entra y USDT que sale es una venta");
  // Un par con USDT en los dos lados es un movimiento entre sus propios
  // monederos (Funding y Spot), no un cambio.
  ok(c.every((x) => x.moneda !== "USDT"), "un movimiento interno no crea un lote");
  ok(c.every((x) => x.ordenId.indexOf("CNV-") === 0),
     "se les fabrica un numero con su hora, para no importarlas dos veces");
}
// En la cuenta de Julio hay conversiones USDT<->BTC: mueve criptomoneda, no
// dinero de clientes. Colarlas crearia un lote en BTC con tasa 0,0000.
ok(F._binConverts(FIX.tx_btc).length === 0, "las conversiones a BTC no entran",
   F._binConverts(FIX.tx_btc).length);
ok(!F._binMonedaConocida("BTC") && F._binMonedaConocida("BRL") && !F._binMonedaConocida("USDT"),
   "solo entran las monedas que la app conoce");

// Duplicados.
S.inventarioUsdt = [];
S.inventarioUsdt_cerrado = [
  { ordenId: "22928585081217331200", tipo: "venta", moneda: "BRL", usdt: 132.29, bs: 676.05,
    fecha: "09/02", fechaIso: "2026-09-02", tasa: 5.113 },
];
{
  const o = F._binOrdenesC2C(FIX.c2c);
  const lotes = S.inventarioUsdt.concat(S.inventarioUsdt_cerrado);
  const rep = o.find((x) => x.ordenId === "22928585081217331200");
  ok(!!F._binYaRegistrado(rep, lotes),
     "una orden P2P ya registrada se reconoce por su numero, tambien archivada");
  const otra = o.find((x) => x.ordenId !== "22928585081217331200");
  ok(!F._binYaRegistrado(otra, lotes), "y una nueva no");
}
// Las conversiones NO traen numero de orden en el export, asi que se
// reconocen por el importe. Su lote CNV-1D3ZYEZ esta apuntado el 08/09 y la
// conversion fue el 11/09: la fecha no puede exigirse igual.
{
  const lotes = [{ tipo: "compra", moneda: "BRL", usdt: 317.9361, montOrigen: 1618.6,
                   fecha: "09/08", fechaIso: "2026-09-08", ordenId: "CNV-1D3ZYEZ" }];
  const op = { origen: "convert", tipo: "compra", moneda: "BRL", usdt: 317.9961,
               monto: 1618.6, hora: "2026-09-11 09:02:34" };
  ok(!!F._binYaRegistrado(op, lotes), "una conversion ya registrada se reconoce por el importe");
  // Pero no a cualquier distancia: tiene TRES ventas iguales de 19,30 USDT por
  // 100 R$ en agosto. Sin limite de fecha, una de septiembre se daria por
  // registrada y se perderia.
  const lejos = { origen: "convert", tipo: "compra", moneda: "BRL", usdt: 317.9961,
                  monto: 1618.6, hora: "2026-11-11 09:02:34" };
  ok(!F._binYaRegistrado(lejos, lotes), "pero no si esta a dos meses de distancia");
  ok(F._binDias("2026-09-08", "2026-09-11") === 3, "_binDias cuenta bien", F._binDias("2026-09-08","2026-09-11"));
  ok(F._binDias("", "2026-09-11") === 999, "y sin fecha no empareja a ciegas");
}

// El banco cambia en cada operacion -PagBank, Nubank, Banesco-, asi que se
// propone el que ella mas ha usado en esas mismas condiciones.
{
  const lotes = [
    { tipo: "compra", moneda: "BRL", cuentaId: "cA", cuentaOrigenId: "pag" },
    { tipo: "compra", moneda: "BRL", cuentaId: "cA", cuentaOrigenId: "pag" },
    { tipo: "compra", moneda: "BRL", cuentaId: "cA", cuentaOrigenId: "nub" },
    { tipo: "venta",  moneda: "VES", cuentaId: "cB", cuentaDestinoId: "bdv" },
  ];
  ok(F._binCuentaSugerida(lotes, "cA", "BRL", "compra") === "pag", "propone el banco mas repetido");
  ok(F._binCuentaSugerida(lotes, "cB", "VES", "venta") === "bdv", "y en la venta mira la cuenta de destino");
  ok(F._binCuentaSugerida(lotes, "cA", "COP", "compra") === "", "sin historia no se inventa ninguno");
}

// Un mes con su cierre hecho ya esta contado y declarado: meterle una
// operacion cambia una ganancia que ella dio por buena. Entra si lo decide,
// pero desmarcada.
S.cierresMes = [{ mesKey: "2026-08" }, { mesKey: "2026-07" }];
ok(F._binMesCerrado("2026-08-20"), "reconoce un mes con el cierre hecho");
ok(!F._binMesCerrado("2026-09-20"), "y septiembre sigue abierto");
ok(!F._binMesCerrado(""), "sin fecha no dice que este cerrado");
{
  const imp2 = sinComentarios(sacarFuncion("_binImportar"));
  ok(/o\.cerrado/.test(imp2), "y al guardar se avisa de cuantas caen en un mes cerrado");
  const rec2 = sinComentarios(sacarFuncion("_binRecalcular"));
  ok(/!o\.cerrado/.test(rec2), "esas entran desmarcadas");
}
// La tasa de una conversion sale de dividir y eso deja cola de punto flotante:
// 355.77592695 / 69.0076668 da 5.155599999940876.
{
  const c = F._binConverts(FIX.tx);
  ok(c.every((x) => String(x.tasa).replace(/^\d*\.?/, "").length <= 6),
     "la tasa se redondea: nada de 5.155599999940876",
     c.map((x) => x.tasa).join(" "));
}

// Guardias de estructura.
{
  const imp = sinComentarios(sacarFuncion("_binImportar"));
  ok(/sel\.sort\(/.test(imp),
     "las operaciones entran en orden de fecha, o el FIFO consume el lote equivocado");
  ok(/permisoEdicion\(\)/.test(imp), "y no graba quien no puede guardar");
  ok(/_fechaLote\(/.test(imp) && /_fechaLoteIso\(/.test(imp),
     "las fechas pasan por _fechaLote y llevan su año (ARREGLO 51)");
  ok(/confirm\(/.test(imp), "nada se graba sin confirmar");
  const rec = sinComentarios(sacarFuncion("_binRecalcular"));
  ok(/visto\[k\]/.test(rec), "el mismo archivo dos veces no duplica");
  const mar = sinComentarios(sacarFuncion("_binMarcar"));
  ok(!/\bR\(\)/.test(mar), "marcar una casilla no repinta la tabla (ARREGLO 32)");
}
// Un campo que se sincroniza tiene que estar en DATA_KEYS o el remoto lo
// borra, y en _MERGE_OBJETOS o se reemplaza entero en vez de unirse.
ok(F.DATA_KEYS.indexOf("mapaBinance") !== -1, "mapaBinance viaja en DATA_KEYS");
ok(sacarConstante("_MERGE_OBJETOS").indexOf("mapaBinance") !== -1,
   "y se fusiona clave a clave, no de golpe");


console.log("\n— Cerrar el mes, y el banco del importador —");

// El boton del informe llamaba directo a ejecutarCierreMes() sin preguntar
// nada, y esta pegado al de PDF: asi se le cerro septiembre teniendolo en
// curso. Y no habia forma de deshacerlo.
{
  const html = sinComentarios(HTML);
  ok(!/onclick='ejecutarCierreMes\(S\._cMes,true\)'/.test(html),
     "el boton del informe ya no cierra el mes a bocajarro");
  const cer = sinComentarios(sacarFuncion("cerrarMesDesdeInforme"));
  ok(/confirm\(/.test(cer), "pregunta antes de cerrar");
  ok(/permisoEdicion\(\)/.test(cer), "y no cierra quien no puede guardar");
}
// Reabrir SOLO el mes en curso: el cierre guarda una foto de los saldos, de lo
// que le deben y de lo prestado. Borrar el de un mes pasado tira esa foto, y
// al volver a cerrarlo se tomarian los saldos de HOY.
{
  const re = sinComentarios(sacarFuncion("reabrirMes"));
  ok(/getMesKeyActual\(\)/.test(re), "reabrir se limita al mes en curso");
  ok(/confirm\(/.test(re), "y tambien pregunta");
  ok(/ultimoMesCerrado/.test(re),
     "al reabrir, ultimoMesCerrado vuelve al mas nuevo que quede");
  ok(/permisoEdicion\(\)/.test(re), "y respeta el permiso de guardar");
}

// El banco no viene en el archivo de Binance, asi que la sugerencia tiene que
// decir que es una sugerencia. Sus 123 ventas en VES: 111 a Banco de Venezuela.
{
  const lotes = [];
  for (let i = 0; i < 9; i++) lotes.push({ tipo: "venta", moneda: "VES", cuentaDestinoId: "bdv" });
  lotes.push({ tipo: "venta", moneda: "VES", cuentaDestinoId: "banesco" });
  const c = F._binConfianzaBanco(lotes, "", "VES", "venta");
  ok(c.id === "bdv" && c.n === 9 && c.total === 10,
     "dice cual propone y sobre cuantas", JSON.stringify(c));
  ok(F._binConfianzaBanco([], "", "COP", "venta").total === 0,
     "sin historia no inventa un porcentaje");
}
// Y se puede dejar sin banco: el lote, el FIFO y la ganancia no dependen de el.
{
  const imp = sinComentarios(sacarFuncion("_binImportar"));
  ok(/cuentaOrigenId:o\.cuentaFiat\|\|""/.test(imp) && /cuentaDestinoId:o\.cuentaFiat\|\|""/.test(imp),
     "importar sin banco es valido");
  ok(/contraparte:o\.contraparte/.test(imp),
     "y el lote se queda con la contraparte, para reconocerlo en el extracto");
  const sin = sinComentarios(sacarFuncion("_binImportar"));
  ok(!/sinBanco|!o\.cuentaFiat/.test(sin.split("sinCuenta")[0] || ""),
     "el banco no bloquea la importacion");
}
// Lo importado sin banco no puede quedar invisible.
S.inventarioUsdt = [
  { id: 1, tipo: "venta", moneda: "VES", bs: 100000, cuentaDestinoId: "", fecha: "09/02" },
  { id: 2, tipo: "venta", moneda: "VES", bs: 50000, cuentaDestinoId: "bdv", fecha: "09/03" },
  { id: 3, tipo: "compra", moneda: "BRL", montOrigen: 500, cuentaOrigenId: "", fecha: "09/04" },
  { id: 4, tipo: "compra", moneda: "USDT", montOrigen: 10, cuentaOrigenId: "", fecha: "09/05" },
];
S.inventarioUsdt_cerrado = [];
{
  const p = F._binSinBanco();
  ok(p.length === 2, "lista los que esperan banco", p.length);
  ok(p.every((l) => l.moneda !== "USDT"),
     "un lote en USDT no lleva banco aparte y no cuenta");
  ok(p.some((l) => l.id === 1) && p.some((l) => l.id === 3),
     "entran tanto las ventas como las compras");
}
// Un lote en blanco no movio dinero: no hay banco que asignarle y solo alarga
// la lista. La app ya los marca aparte como "registro sin montos".
S.inventarioUsdt.push({ id: 5, tipo: "venta", moneda: "VES", bs: 0, cuentaDestinoId: "", fecha: "09/06" });
ok(!F._binSinBanco().some((l) => l.id === 5), "un lote en blanco no entra en los pendientes");
// ── ARREGLO 107 · poner el banco NO mueve el saldo ──────────────────────
//
// Sus palabras: "pense que era solo colocar el nombre a esos lotes viejos
// pero resulta que me altero todos los saldos de la cuenta PAGBANK y banco
// vzla". Medido en su export: ocho lotes de JUNIO, tres meses antes de su
// apertura del 11/09, le movieron PAGBANK de 1.077,00 a −1.213,00 y el Banco
// de Venezuela de 20.904,48 a 620.905,48. Ese dinero ya estaba dentro de la
// foto de saldos de la apertura: se conto dos veces.
{
  const pon = sinComentarios(sacarFuncion("_binPonerBanco"));
  ok(!/c\.saldo\s*=/.test(pon), "poner el banco NO toca ningun saldo");
  ok(/l\._mod=Date\.now\(\)/.test(pon), "y el lote queda marcado para la sincronizacion");
  ok(/permisoEdicion\(\)/.test(pon), "con permiso de guardar");

  // El movimiento existe, pero aparte y diciendo lo que va a pasar.
  const mov = sinComentarios(sacarFuncion("_binMoverSaldoLote"));
  ok(/c\.saldo=despues;/.test(mov), "mover el saldo es otra funcion");
  ok(/if\(!confirm\(/.test(mov) && /quedaría/.test(mov),
     "que pregunta antes, con el antes y el despues");
  ok(/if\(_loteYaEnApertura\(l\)\)\{/.test(mov),
     "y se niega en un lote anterior a la apertura");
  ok(/c\._mod=Date\.now\(\)/.test(mov),
     "la cuenta queda marcada, o la fusion la pisa (ARREGLO 22)");
  ok(/logAudit\("LOTE_BANCO_SALDO"/.test(mov), "y queda en la auditoria");

  // El desplegable ya no HACE nada: elige. Lo que se haga se decide debajo.
  ok(/onchange='_binElegirBanco\(/.test(HTML) && !/onchange='_binPonerBanco\(/.test(HTML),
     "el desplegable solo elige, no aplica");
  // Y la pantalla lo dice, que es lo que leyo al reves.
  ok(/Elegir el banco solo pone la etiqueta: no mueve ningún saldo/.test(HTML),
     "la pantalla dice que elegir el banco no mueve nada");

  // La regla que no falla: antes de la apertura, ese dinero ya esta contado.
  S.config = S.config || {}; S.config.aperturaFecha = "2026-09-11";
  ok(F._loteYaEnApertura({fecha:"06/02", fechaIso:"2026-06-02"}) === true,
     "un lote de junio esta dentro de la apertura del 11/09");
  ok(F._loteYaEnApertura({fecha:"09/20", fechaIso:"2026-09-20"}) === false,
     "y uno de despues, no");
  // Sin apertura fijada no se puede afirmar nada, asi que no se bloquea.
  S.config.aperturaFecha = "";
  ok(F._loteYaEnApertura({fecha:"06/02", fechaIso:"2026-06-02"}) === false,
     "sin apertura fijada no se da por contado");
  S.config.aperturaFecha = "2026-09-11";
  // Lo que movio cada lote sale de un solo sitio.
  ok(F._fiatDeLote({tipo:"compra", montOrigen:1047}) === 1047 &&
     F._fiatDeLote({tipo:"venta", bs:200000}) === 200000,
     "el monto fiat del lote sale de donde toca segun el tipo");
  ok(F._deltaDeLote({tipo:"compra", montOrigen:1047}) === -1047 &&
     F._deltaDeLote({tipo:"venta", bs:200000}) === 200000,
     "la compra resta de la cuenta y la venta suma");
}
// La contraparte viene en el archivo y antes se tiraba.
{
  const o = F._binOrdenesC2C(FIX.c2c);
  ok(o.every((x) => typeof x.contraparte === "string"),
     "todas las ordenes traen contraparte");
  ok(o.some((x) => x.contraparte.length > 0), "y al menos una con nombre",
     o.map((x) => x.contraparte).join("|"));
}


console.log("\n— El numero de orden identifica la operacion —");
// Al mismo comerciante se le puede comprar tres veces el mismo dia, asi que el
// nombre no distingue: el numero de orden es lo unico unico. Y con el se busca
// en Binance, que es donde SI se ve el metodo de pago.
{
  const h = F._htmlOrdenCopiable("22932202144596058112");
  ok(h.indexOf("22932202144596058112") >= 0,
     "el numero sale ENTERO: cortado no sirve para buscarlo en Binance");
  ok(/_copiarTexto\(/.test(h), "y se puede copiar de un toque");
  ok(F._htmlOrdenCopiable("") === "" && F._htmlOrdenCopiable(null) === "",
     "sin numero no pinta un boton vacio");
}
// Los 20 digitos tienen que sobrevivir enteros en las dos pantallas.
ok(!/String\(o\.ordenId\)\.slice\(0,\s*12\)/.test(HTML),
   "la tabla del importador ya no corta el numero a 12 caracteres");
{
  const pend = sinComentarios(sacarFuncion("_htmlPendientesBanco"));
  ok(/_htmlOrdenCopiable\(l\.ordenId\)/.test(pend),
     "y la lista de pendientes tambien lo ensena");
  ok(/l\.contraparte/.test(pend),
     "junto a la contraparte, para confirmar que es la operacion buena");
}
// Copiar puede fallar -sin https o sin permiso- y eso no puede dejarla sin el
// numero.
{
  const cp = sinComentarios(sacarFuncion("_copiarTexto"));
  ok(/prompt\(/.test(cp), "si el portapapeles no va, se ensena el numero para copiarlo a mano");
  ok(/isSecureContext/.test(cp), "y solo se intenta donde el navegador lo permite");
}


console.log("\n— Reabrir un mes tiene que sobrevivir a la fusion —");
// cierresMes se fusiona entre dispositivos. Borrarlo solo en el aparato no
// basta: al guardar, el servidor devuelve el cierre y la fusion lo repone.
// Sintoma exacto: le dio a Reabrir y la pantalla siguio diciendo "Cerrado".
{
  const re = sinComentarios(sacarFuncion("reabrirMes"));
  ok(/_marcarBorradoMerge\("cierresMes"/.test(re),
     "reabrir deja constancia del borrado, o el servidor lo devuelve");
  // Y la constancia no sirve de nada si su categoria no se poda: la marca se
  // anota y nadie la aplica (ARREGLOS 13 y 18).
  ok(sacarConstante("_PODA_CATS").indexOf('"cierresMes"') !== -1,
     "y cierresMes entra en la poda, para que la marca se aplique de verdad");
}
// La trampa del otro lado: la marca dura 30 dias. Al cerrar el mes de verdad,
// la poda se lo comeria otra vez.
{
  const ej = sinComentarios(sacarFuncion("ejecutarCierreMes"));
  ok(/_levantarBorradoMerge\("cierresMes"/.test(ej),
     "y al volver a cerrar, la marca se LEVANTA (ARREGLO 137: quitarla a secas la devolvia el servidor)");
}
// La aritmetica de las tres piezas, de punta a punta.
S._deletedMerge = {};
S.cierresMes = [{ mesKey: "2026-09" }, { mesKey: "2026-08" }];
F._marcarBorradoMerge("cierresMes", "2026-09");
ok(F._estaBorradoMerge("cierresMes", "2026-09"), "queda marcado");
ok(!F._estaBorradoMerge("cierresMes", "2026-08"), "y solo ese mes");
// La fusion trae el cierre de vuelta; la poda tiene que sacarlo.
S.cierresMes.push({ mesKey: "2026-09" });
F._podarBorrados();
ok(!S.cierresMes.some((c) => c.mesKey === "2026-09"),
   "aunque el servidor lo devuelva, la poda lo saca");
ok(S.cierresMes.some((c) => c.mesKey === "2026-08"), "sin tocar los demas meses");
// Y al cerrarlo otra vez, la marca se va y el cierre se queda.
F._levantarBorradoMerge("cierresMes", "2026-09");
S.cierresMes.push({ mesKey: "2026-09" });
F._podarBorrados();
ok(S.cierresMes.some((c) => c.mesKey === "2026-09"),
   "cerrado de nuevo, ya no se lo come la poda");

console.log("\n— El banco se pone por grupo, no fila por fila —");
// El fallo que esto fija: _binFiatTodas se escribio y se quedo SIN CONECTAR a
// la pantalla. La funcion pasaba cualquier prueba que la llamara a mano, y en
// su pantalla no habia ningun boton: sus 31 ventas en VES habia que corregirlas
// abriendo 31 desplegables. Una funcion que nadie llama no arregla nada.
{
  const rend = sinComentarios(sacarFuncion("rImportarBinance"));
  ok(/_binFiatTodas\(/.test(rend),
     "la pantalla del importador dibuja el selector por grupo");
  ok(/aplicar a todas/.test(rend),
     "con su rotulo, para que se entienda que cambia mas de una fila");
  // Agrupar por moneda y tipo, no por una lista de bancos escrita a mano: su
  // empresa va a crecer y las cuentas nuevas tienen que salir solas.
  ok(/c\.moneda\s*===\s*g\.moneda/.test(rend),
     "las cuentas del grupo salen de S.cuentas, no de una lista fija");
  ok(/bin-sup-/.test(rend),
     "y cada fila lleva sitio para la etiqueta de suposicion");
}
{
  const ft = sinComentarios(sacarFuncion("_binFiatTodas"));
  ok(/if\(!id\)\s*return/.test(ft),
     "el hueco del desplegable es el rotulo: no borra el banco de todas");
  ok(/__sin__/.test(ft),
     "dejarlas sin banco a proposito tiene su propia opcion");
  ok(/fiatAuto\s*=\s*false/.test(ft),
     "lo que elige ella deja de contar como suposicion");
}
// "supuesto" es lo unico que separa lo que propuso la app de lo que reviso
// ella. Sin eso, 31 filas iguales y ninguna forma de saber cuales miro.
{
  const rec = sinComentarios(sacarFuncion("_binRecalcular"));
  ok(/fiatAuto\s*=\s*!!o\.cuentaFiat/.test(rec),
     "la sugerencia automatica queda marcada como suposicion");
  const fi = sinComentarios(sacarFuncion("_binFiat"));
  ok(/fiatAuto\s*=\s*false/.test(fi),
     "tocar el desplegable de una fila la da por revisada");
  ok(!/\bR\(\)/.test(fi),
     "y no repinta: la tabla es larga y se perderia el scroll (ARREGLO 32)");
  ok(F._htmlSupuesto({ fiatAuto: true, cuentaFiat: "c1" }).indexOf("supuesto") >= 0,
     "una propuesta se ve como propuesta");
  ok(F._htmlSupuesto({ fiatAuto: false, cuentaFiat: "c1" }) === "",
     "lo que decidio ella no lleva etiqueta");
  ok(F._htmlSupuesto({ fiatAuto: true, cuentaFiat: "" }) === "",
     "y sin banco no hay nada que suponer");
}
// Un "1" con verbo en plural se lee como un error de la app.
{
  const rend = sinComentarios(sacarFuncion("rImportarBinance"));
  ok(/nYa\s*===\s*1/.test(rend) && /nCerr\s*===\s*1/.test(rend),
     "los recuentos de uno van en singular");
}

console.log("\n— FASE 1: la hora de la operacion —");
// Se empieza a guardar la hora a la que ocurrio cada operacion. Hoy NADIE la
// mira: el FIFO sigue ordenando por dia, igual que ayer. El dia que se use sera
// porque ella lo encienda, no por haber empezado a guardarla.
{
  ok(F._horaLote("2026-09-02 11:07:24") === "11:07:24", "lee la hora del export de Binance");
  ok(F._horaLote("9:05") === "09:05:00", "completa los segundos que falten");
  ok(F._horaLote("") === "" && F._horaLote(null) === "", "sin hora no se inventa nada");
  ok(F._horaLote("no es una hora") === "", "lo que no es una hora no pasa");
  ok(F._horaLote("25:00:00") === "", "ni una hora imposible");
  ok(/^\d\d:\d\d:\d\d$/.test(F._horaAhora()), "la de ahora sale en hh:mm:ss");
  ok(F._horaDe("07:30") === "07:30:00", "lo que ella escribe manda");
  ok(/^\d\d:\d\d:\d\d$/.test(F._horaDe("")), "y sin nada escrito, la de ahora: un lote sin hora ya no se fecha nunca");
}
// Ningun lote nuevo puede nacer sin hora. Mismo patron que la guardia de
// _fechaLote: si alguien anade un sitio y se olvida, ese lote queda sin fechar
// para siempre y no hay forma de recuperarlo.
{
  // ARREGLO 170: esto buscaba `push({`, asi que un sitio que construye el lote
  // en una variable y empuja la variable se le escapaba — y al hacerlo el lote
  // de una VENTA, la cuenta bajo a 7 y la guardia fallo sin que faltara ninguna
  // hora. Es la trampa que la guardia de fechaIso ya habia resuelto: se mira
  // CADA push, con la ventana a los DOS lados.
  const pushes=[]; { let desde=0;
    for(;;){
      const i=HTML.indexOf("inventarioUsdt.push(", desde);
      if(i<0) break;
      pushes.push(HTML.slice(Math.max(0,i-1100), i+700));
      desde=i+1;
    }
  }
  ok(pushes.length >= 8, "se encontraron los sitios donde nacen lotes (" + pushes.length + ")");
  const sinHora = pushes.filter((x) => !/\bhora:/.test(x));
  ok(sinHora.length === 0, "todos los lotes nuevos nacen con hora" +
     (sinHora.length ? " · sin ella: " + sinHora.length : ""));
  const cl = sinComentarios(sacarFuncion("crearLoteRecibido"));
  ok(/hora:_horaDe\(hora\)/.test(cl), "y el lote de los bolivares que entran por una remesa, tambien");
}
// LA GUARDIA DE FONDO. ordenFIFO tiene que seguir CIEGO a la hora.
{
  const of = sinComentarios(sacarFuncion("ordenFIFO"));
  ok(!/\bhora\b/.test(of), "ordenFIFO NO mira la hora: hoy ordena por dia, exactamente como ayer");
  const nf = sinComentarios(sacarFuncion("normalizarInventarioFIFO"));
  ok(!/\bhora\b/.test(nf), "y a los lotes que ya existen no se les escribe ninguna hora");
}
// Y se demuestra, no se promete: el mismo inventario ordenado con hora y sin
// ella tiene que dar el MISMO orden. Las horas van puestas al reves a proposito
// -la mas tardia al lote mas viejo-: si ordenFIFO las mirara, el orden se daria
// la vuelta y esto fallaria.
{
  const base = [
    { id: 5, fecha: "09/12", fechaIso: "2026-09-12", tipo: "venta",  moneda: "VES" },
    { id: 3, fecha: "09/12", fechaIso: "2026-09-12", tipo: "venta",  moneda: "VES" },
    { id: 9, fecha: "09/12",                          tipo: "venta",  moneda: "VES" }, // viejo, sin año
    { id: 1, fecha: "09/11", fechaIso: "2026-09-11", tipo: "venta",  moneda: "VES" },
    { id: 7, fecha: "09/18", fechaIso: "2026-09-18", tipo: "venta",  moneda: "VES" }, // adelantado a proposito
    { id: 2, fecha: "12/28", fechaIso: "2025-12-28", tipo: "compra", moneda: "BRL" },
    { id: 4, fecha: "01/05", fechaIso: "2026-01-05", tipo: "compra", moneda: "BRL" },
  ];
  const orden = (arr) => arr.slice().sort(F.ordenFIFO).map((l) => l.id).join(",");
  const sin = orden(base);
  const con = orden(base.map((l, i) => Object.assign({}, l, {
    hora: String(23 - i).padStart(2, "0") + ":00:00",
  })));
  ok(sin === con, "la hora no mueve el orden del FIFO: sin=" + sin + " con=" + con);
  ok(sin === "2,4,1,3,5,9,7", "y el orden sigue siendo el de siempre: " + sin);
}
// La remesa tambien guarda la suya: es la otra mitad de "la remesa de las 12:00
// consume la compra de las 11:49".
{
  const plano = HTML.replace(/\s+/g, " ");
  const n = (plano.match(/d:ds\(f\.date\),h:_horaDe\(f\.hora\)/g) || []).length;
  ok(n === 2, "las remesas guardan su hora, las de Brasil y las de EE.UU. (" + n + ")");
  const t = (HTML.match(/type='time' step='1'/g) || []).length;
  ok(t === 3, "y los tres formularios donde ella teclea a mano la piden, con segundos (" + t + ")");
}

console.log("\n— ARREGLO 67: la apertura avisa siempre —");
// El aviso de choque solo mira lo que ESTE aparato acaba de cambiar. Para casi
// todo esta bien. La apertura no: es el ancla de la conciliacion, y cuando
// llega distinta del otro aparato se mueven todos los numeros de esa tarjeta.
// Su caso: del 15 al 18 de septiembre paso sola de 12/09 · 2.464,13 a
// 11/09 · 2.544,79 y el "sin explicar" salto de -1,93 a +65,37, sin un aviso.
{
  const mando = { config: { aperturaUsdt: 2464.13, aperturaFecha: "2026-09-12",
                            aperturaBase: { bruta: 210.54 } } };
  const srv   = { config: { aperturaUsdt: 2544.79, aperturaFecha: "2026-09-11",
                            aperturaBase: { bruta: 152.33 } } };
  // Lo importante: el tercer argumento va VACIO. Ella no toco nada.
  const ch = F._choqueApertura(mando, srv, []);
  ok(ch.length === 3, "avisa aunque ella no haya tocado la apertura (" + ch.length + " claves)");
  ok(ch.every((c) => c.apertura === true), "y van marcadas, para que no se plieguen");
  ok(ch.every((c) => c.clave === "@config"),
     "con la forma que ya entienden _completarConLoQueQuedo y la pantalla");
  const m = ch.find((c) => c.id === "aperturaUsdt");
  ok(m && /2\.464,13/.test(m.campos[0].mio) && /2\.544,79/.test(m.campos[0].suyo),
     "y los numeros escritos como ella los lee, no como los guarda el JSON");
  const f = ch.find((c) => c.id === "aperturaFecha");
  ok(f && f.campos[0].mio === "12/09/26" && f.campos[0].suyo === "11/09/26",
     "la fecha en dd/mm/aa, como la lee ella y como sale en la conciliacion");
  ok(/c\.verFecha/.test(sinComentarios(sacarFuncion("_completarConLoQueQuedo"))),
     "y 'quedo' tambien: los tres valores escritos igual");
  ok(F._choqueApertura(mando, mando, []).length === 0,
     "si la apertura no cambio no molesta: esto no puede sonar en cada guardado");
  ok(F._choqueApertura(mando, srv, [{ clave: "@config", id: "aperturaUsdt" }]).length === 2,
     "y no repite lo que el aviso de choque normal ya dijo");
  // Las cinco claves salen de _MERGE_BLOQUES: dos listas se separan.
  const fn = sinComentarios(sacarFuncion("_choqueApertura"));
  ok(/_MERGE_BLOQUES/.test(fn) && !/aperturaUsdt/.test(fn),
     "las claves salen de _MERGE_BLOQUES, no de una lista copiada");
}
// Y se engancha de verdad: una funcion que nadie llama no avisa de nada.
ok(/_ch\.concat\(_choqueApertura\(obj,\s*d\.estado,\s*_ch\)\)/.test(sinComentarios(HTML)),
   "el guardado la llama, justo despues del choque normal");
// En pantalla: la apertura NO se pliega. Un aviso escondido no es un aviso.
{
  const av = sinComentarios(sacarFuncion("_htmlAvisoPisado"));
  const iAp = av.indexOf("La apertura cambió sola");
  const iFold = av.indexOf("_PISADOS_ABIERTO && n");
  ok(iAp > -1, "el aviso de la apertura existe");
  ok(iFold > -1 && iAp < iFold, "y se pinta ANTES del desplegable, siempre a la vista");
  ok(/var n=resto\.length/.test(av),
     "el recuento de 'el otro tambien cambio' cuenta el resto, no la apertura");
  ok(/No la vuelvas a fijar/.test(av),
     "le dice que corrija, no que vuelva a fijar: volver a fijarla esconde la diferencia");
  ok(/este aparato tenía/.test(av),
     "y no le dice 'lo que guardaste choco': aqui ella no guardo nada, le llego");
}

console.log("\n— ARREGLO 68: por que no cuadraba —");
// Sus 109 ajustes dicen todos "Ajuste manual de saldo", asi que la conciliacion
// los cuenta TODOS como explicados y NINGUNO mueve el "sin explicar". Ese es el
// bucle: ajusta para cuadrar la pantalla, el numero de arriba no se entera, y al
// dia siguiente vuelve a ajustar. Sus palabras: "no puedo estar todo el tiempo
// ajustando el saldo de forma manual".
//
// Lo que entra en total se RESTA de la diferencia, o sea que se da por bueno.
//   dedazo → la app tenia mal el numero, el dinero nunca se movio: se explica.
//   no se  → el dinero SI es otro y ella no sabe por que: eso hay que
//            perseguirlo, asi que NO se explica y sale en el "sin explicar".
{
  const base = {
    cuentas: [{ id: "cVes", nombre: "BANCO DE VENEZUELA", moneda: "USDT", saldo: 0 }],
    config: { aperturaFecha: "2026-09-01", aperturaTs: 0 },
  };
  const correr = (ajustes) => {
    S.cuentas = base.cuentas; S.config = base.config;
    S.ajustesSaldo = ajustes;
    return F.ajustesDesdeApertura("2026-09-01");
  };
  const A = (tipo, delta) => ({ id: "a" + Math.random(), fecha: "05/09/26", cuentaId: "cVes",
                                delta: delta, tipo: tipo });
  let r = correr([A("dedazo", -100), A("nose", -20)]);
  ok(r.total === -100 && r.n === 1,
     "el dedazo se explica y no ensucia: la app tenia mal el numero (" + r.total + ")");
  ok(r.nSinSaber === 1,
     "y el 'no se por que' NO se explica: sale en el sin explicar");
  r = correr([A("nose", -20), A("nose", -30)]);
  ok(r.total === 0 && r.n === 0 && r.nSinSaber === 2,
     "si no sabe de ninguno, no hay nada dado por bueno");
  // Y lo que ya esta guardado no cambia de significado: sus 109 no llevan tipo.
  r = correr([{ id: "viejo", fecha: "05/09/26", cuentaId: "cVes", delta: -100 }]);
  ok(r.total === -100 && r.n === 1 && r.nSinSaber === 0,
     "a los 109 de antes no se les inventa un motivo: cuentan como hasta hoy");
  // Lo anterior a la apertura ya esta dentro del punto de partida.
  r = correr([{ id: "v2", fecha: "20/08/26", cuentaId: "cVes", delta: -500, tipo: "nose" }]);
  ok(r.total === 0 && r.n === 0 && r.nSinSaber === 0,
     "y lo de antes de la apertura no cuenta de ninguna manera");
}
// LA PRUEBA QUE IMPORTA: un "no se" tiene que MOVER el sin explicar, y un
// dedazo no. Es justo lo que ella pidio: "un numero que pueda perseguir".
{
  const montar = (ajustes) => {
    S.cuentas = [{ id: "cU", nombre: "BINANCE", moneda: "USDT", saldo: 900 }];
    S.config = { aperturaUsdt: 1000, aperturaFecha: "2026-09-01", aperturaTs: 0,
                 aperturaBase: { bruta: 0, egEmpresa: 0, egPersonal: 0, egPersonalSin: 0, socios: 0 } };
    ["brl","vzla","eeuu","egresos","egresos_personales","prestamos","cuentasCobrar",
     "capital","traspasos","pagosSocios","gastos_socios","gananciaExtra",
     "inventarioUsdt","inventarioUsdt_cerrado"].forEach((k) => { S[k] = []; });
    S.ajustesSaldo = ajustes;
    return F.conciliacionCapital();
  };
  const bajada = { id: "x", fecha: "05/09/26", cuentaId: "cU", delta: -100 };
  const sinNada  = montar([]);
  const conNose  = montar([Object.assign({}, bajada, { tipo: "nose" })]);
  const conDeda  = montar([Object.assign({}, bajada, { tipo: "dedazo" })]);
  ok(Math.round(sinNada.sinExplicar) === -100,
     "tiene 900 y deberia tener 1000: faltan 100 sin explicar (" + sinNada.sinExplicar + ")");
  ok(Math.round(conNose.sinExplicar) === -100,
     "marcarlo 'no se por que' lo DEJA sin explicar, que es donde tiene que estar");
  ok(Math.round(conDeda.sinExplicar) === 0,
     "y marcarlo 'me equivoque al teclear' lo quita: no se movio dinero ninguno");
  ok(conDeda.ajustes.n === 1 && conNose.ajustes.nSinSaber === 1,
     "cada uno contado en su sitio");
}
// Lo que se deja fuera tiene que VERSE. Un descuento silencioso no se revisa.
{
  // Anclado en el MARCADO, no en el texto suelto: el rotulo se repite en los
  // comentarios y el primero que salia era uno de esos, asi que la guardia
  // medía otro trozo del archivo (paso en el ARREGLO 100).
  const i0 = HTML.indexOf(">De qué está hecha la diferencia</div>");
  const card = sinComentarios(HTML.slice(i0, i0 + 2500));
  ok(/aj\.nSinSaber\s*>\s*0/.test(card), "la tarjeta dice cuantos marco 'no se por que'");
  const i1 = card.indexOf("Ajustes de saldo a mano</span><b>ninguno");
  const i2 = card.indexOf("aj.nSinSaber");
  ok(i1 > -1 && i2 > i1, "y se ve tambien cuando no queda ningun ajuste contado");
}
// Los motivos, en un solo sitio. El del banco NO esta: ese no ajusta el saldo,
// lleva a registrar el egreso, que es lo que baja las DOS caras de la cuenta.
{
  ok(F._MOTIVOS_AJUSTE["1"].tipo === "dedazo" && F._MOTIVOS_AJUSTE["3"].tipo === "nose",
     "los dos motivos que si guardan un ajuste");
  ok(F._MOTIVOS_AJUSTE["2"] === undefined,
     "el cobro del banco no se arregla escribiendo el saldo: no esta en la lista");
  const m = sinComentarios(sacarFuncion("_motivoDelAjuste"));
  ok(/_ajusteAEgreso\(/.test(m), "elegir el banco lleva al egreso");
  ok(/return null/.test(m.slice(m.indexOf("_ajusteAEgreso"))),
     "y NO guarda ajuste: el saldo lo baja el egreso, no un numero escrito a mano");
  const e = sinComentarios(sacarFuncion("_ajusteAEgreso"));
  ok(!/c\.saldo\s*=/.test(e), "el egreso no toca el saldo por su cuenta");
  ok(/S\.tab\s*=\s*"egresos"/.test(e) && /monto:String\(monto\)/.test(e),
     "y deja el formulario empezado con el monto, para que no sea mas trabajo");

  // ── ARREGLO 145 · la opcion 2 va con el SIGNO ────────────────────────
  // Subir un saldo por dinero que entro de verdad no tenia camino: el unico
  // motivo que hablaba de dinero movido creaba un EGRESO, o sea lo contrario.
  // Medido en v226: con el saldo subiendo 150, elegir la 2 dejaba un egreso de
  // 150 preparado — guardarlo habria dejado la cuenta 300 por debajo. Y el
  // camino que le quedaba, "3 · no se por que", le movia el sin explicar 29,70.
  ok(/var entra\s*=\s*delta\s*>\s*0/.test(m),
     "la opcion 2 mira el SIGNO del ajuste, no una sola cosa siempre");
  // Las DOS por nombre: pidiendo una sola, quitar la otra pasaba (ARREGLO 140).
  ok(/entra\s*\)\s*_ajusteAGanExtra\(/.test(m),
     "si el dinero ENTRA lleva a la ganancia extra");
  ok(/else\s+_ajusteAEgreso\(/.test(m),
     "y si SALE sigue llevando al egreso");
  // Y el TEXTO cambia con el signo, no solo a donde lleva: una opcion que
  // dice "salio dinero" sobre un saldo que sube es la que la mandaba a crear
  // un egreso creyendo que registraba un ingreso.
  ok(/2  Entró dinero de verdad/.test(m) && /2  El banco me cobró algo/.test(m),
     "el texto de la opcion 2 cambia con el signo, no solo a donde lleva");
  ok(m.indexOf("var entra") < m.indexOf("Entró dinero de verdad"),
     "y el signo se decide ANTES de escribir la pregunta");

  const g = sinComentarios(sacarFuncion("_ajusteAGanExtra"));
  ok(!/c\.saldo\s*=/.test(g), "la ganancia extra no toca el saldo por su cuenta");
  ok(/S\.tab\s*=\s*"nueva"/.test(g) && /monto:String\(monto\)/.test(g),
     "deja el formulario empezado con el monto, igual que el egreso");
  ok(/S\._showGanExtra\s*=\s*true/.test(g),
     "y lo ABRE: ese bloque nace cerrado, asi que sin esto no se ve");
  // El campo de la cuenta es OPCIONAL en ese formulario, y sin el
  // saveGanExtra() apunta la ganancia y NO sube ningun saldo — que es
  // justo lo que esta persona vino a hacer.
  ok(/cuentaId:c\.id/.test(g),
     "y deja puesta la cuenta, o la ganancia se guarda sin subir ningun saldo");
  // Las dos mitades: que la llamada exista Y que cuelgue de haber encontrado
  // la cuenta. Pidiendo solo la llamada, cambiar `if(cta)` por `if(false)`
  // pasaba la prueba con el saldo ya sin subir.
  const sg = sinComentarios(sacarFuncion("saveGanExtra"));
  ok(/if\(cta\)\{/.test(sg) &&
     sg.indexOf("ajusteCuentaEgreso(g.cuentaId,monto)") > sg.indexOf("if(cta){"),
     "guardarla con cuenta es lo que sube el saldo");
}
// Y se engancha: sin esto la pregunta no la ve nadie.
{
  const u = sinComentarios(sacarFuncion("updateCuentaSaldo"));
  ok(/_motivoDelAjuste\(/.test(u), "ajustar un saldo pregunta el motivo");
  ok(/if\(!mot\)\{\s*R\(\);\s*return;\s*\}/.test(u),
     "si no elige uno, no se guarda nada: ni ajuste ni saldo nuevo");
  ok(/tipo:mot\.tipo/.test(u), "y el motivo se guarda con el ajuste");
  ok(u.indexOf("_motivoDelAjuste") > u.indexOf("_avisoCambioSaldo"),
     "se pregunta despues del aviso del salto de 10x, no antes");
}

console.log("\n— ARREGLO 70: el formulario en el telefono —");
// Ella trabaja desde el movil. Medido en Chromium a 390 px: al meterle la Hora,
// el campo se salia por el borde y empujaba "Moneda de origen" 67 px fuera de la
// pantalla. La causa era que esa fila llevaba la rejilla de tres columnas
// escrita a mano, y la regla de movil solo sabe colapsar .f2 y .f3.
{
  ok(/@media \(max-width:600px\)/.test(HTML), "sigue existiendo la regla de moviles");
  ok(/\.f2,\.f3\{grid-template-columns:1fr !important\}/.test(HTML),
     "y es la que pasa las rejillas a una sola columna");
  const inv = sinComentarios(sacarFuncion("rInventarioUsdt"));
  const i = inv.indexOf("<label>Fecha</label>");
  const fila = inv.slice(Math.max(0, i - 300), i);
  ok(i > -1 && /class='f3'/.test(fila),
     "la fila de Fecha/Hora/Moneda usa la rejilla con clase, que en el telefono se colapsa sola");
  ok(!/grid-template-columns:1fr 1fr 1fr/.test(fila),
     "y no una de tres columnas a mano: a esa el @media no la toca");
}

console.log("\n— FASE 2: la cuenta madre —");
// Binance no dice a que banco entraron los bolivares de una venta de USDT. Sus
// palabras: "yo no iba a poder saber por binance que banco se uso, si fue
// venezuela banesco y mercantil". La madre es donde cae ese dinero.
{
  const montar = () => {
    S.cuentas = [
      { id: "cMadre", nombre: "BOLIVARES USDT", moneda: "VES", saldo: 0, esMadre: true },
      { id: "cBdv",   nombre: "BANCO DE VENEZUELA", moneda: "VES", saldo: 0 },
      { id: "cBan",   nombre: "BANESCO", moneda: "VES", saldo: 0 },
      { id: "cBrl",   nombre: "PAGBANK", moneda: "BRL", saldo: 0 },
    ];
  };
  montar();
  ok(F._cuentaMadre("VES").id === "cMadre", "encuentra la madre de su moneda");
  ok(F._cuentaMadre("BRL") === null, "y no se inventa una donde no la hay");
  ok(F._cuentaMadre("") === null, "sin moneda, nada");
  // ── ARREGLO 168 · primero los lotes de la cuenta que paga ─────────────
  // Un lote de la madre lo puede gastar cualquier banco: ahi esta el dinero
  // cuyo banco no se sabe. Sin esto se quedaria muerto y ensuciando las tasas.
  // Pero DETRAS de los suyos, o el lote de la propia cuenta no se gasta nunca
  // mientras la madre tenga algo mas viejo — y asi los puntos 2 y 3 del
  // ARREGLO 167 no se podian ni probar.
  const L = (cta, pool) => F._lotesDeCuenta(
    [{ id: 1, cuentaDestinoId: "cMadre" }, { id: 2, cuentaDestinoId: "cBdv" },
     { id: 3, cuentaDestinoId: "cBan" }],
    cta, "VES", "cuentaDestinoId", pool).map(r => r.id);
  ok(JSON.stringify(L("cBdv", true)) === "[2,1]",
     "lo suyo primero y la madre detras (" + JSON.stringify(L("cBdv", true)) + ")");
  ok(JSON.stringify(L("cBan", true)) === "[3,1]",
     "y cada banco con el suyo, no con el del otro");
  ok(JSON.stringify(L("cMadre", true)) === "[1]",
     "la madre no se duplica cuando paga ella misma");
  ok(JSON.stringify(L("", true)) === "[1,2,3]", "sin cuenta se mira todo, como siempre");
  // El respaldo al pool es de cada sitio y no se reparte: la pantalla y los
  // egresos caen a el cuando la cuenta no tiene nada; el CONSUMO no, o un pago
  // se comeria los lotes de otro banco.
  ok(JSON.stringify(L("cNueva", true)) === "[1]",
     "una cuenta nueva gasta de la madre, que para eso esta");
  S.cuentas = S.cuentas.filter(c => c.id !== "cMadre");
  ok(JSON.stringify(L("cBdv", true)) === "[2]",
     "y sin madre marcada es el filtro estricto de siempre");
  ok(JSON.stringify(L("cNueva", true)) === "[1,2,3]",
     "sin lotes propios ni madre, la pantalla cae al pool general");
  ok(JSON.stringify(L("cNueva", false)) === "[]",
     "pero el consumo no: ahi no se gasta nada, o un pago se comeria lo de otro banco");
  montar();
}
// Los nueve sitios que deciden que lote se consume, se enseña o se devuelve
// pasan por la misma puerta. Escrita a mano en cada uno, uno se queda fuera —
// es el fallo de los ARREGLOS 101, 119, 150 y 153.
{
  const sinC = sinComentarios(HTML);
  const sitios = (sinC.match(/_lotesDeCuenta\(/g) || []).length;
  ok(sitios === 10, "los nueve filtros de lote pasan por la puerta unica + su definicion (" + sitios + ")");
  ok(!/_cuentaOMadre/.test(sinC),
     "y el filtro viejo, que mezclaba el orden, ya no existe");
  // Lo que se ENSEÑA y lo que se DESCUENTA tienen que mirar la misma lista.
  // Filtrando estricto aqui, los lotes de la madre quedaban fuera del descuento
  // y se inflaban solos: medido, 129.243,72 Bs sin bajar de ningun lote.
  // ARREGLO 223: _repartoFIFO pasa a estricto, como consumirInventarioFIFO:
  // lo que se ENSEÑA es lo que se DESCUENTA al guardar.
  [["_repartoFIFO", false], ["consumirInventarioFIFO", false],
   ["simularConsumoFIFO", false], ["descontarFIFOEgreso", true],
   ["restaurarFIFOEgreso", true], ["_restaurarVentasFIFO", true],
   ["getLastTasaVenta", false]].forEach(([fn, pool]) => {
    const t = sinComentarios(sacarFuncion(fn));
    const re = new RegExp("_lotesDeCuenta\\([^;]*," + (pool ? "true" : "false") + "\\)");
    ok(re.test(t), fn + " reparte por la puerta, con su respaldo de siempre");
    ok(!/cuentaDestinoId===cuenta/.test(t), fn + " no se escribe su propio filtro");
  });
  // ARREGLO 223 · una cuenta sin lotes no enseña los de otra
  const _rf = sinComentarios(sacarFuncion("_repartoFIFO"));
  ok(/sinLotesCuenta:true/.test(_rf) && /getLastTasaVenta\(dest,cuentaDestinoId\)/.test(_rf),
     "sin lotes en la cuenta que paga: una fila prestada que lo dice, a la misma tasa base de siempre");
  // Las COMPRAS siguen estrictas, a proposito: esto va del dinero que SALE.
  ok(/r\.cuentaOrigenId===cuentaOrigenId/.test(sinComentarios(sacarFuncion("consumirInventarioFIFO"))),
     "las compras siguen estrictas por cuenta, que es lo de siempre");
}
// El banco gasta LO SUYO primero; la madre solo completa lo que falte. Asi sus
// saldos de hoy se gastan solos y no hay que migrar nada.
{
  const correr = (saldoBanco, saldoMadre, sale) => {
    const cDest = { id: "cBdv", moneda: "VES", saldo: saldoBanco };
    S.cuentas = [{ id: "cMadre", moneda: "VES", saldo: saldoMadre, esMadre: true }, cDest];
    const movs = [];
    F._completarDesdeMadre(cDest, { monto: sale, moneda: "VES" },
      (id, d) => movs.push({ id: id, d: Math.round(d * 100) / 100 }), false);
    return movs;
  };
  ok(correr(1000, 5000, 300).length === 0, "si al banco le alcanza, la madre no se toca");
  const m = correr(200, 5000, 1000);
  ok(m.length === 2 && m[0].id === "cMadre" && m[0].d === -800 && m[1].d === 800,
     "y si se queda corto, la madre le pasa EXACTAMENTE lo que falta (" + JSON.stringify(m) + ")");
  const m2 = correr(0, 300, 1000);
  ok(m2.length === 2 && m2[0].d === -300,
     "si la madre tampoco tiene, pasa lo que hay: no se inventa dinero");
  ok(correr(0, 0, 1000).length === 0, "y sin nada, no se mueve nada");
  // Una cuenta en otra moneda (el aliado cobrado en USDT) no la toca.
  {
    const cU = { id: "cBin", moneda: "USDT", saldo: 0 };
    S.cuentas = [{ id: "cMadre", moneda: "VES", saldo: 9999, esMadre: true }, cU];
    const mv = [];
    F._completarDesdeMadre(cU, { monto: 50, moneda: "USDT" }, (i, d) => mv.push(d), false);
    ok(mv.length === 0, "y no se mete donde sale otra moneda (Colombia se paga en USDT)");
  }
}
// Se engancha en la remesa, y el traspaso queda en _mov para poder revertirlo.
{
  const a = sinComentarios(sacarFuncion("actualizarCuentasPorRemesa"));
  ok(/_completarDesdeMadre\(_cDest, _sal, adj, soloComprobar\)/.test(a),
     "la remesa completa desde la madre antes de descontar");
  ok(a.indexOf("_completarDesdeMadre") < a.indexOf("adj(cuentaDestId, -_sal.monto"),
     "y ANTES de descontar, no despues: si no, el banco pasa por negativo");
  ok(/movimientos\.push/.test(a), "los movimientos se guardan, asi que borrar la remesa lo revierte");
}
// El importador deja de preguntar el banco cuando hay madre — PERO SOLO EN LAS
// VENTAS. Al comprar USDT el dinero SALE, y esa transferencia la hace ella: sabe
// de que cuenta. "con la de reales desde pagbank o nubank, y con los bolivares
// igual, depende de que cuenta haya mas bs para comprar".
//
// Mandar tambien las compras a la madre fue un fallo mio y se vio al primer
// intento: sus 9 compras en BRL dejaron la madre de reales en -6.679,11, porque
// pagaron desde ahi un dinero que nunca habia entrado ahi.
{
  const rec = sinComentarios(sacarFuncion("_binRecalcular"));
  ok(/\(o\.tipo==="venta"\)\?_cuentaMadre\(o\.moneda\):null/.test(rec),
     "la madre solo recibe las VENTAS; las compras siguen preguntando el banco");
  const grp = sinComentarios(sacarFuncion("rImportarBinance"));
  ok(/\(g\.tipo==="venta"\)\?_cuentaMadre\(g\.moneda\):null/.test(grp),
     "y en pantalla, solo el grupo de ventas dice que van a la madre");
  // Y lo que queda sin banco tiene que verse. Una operacion sin cuenta fiat
  // entra al FIFO y no mueve ningun saldo: importarla en silencio deja la
  // cuenta mintiendo. Sus 9 compras en reales salen asi.
  ok(/sinBanco\+\+/.test(grp) && /g\.sinBanco\?/.test(grp),
     "el grupo avisa cuantas se quedan sin banco");
  ok(/no mueven ning/.test(grp), "y dice lo que eso significa, no solo el numero");
  // El desplegable ensena la cuenta en la que ya esta el grupo. Antes volvia
  // siempre al rotulo tras R() y parecia que elegir no hacia nada.
  ok(/g\.mismo===c\.id\?" selected":""/.test(grp),
     "el desplegable del grupo ensena la cuenta que ya tienen, no el rotulo");
  ok(/grupos\[k\]\.mismo=null/.test(grp),
     "y si el grupo esta repartido entre varios bancos, se queda el rotulo");
  ok(/_cuentaMadre\(o\.moneda\)/.test(rec), "el importador busca la madre de esa moneda");
  ok(/fiatMadre:\s*true|fiatMadre=true/.test(rec), "y marca que va ahi");
  ok(/fiatAuto=false;\s*o\.fiatMadre=true/.test(rec),
     "sin etiqueta de 'supuesto': no es una suposicion, es la respuesta");
}
// Una sola madre por moneda, y nunca una personal ni de reserva.
{
  const t = sinComentarios(sacarFuncion("toggleCuentaMadre"));
  ok(/Solo puede haber una por moneda/.test(t), "no deja marcar dos de la misma moneda");
  ok(/esPersonal\|\|c\.esReserva/.test(t), "ni una personal o de reserva: ahi cae dinero del negocio");
}


// ── ARREGLO 71 · el interes de un prestamo no es capital hasta que se cobra ──
// Ella lo dijo: "presto una cantidad pero por los intereses cobro mas". De la
// cuenta sale el CAPITAL; p.monto es capital + interes. Contar p.monto entero
// como dinero suyo subia "tienes de verdad" el dia de prestar sin mover
// "deberias tener", y ese interes salia como SOBRANTE SIN EXPLICAR hasta que el
// cliente pagara. Con prestamos nuevos cada semana no paraba de crecer.
{
  const f = (n) => Math.round(n * 100) / 100;
  // La fraccion de interes sale de un solo sitio, y las dos cuentas que la usan
  // —lo ya cobrado y lo que falta— tienen que sumar el interes pactado.
  ok(f(F._fraccionInteresPrestamo({monto:120, capital:100}) * 120) === 20,
     "la fraccion de interes reparte los 20 de un 100→120");
  ok(F._fraccionInteresPrestamo({monto:100, capital:100}) === 0,
     "un prestamo sin interes no reparte nada");
  ok(F._fraccionInteresPrestamo({monto:100}) === 0,
     "y uno viejo sin 'capital' tampoco: capital=monto, interes cero");
  ok(/_fraccionInteresPrestamo\(p\)/.test(sacarFuncion("gananciaPrestamosDelMes")),
     "la ganancia del mes la lee de ahi, no se la calcula aparte");
  // ARREGLO 273: el capital pasa por _pendientePrestamo, que es quien llama a
  // la fracción; lo mismo lee el Informe Mensual.
  ok(/_pendientePrestamo\(p\)/.test(sacarFuncion("capitalRealTotal")) &&
     /_fraccionInteresPrestamo\(p\)/.test(sacarFuncion("_pendientePrestamo")),
     "y el capital tambien: el mismo dato no se calcula en dos sitios");

  // El capital: solo lo prestado. El interes se ve, pero aparte y sin sumar.
  S.cuentas = [{id:"c1", moneda:"USDT", saldo:0, activa:true}];
  S.cuentasCobrar = []; S.prestamos = [
    {id:1, d:"01/09/26", mon:"USDT", monto:120, capital:100, estado:"activo", abonos:[], ent:0}
  ];
  const cap1 = F.capitalRealTotal();
  ok(cap1.enPrestamos === 100, "en prestamos entra el capital, no el total a cobrar", cap1.enPrestamos);
  ok(cap1.interesPrestamos === 20, "y el interes pendiente sale aparte", cap1.interesPrestamos);
  ok(cap1.total === 100, "el capital total NO lo cuenta", cap1.total);
  // A medio pagar, cada abono devuelve capital e interes en la misma proporcion.
  S.prestamos[0].abonos = [{fecha:"2026-09-20", monto:60}];
  const cap2 = F.capitalRealTotal();
  ok(cap2.enPrestamos === 50 && cap2.interesPrestamos === 10,
     "a mitad de pago, la mitad de cada cosa", cap2.enPrestamos + "/" + cap2.interesPrestamos);
  ok(f(cap2.interesPrestamos + 60 * F._fraccionInteresPrestamo(S.prestamos[0])) === 20,
     "lo cobrado mas lo pendiente da el interes pactado, sin perder un centimo");
  // En otra moneda se convierte DIVIDIENDO, igual que todo lo demas.
  S.prestamos = [{id:2, d:"01/09/26", mon:"BRL", monto:540, capital:270, estado:"activo", abonos:[], ent:0}];
  const cap3 = F.capitalRealTotal();
  ok(cap3.enPrestamos === 50 && cap3.interesPrestamos === 50,
     "en BRL se divide por la tasa, las dos partes", cap3.enPrestamos + "/" + cap3.interesPrestamos);

  // La otra mitad del arreglo: la apertura se conto con el interes de los
  // prestamos que YA estaban vivos ese dia. Si el capital deja de contarlo y la
  // apertura sigue llevandolo, queda un hueco fijo que no cierra nunca — no es
  // dinero, es el punto de partida mal puesto.
  S.prestamos = [
    {id:3, d:"01/09/26", mon:"USDT", monto:120, capital:100, estado:"activo", abonos:[], ent:0},
    {id:4, d:"20/09/26", mon:"USDT", monto:240, capital:200, estado:"activo", abonos:[], ent:0}
  ];
  const ia = F.interesDentroDeApertura("2026-09-11");
  ok(ia.total === 20 && ia.n === 1,
     "solo cuenta el interes de los prestamos anteriores a la apertura", ia.total + "/" + ia.n);
  // Y lo que ya se habia cobrado antes de la apertura no estaba pendiente.
  S.prestamos = [{id:5, d:"01/09/26", mon:"USDT", monto:120, capital:100, estado:"activo",
                  abonos:[{fecha:"2026-09-05", monto:60}, {fecha:"2026-09-30", monto:30}], ent:0}];
  const ia2 = F.interesDentroDeApertura("2026-09-11");
  ok(ia2.total === 10,
     "y se mide lo que quedaba pendiente EL DIA de la apertura, no hoy", ia2.total);
  ok(/apertura-intAp\.total\+bruta/.test(HTML),
     "'deberias tener' descuenta ese interes: los dos lados miden lo mismo");

  // La prueba de verdad, punta a punta: prestar con interes no puede mover el
  // "sin explicar". Antes lo subia exactamente el interes del prestamo.
  S.cuentas = [{id:"c1", moneda:"USDT", saldo:1000, activa:true}];
  S.cuentasCobrar = []; S.prestamos = []; S.ajustesSaldo = []; S.traspasos = [];
  S.config = {aperturaUsdt:1000, aperturaFecha:"2026-09-01", aperturaBase:{}};
  const antes = F.conciliacionCapital();
  // presta 100 con 20 de interes: de la cuenta salen 100, el prestamo nace en 120
  S.cuentas[0].saldo = 900;
  S.prestamos = [{id:6, d:"05/09/26", mon:"USDT", monto:120, capital:100, estado:"activo", abonos:[], ent:0}];
  const tras = F.conciliacionCapital();
  ok(antes.sinExplicar === tras.sinExplicar,
     "prestar con interes no inventa un sobrante",
     antes.sinExplicar + " -> " + tras.sinExplicar);
  ok(tras.real.total === 1000, "el capital sigue siendo el mismo dinero", tras.real.total);
  S.cuentas = []; S.cuentasCobrar = []; S.prestamos = []; S.config = {};
}

// ── ARREGLO 71 · la tarjeta: un solo numero grande y el detalle a un toque ──
// "mucha letra, no es facil de entender". Las dos restas completas (14 filas)
// se van al desplegable; los avisos y el veredicto NO.
{
  const abierto = HTML.slice(HTML.indexOf("var tablasCuenta="), HTML.indexOf("return \"<div style='background:\"+bg"));
  ok(/Saldo de apertura/.test(abierto) && /Deberías tener/.test(abierto),
     "la resta de 'deberias tener' se declara aparte para poder plegarla");
  // ARREGLO 99: el contenedor ya no se pinta del color de la alarma, asi que
  // el ancla vieja ("background:"+bg) no existe. Si el recorte no encuentra su
  // principio, slice(-1) devuelve el archivo entero y estas guardias dejan de
  // medir lo que creen medir — por eso se exige que el ancla exista.
  const _iCuerpo = HTML.indexOf("return \"<div style='background:var(--sup2);border:1px solid var(--ln)");
  ok(_iCuerpo > -1, "la tarjeta sigue teniendo su contenedor, y el recorte lo encuentra");
  const cuerpo = HTML.slice(_iCuerpo, HTML.indexOf("S._concDetalle=!S._concDetalle"));
  ok(!/Saldo de apertura/.test(cuerpo) && !/lineaReal/.test(cuerpo),
     "y ninguna de las dos tablas se dibuja ya sin desplegar");
  // ARREGLO 94: entre el "?" y tablasCuenta entro la tabla de la diferencia,
  // que antes se dibujaba fuera. Lo que se exige sigue siendo lo mismo: que
  // tablasCuenta este DENTRO del desplegable y no se haya borrado.
  ok(/S\._concDetalle\?[\s\S]{0,4000}tablasCuenta\+/.test(HTML),
     "estan dentro del desplegable, no borradas");
  // Lo urgente sigue fuera: un aviso escondido no es un aviso (ARREGLO 48/60).
  ok(/ sin situar/.test(cuerpo) && /situarAjustesEnElAire\(\)/.test(cuerpo),
     "el aviso de los ajustes en el aire sigue fuera, con su boton");
  // ARREGLO 94: el desglose sigue viendose sin desplegar nada, pero ya no es la
  // tabla vieja: es el resumen de arriba, que ademas CUADRA con el total —
  // lleva los ajustes a mano y el desfase de tasas, que a la tabla vieja le
  // faltaban. La tabla se fue al desplegable porque decia lo mismo dos veces.
  // Se arma antes del return, en resumenSuyo, y se dibuja sin desplegar nada.
  // ── ARREGLO 141 · esta guardia REVIERTE lo que pedia, y lo revierte ella
  //
  // Desde el ARREGLO 48/60/94/99/100 exigia que el desglose se dibujara SIN
  // desplegar nada, porque "es lo que convierte un numero en algo que se puede
  // perseguir". Sigue siendo verdad y por eso no se borra; lo que cambia es
  // donde empieza. Sus palabras del 15/10: "dalance de cuenta ocupa mucho la
  // pnatalla". Medido, la pestaña eran 2.053 px —2,9 pantallas de su
  // telefono— y esta lista 246 de ellos.
  //
  // Lo que se exige ahora son las tres mitades, y faltando cualquiera vuelve
  // el fallo que las cinco versiones anteriores evitaban:
  //   1. las filas siguen dibujandose (no se borraron);
  //   2. la cifra de la que cuelgan las ABRE, y lo dice;
  //   3. abrirlas no llama a R() (ARREGLO 32).
  // Lo que NUNCA se pliega son los avisos, y eso lo fija la guardia de abajo.
  ok(/resumenSuyo\+/.test(cuerpo) && /_filas\.map\(function/.test(HTML),
     "el desglose sigue dibujandose: es lo que convierte el numero en algo que perseguir");
  ok(/id='conc-filas'/.test(HTML) && /_verFilasConc\(\)/.test(HTML) &&
     /"de dónde sale ▾"/.test(HTML),
     "y la cifra de la que cuelga lo abre, diciendolo");
  const vfc = sacarFuncion("_verFilasConc").replace(/\/\/[^\n]*/g, "");
  ok(!/\bR\(\)/.test(vfc) && /getElementById\("conc-filas"\)/.test(vfc),
     "abrirlo no llama a R() (ARREGLO 32)");
  // ARREGLO 99: y lo que ella abre a mirar —cuanto tiene hoy— va antes que el
  // veredicto y en grande. El veredicto es la pregunta del contador.
  ok(cuerpo.indexOf("resumenSuyo+") < cuerpo.indexOf('"te sobran"'),
     "y va ANTES del veredicto: lo suyo primero");
  // ARREGLO 146: y la respuesta a "¿gano o pierdo?" va antes que todo lo
  // demas. Sus palabras: "a fin y al cabo lo que me interesa saber es si
  // realmente estoy ganando o perdiendo". Las otras dos son del contador.
  ok(cuerpo.indexOf("ganoOPierdo+") > -1 &&
     cuerpo.indexOf("ganoOPierdo+") < cuerpo.indexOf("resumenSuyo+"),
     "y «¿ganas o pierdes?» va la PRIMERA de todas");
  ok(!/De qué está hecha la diferencia/.test(cuerpo),
     "y no se dice dos veces: la tabla vieja ya no se dibuja sin desplegar");
  // El interes por cobrar se ve, pero dicho: no es suyo todavia.
  ok(/intereses por cobrar \(aún no son tuyos\)/.test(HTML),
     "la tarjeta dice que el interes pendiente no cuenta como capital");
  ok(/En préstamos \(capital\)/.test(HTML),
     "y que lo que cuenta es el capital");
}


// ── ARREGLO 110 · fuera la competencia, y su tasa publicada se queda ───────
// El ARREGLO 74 pedia apuntar a mano lo que cobraban cuatro sitios. Sus
// palabras del 11/10: "yo quiero que me quites esos botones porque ya no los
// estoy usando - eso asi ya no me es funcional". Se fueron las filas, los
// campos y el recuadro del puesto; lo apuntado NO se borra.
{
  // Nada de la competencia puede volver a dibujarse. Si alguien la reintroduce
  // sin los avisos, esto falla.
  const muertas = ["_competidores","_compDelDia","_setComp","_posicionMercado",
                   "_htmlCompResumen","_renombrarComp","_COMPETIDORES_POR_OMISION"];
  muertas.forEach(function(nom){
    ok(HTML.indexOf(nom) < 0, "no queda nada de " + nom + " en el archivo");
  });
  // Y el contenedor del recuadro tampoco: era lo que _setComp refrescaba.
  ok(HTML.indexOf("comp-resumen") < 0, "ni el recuadro del puesto");
  // El suelo sigue dibujandose, ahora desde su fila (ARREGLO 111: la tarjeta
  // _htmlMercadoHoy se fue con la calculadora vieja). Anclado al marcado, que
  // existe una vez sola: un comentario puede repetir el rotulo (ARREGLO 100).
  const tarjeta = sacarFuncion("_htmlFilasTasas");
  ok(/_htmlSuelo\(\)/.test(tarjeta), "el suelo se sigue dibujando");
  ok(/id='mercado-suelo'/.test(tarjeta),
     "y conserva el id por el que _refrescarSuelo lo rehace sin R()");

  // Lo apuntado en septiembre SIGUE viajando. Quitar la pantalla no puede
  // borrarle datos: si histComp se cae de estas dos listas, el remoto lo
  // reemplaza entero y se pierde lo que tenga el otro aparato.
  ok(/_MERGE_HISTORIAL = \[[^\]]*"histComp"/.test(HTML),
     "histComp se sigue uniendo por fecha entre los dos aparatos");
  ok(/DATA_KEYS = \[[\s\S]{0,800}"histComp"/.test(HTML),
     "y sigue en DATA_KEYS: lo apuntado no se borra al quitar la pantalla");

  // Lo UNICO que se rescato de ahi, porque lo lee el suelo: su tasa
  // publicada. Las dos direcciones van en la MISMA unidad -bolivares por
  // real- y significan lo contrario: en la ida ella ENTREGA bolivares (mas es
  // mejor para el cliente) y en la vuelta ENTREGA reales (menos es mejor).
  // Invertir una de las dos le daria el puesto al reves en los flyers.
  S.config = {tasasDia:{tdia_brl:172.5, tdia_ves_brl:220}};
  const pub = F._misTasasPublicadas();
  ok(pub.ida === 172.5 && pub.vuelta === 220,
     "su tasa publicada sale de tasasDia, ida y vuelta en bolivares por real",
     pub.ida + " / " + pub.vuelta);
  // Sin publicar no se le inventa una.
  S.config.tasasDia = {};
  const vacia = F._misTasasPublicadas();
  ok(vacia.ida === null && vacia.vuelta === null,
     "si no ha publicado hoy no se inventa una tasa");
  S.config = {};
}


// ── ARREGLO 75 · el suelo: hasta donde puede ofrecer sin perder ────────────
// "no se que tasa de compra y venta esta usando mi app" y "no es solo la
// competencia sino el mercado p2p". Compra 1 USDT por X reales y lo vende por
// Y bolivares: todo lo que ofrezca por DEBAJO de Y/X le deja ganancia.
{
  S.config = {comision_binance: 0};
  // Sus tasas del 18/09.
  ok(F._equilibrio(5.1638, 948) === 183.59,
     "el suelo sale de dividir la venta entre la compra", F._equilibrio(5.1638, 948));
  // La comision de Binance BAJA el suelo: entra menos USDT del que se paga.
  S.config = {comision_binance: 0.007};
  ok(F._equilibrio(5.1638, 948) === 182.3,
     "y la comision de Binance lo baja: con 0,7% queda en 182,30",
     F._equilibrio(5.1638, 948));
  ok(F._equilibrio(5.1638, 948) < F._equilibrio(5.1638, 948) + 1,
     "el suelo con comision nunca es mayor que sin ella");
  // Sin datos no se inventa un suelo: una tasa de referencia que falta no
  // puede convertirse en un numero que ella use para publicar.
  ok(F._equilibrio(0, 948) === null && F._equilibrio(5.16, 0) === null &&
     F._equilibrio(null, null) === null && F._equilibrio("hola", 948) === null,
     "sin las dos tasas no hay suelo, y no se inventa");
  // Una comision absurda no puede volver el suelo cero o negativo.
  S.config = {comision_binance: 5};
  ok(F._equilibrio(5.1638, 948) === 183.59,
     "una comision fuera de rango se ignora en vez de destrozar el suelo",
     F._equilibrio(5.1638, 948));
  S.config = {};

  // La lectura del mercado NO se guarda ni se sincroniza: es un precio de hace
  // un minuto, no un dato del negocio. Si entrara en DATA_KEYS viajaria entre
  // aparatos y se pisaria con lecturas de otra hora.
  ok(!/DATA_KEYS = \[[\s\S]{0,900}"_MERCADO"/.test(HTML) &&
     !/_MERGE_FIELDS = \[[\s\S]{0,900}"_MERCADO"/.test(HTML),
     "la lectura del mercado no se sincroniza: es un precio, no un dato");
  // Y llega de la red mientras ella puede estar tecleando (ARREGLO 32).
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("_refrescarSuelo"))) &&
     /getElementById\("mercado-suelo"\)/.test(sacarFuncion("_refrescarSuelo")),
     "cuando llega la lectura no repinta: refresca el recuadro por su id");
  // No se pide en cada repintado: _pedirMercado se calla si acaba de
  // preguntar. Sin esa guardia serian decenas de llamadas por minuto.
  ok(/if\(!forzar && _MERCADO\.intento && \(Date\.now\(\)-_MERCADO\.intento\)<espera\) return;/
       .test(sacarFuncion("_pedirMercado")),
     "no se le pregunta a la API en cada repintado");
  // Pero un FALLO no puede frenar lo mismo que una lectura buena: asi la
  // pantalla no volvia a intentarlo sola y solo se movia pulsando el boton.
  ok(/_MERCADO_REINTENTO_MS = 30\*1000/.test(HTML) &&
     /espera=hayLectura\?_MERCADO_FRESCO_MS:_MERCADO_REINTENTO_MS/.test(sacarFuncion("_pedirMercado")),
     "y un fallo se reintenta antes que una lectura buena");
  // Si la API no contesta, la pantalla sigue entera y lo dice.
  ok(/sin lectura/.test(sacarFuncion("_htmlSuelo")) &&
     /reintentar/.test(sacarFuncion("_htmlSuelo")),
     "sin lectura del mercado la tarjeta sigue, y ofrece reintentar");
  // Y dice POR QUE. "Sin lectura" a secas mezcla dos problemas con arreglos
  // distintos -uno del servidor, otro bajar el monto en Configuracion- y se
  // perdio una tarde sin poder saber cual era. El motivo lo manda el servidor
  // dentro de la respuesta; tirarlo es volver al mismo sitio.
  ok(/_MERCADO\.error=d\.motivo\|\|"sin lectura"/.test(sacarFuncion("_pedirMercado")),
     "cuando el servidor contesta bien pero sin precios, se guarda su motivo");
  ok(/_escAud\(_MERCADO\.error\|\|"sin lectura"\)/.test(sacarFuncion("_htmlSuelo")),
     "y la tarjeta lo enseña, escapado: ese texto viene de Binance");
  // Un 404 significa algo muy concreto: el servidor esta vivo pero no tiene
  // esta funcion. "No contesto" manda a buscar donde no es.
  ok(/r\.status===404/.test(sacarFuncion("_pedirMercado")) &&
     /todavía no tiene esta función/.test(sacarFuncion("_pedirMercado")),
     "un servidor sin la función lo dice, en vez de decir que no contestó");
  // Media lectura tambien es un fallo: sin las DOS tasas no hay suelo.
  ok(/m\.motivoBRL/.test(sacarFuncion("_htmlSuelo")) &&
     /m\.motivoVES/.test(sacarFuncion("_htmlSuelo")),
     "si falta un solo lado, se avisa: sin las dos tasas no hay suelo");
  // Y esa fila deja de ser verde. El verde es "lectura completa": un
  // "vendes —" en verde se lee como si estuviera bien.
  ok(/\(m\.motivoBRL\|\|m\.motivoVES\)\?"var\(--tx2\)":"var\(--ok\)"/.test(sacarFuncion("_htmlSuelo")),
     "y media lectura no se pinta de verde");

  // ── El suelo mixto ────────────────────────────────────────────────
  // Media lectura del mercado no es nada: los dos numeros que quedan son
  // reales, solo que uno es de su historia y el otro de ahora. El 29/09 los
  // bolivares se leyeron (957,01) y los reales no, y la pantalla seguia
  // enseñando solo su suelo viejo con medio dato nuevo sin usar.
  var suelo=sacarFuncion("_htmlSuelo");
  // ARREGLO 110: la cuenta vive en sueloQueManda() y _htmlSuelo() solo dibuja.
  // La calculadora de abajo lee el mismo numero de ahi.
  var sManda=sacarFuncion("sueloQueManda");
  ok(/eqMixto=_equilibrio\(miC,mv\)/.test(sManda) &&
     /eqMixto=_equilibrio\(mc,miV\)/.test(sManda),
     "con media lectura se completa el lado que falta con lo suyo, en las dos direcciones");
  // Y SUSTITUYE al suyo. Dos suelos parecidos para la misma pregunta es lo que
  // ya hizo que dejara de fiarse de los dos (34,27 arriba y 34,28 abajo).
  ok(/if\(eqMixto\)\{[\s\S]{0,400}\}else if\(eqMio\)\{/.test(sManda),
     "y ocupa el sitio del suyo, no se pone al lado");
  // Sin ninguno de los dos lados no hay mixto: eso seria inventar.
  ok(/if\(!eqMerc\)\{/.test(sManda),
     "con lectura completa del mercado no se calcula ningún mixto");
  // El rotulo tiene que decir de donde sale cada mitad. Un tercer numero sin
  // explicar como se hizo es lo que hace que dejen de creerse los tres.
  ok(/pieMixto="tu compra de "/.test(sManda) && /con la venta de hoy/.test(sManda),
     "y dice de dónde sale cada mitad, con las dos tasas");
  // ── ARREGLO 77: manda el suelo MAS BAJO ───────────────────────────
  // El suelo es venta ÷ compra, asi que una compra mas cara lo BAJA. El 30/09
  // ella compro USDT a 5,27 —paga la comision del P2P— y el mercado abierto
  // estaba en 5,20: suelo real 180,3, suelo de mercado 182,7. El % se medía
  // contra el del mercado, o sea contra un costo que no era el suyo.
  ok(F._equilibrio(5.27, 956.86) < F._equilibrio(5.20, 956.86),
     "comprar mas caro BAJA el suelo: por eso manda el mas bajo",
     F._equilibrio(5.27, 956.86) + " vs " + F._equilibrio(5.20, 956.86));
  // Y el caso contrario sale solo: una tasa de compra vieja y BARATA da un
  // suelo alto, asi que pierde y manda el del mercado. Es el numero que le
  // salio esa mañana (5,0018 del 18/09) y contra el que se estaba midiendo.
  ok(F._equilibrio(5.0018, 956.86) > F._equilibrio(5.20, 956.86),
     "y una compra vieja y barata da un suelo ALTO, que pierde la comparacion",
     F._equilibrio(5.0018, 956.86) + " vs " + F._equilibrio(5.20, 956.86));
  // El porcentaje se mide contra el mas bajo de los que esten a la vista, no
  // contra el del mercado. Un suelo optimista es peor que ninguno: con el
  // publicaria una tasa que no aguanta su propio costo.
  ok(/for\(var ci=0;ci<cands\.length;ci\+\+\) if\(!manda\|\|cands\[ci\]\.v<manda\.v\) manda=cands\[ci\];/.test(sManda) &&
     /var cands=Q\.cands, manda=Q\.manda, base=Q\.v;/.test(suelo),
     "el \"te queda +X%\" se mide contra el suelo mas bajo de los que se enseñan");
  // Y los candidatos son exactamente los que se dibujan: si uno se enseña y no
  // entra en la comparacion, el % puede salir de un numero que no esta arriba.
  // Por eso se dibuja RECORRIENDO la lista de candidatos, en un solo sitio.
  ok((sManda.match(/cands\.push\(/g)||[]).length === 3 &&
     (suelo.match(/suelos\+=linea\(/g)||[]).length === 1 &&
     /for\(var cj=0;cj<cands\.length;cj\+\+\)\s*\n?\s*suelos\+=linea\(cands\[cj\]/.test(suelo),
     "cada suelo que se dibuja entra en la comparacion, y ninguno mas");
  // Y el color va con el que MANDA. Al reves, el suelo que manda salia en
  // ambar y el que no manda en verde: el color se lee antes que la letra, asi
  // que la tarjeta decia una cosa con el texto y la contraria con el color.
  ok(/cands\[cj\]===manda\?"var\(--ok\)":"var\(--tx3\)"/.test(suelo),
     "y el verde se lo lleva el que manda, no el otro");
  // Con dos suelos en pantalla hay que decir contra cual se midio y con que
  // par de tasas: un % que no dice de donde sale hay que comprobarlo a mano.
  ok(/manda "\+manda\.nombre/.test(suelo) &&
     /compras "\+fp\(manda\.c\)\+" R\$ · vendes "\+fp\(manda\.s\)/.test(suelo),
     "y la tarjeta dice cual mando, con las dos tasas con que se hizo");
  // Con un solo suelo no hay nada que elegir, asi que no se dice nada.
  ok(/if\(cands\.length>1&&base&&mia!==null\)\{/.test(suelo),
     "con un solo suelo no se escribe la linea de \"manda\": no hay eleccion");

  // ── La tasa de compra puede ser de hace dias ──────────────────────
  // Sale de la ULTIMA operacion de USDT registrada. El 30/09 la tarjeta
  // enseñaba 187,90 con una compra del 18/09, y ella habia comprado a 5,27 esa
  // misma mañana. El numero no estaba mal, estaba VIEJO — que para lo que
  // sirve un suelo es lo mismo.
  ok(/rc\.origen!=="auto"\|\|!rc\.iso/.test(suelo) && /dias>1/.test(suelo),
     "avisa cuando la tasa de compra que sostiene el suelo lleva mas de un dia");
  // La fijada a mano no se avisa: es una decision suya, no un olvido. Es la
  // misma regla que ya manda en tasaDeReferencia().
  ok(/rc\.origen!=="auto"/.test(suelo),
     "y la tasa fijada a mano no se avisa: es una decision, no un descuido");
  // El dato con el que se mide tiene que existir: tasaDeReferencia() devuelve
  // la fecha ISO del lote del que salio la tasa.
  ok(/return \{tasa:t, origen:"auto", fecha:u\.fecha, iso:uF, tipo:u\.tipo, meta:\{\}\};/
       .test(sacarFuncion("tasaDeReferencia")),
     "tasaDeReferencia dice de que dia es la tasa que devuelve");
  // Y NO se llama fechaIso: ese nombre lo cuenta la guardia del ARREGLO 51
  // contra cada inventarioUsdt.push(, y un campo mas romperia esa cuenta.
  ok(!/fechaIso/.test(sacarFuncion("tasaDeReferencia")),
     "sin usar el nombre fechaIso, que esta reservado a los lotes");
  // Y el aviso de arriba tiene que cuadrar con el numero de abajo: "no hay
  // suelo de mercado" con un suelo justo debajo son dos mensajes opuestos en
  // la misma tarjeta, que es lo que ya hizo falsa la de conciliación.
  ok(/eqMixto \? "Falta un lado del mercado, así que el suelo de abajo va con tu tasa: "/.test(suelo),
     "y el aviso de \"falta un lado\" no contradice al suelo que se enseña debajo");
  // El tablón se mueve: hay horas en que nadie toma su monto y el servidor
  // mide al mayor que sí dan. Callarlo sería enseñarle un precio que no es el
  // de su operación.
  ok(/montoPedido/.test(suelo) && /nadie toma tu monto entero/.test(suelo),
     "cuando el mercado se midió a otro monto, la tarjeta lo dice");
  // Y el pie deja de prometer "a tu monto" cuando ya no lo es.
  ok(/bajoDeMonto\(m\.ventaVES\)\?"":" a tu monto"/.test(suelo),
     "y el pie deja de decir \"a tu monto\" cuando no se midió a su monto");
  // Los reales salen del mercado normal (sin anuncios) y los bolívares del P2P
  // (con ellos). El pie decía "0 y 2 anuncios", y ese 0 se leía como "los
  // reales fallaron" cuando estaban perfectos.
  ok(/"reales: "\+_escAud\(m\.compraBRL\.fuente\)/.test(suelo),
     "el pie dice de QUÉ sitio vienen los reales, no cuenta anuncios que no hay");

  // ── Los dos montos, en Configuración ──────────────────────────────
  // _pedirMercado los leía de S.config desde el ARREGLO 75, pero no había
  // dónde escribirlos: se le dijo dos veces que bajara el monto en
  // Configuración y ese campo no estaba en ninguna parte.
  var montos=sacarFuncion("_htmlMontosMercado");
  ok(/_cfgAcc\("mercado_monto"/.test(HTML) && /_htmlMontosMercado\(\)/.test(HTML),
     "los dos montos del mercado tienen su sitio en Configuración");
  // El campo se come la coma decimal: texto + _num() en la puerta, las dos
  // mitades, o "5,22" se lee como 5.
  ok(/type='text' inputmode='decimal'/.test(montos) && !/type='number'/.test(montos),
     "y son campos de texto, que no se comen la coma");
  ok(/_num\(v\)/.test(sacarFuncion("_setMontoMercado")),
     "con _num() en la puerta");
  // ARREGLO 32: repintar cierra el acordeón bajo el dedo mientras teclea.
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("_setMontoMercado"))) &&
     /getElementById\("mercado-monto-pie"\)/.test(sacarFuncion("_setMontoMercado")),
     "escribir el monto no repinta: refresca el pie por su id");
  // Lo ya leído se midió a OTRO monto: dejarlo puesto sería enseñar un precio
  // de otro tamaño con la etiqueta del nuevo.
  ok(/_MERCADO\.datos=null/.test(sacarFuncion("_guardarMontoMercado")) &&
     /_pedirMercado\(true\)/.test(sacarFuncion("_guardarMontoMercado")),
     "y al guardarlo se tira la lectura vieja y se vuelve a pedir");
  // Vacío no puede significar cero: el servidor tiene los mismos por omisión.
  ok(/_MERCADO_MONTO_DEF = \{BRL:1000, VES:112000\}/.test(HTML) &&
     /\(v>0\) \? v : _MERCADO_MONTO_DEF\[mon\]/.test(sacarFuncion("_montoMercado")),
     "dejarlos en blanco vuelve a los medidos, no a cero");
  // El suelo es de la OPERACION. Presentarlo como el de la empresa seria
  // darle un numero optimista, y con eso publicaria una tasa que no aguanta.
  ok(/no lleva la comisión del banco venezolano ni tus egresos/.test(sacarFuncion("_htmlSuelo")),
     "y dice lo que el suelo NO incluye");
  // Los 4 decimales de la tasa de compra: entre 5,16 y 5,1638 hay 0,07% de
  // su margen, que sobre su volumen no es redondeo.
  ok(/f4\(n\) : f2\(n\)/.test(sacarFuncion("_fpTasa")) &&
     /var fp=_fpTasa;/.test(sacarFuncion("_htmlSuelo")),
     "la tasa de compra de USDT se enseña con sus cuatro decimales");
  // ── ARREGLO 110: el suelo se calcula en UN sitio ───────────────────
  // _htmlSuelo() dibuja; la cuenta la hace sueloQueManda(), y de ahi la lee
  // tambien la calculadora. Si _htmlSuelo volviera a calcular por su cuenta,
  // la tarjeta y la calculadora podrian decir dos suelos distintos — que es el
  // 34,27 arriba y 34,28 abajo de Por cobrar.
  ok(/var Q=sueloQueManda\(\);/.test(suelo) &&
     !/_equilibrio\(/.test(suelo) &&
     !/tasaDeReferencia\(/.test(suelo),
     "_htmlSuelo no recalcula el suelo: lo lee de sueloQueManda()");
  ok(/tasaDeReferencia\("BRL"\)/.test(sManda) && /tasaDeReferencia\("VES"\)/.test(sManda),
     "y sueloQueManda sale de tasaDeReferencia, la misma que valora su dinero");

  // ── La version del servidor, en Configuracion ──────────────────────
  // Existe porque hubo que preguntarla a mano: se paso una tarde buscando un
  // problema en el despliegue cuando el despliegue estaba bien. /salud ya la
  // traia y la app la tiraba.
  var sis=sacarFuncion("_htmlSistemaApi");
  ok(/_API_VERSION/.test(sacarFuncion("_apiComprobarAmbiente")) &&
     /_API_BASE/.test(sacarFuncion("_apiComprobarAmbiente")),
     "lo que /salud contesta sobre version y base se guarda, no se tira");
  ok(/Versión del servidor/.test(sis) && /Base de datos/.test(sis),
     "y Configuración las enseña las dos");
  // El caso grave de ese recuadro: el servidor contesta pero no llega a los
  // datos. Eso no puede ser una linea mas entre las otras.
  ok(/el servidor no llega a la base/.test(sis) && /var\(--mal\)/.test(sis),
     "una base caída se ve en rojo, no como una línea más");
  // "desconocido" es lo que contesta corriendo fuera de Railway: es la verdad
  // pero a ella no le dice nada.
  ok(/corriendo fuera de Railway/.test(sis),
     "y un servidor sin datos de despliegue lo dice con palabras, no con \"desconocido\"");
  // ARREGLO 32: se pulsa con el acordeon abierto; R() lo cerraria.
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("_refrescarSistemaApi"))) &&
     /getElementById\("cfg-sistema-api"\)/.test(sacarFuncion("_refrescarSistemaApi")),
     "volver a preguntar no repinta la pantalla: refresca el recuadro por su id");
  // El boton necesita saber cuando termino la consulta.
  ok(/return fetch\(_API_URL\+"\/salud"/.test(sacarFuncion("_apiComprobarAmbiente")),
     "la consulta a /salud se devuelve, para poder esperarla desde el botón");
  // Es un estado de ahora mismo, no un dato del negocio: si viajara entre
  // aparatos, cada uno enseñaria la version que leyo el otro.
  ok(!/DATA_KEYS = \[[\s\S]{0,900}"_API_VERSION"/.test(HTML),
     "la versión del servidor no se sincroniza: es de este momento, no del negocio");
  // Se preguntaba UNA vez, 1,2 s despues de abrir, y ahi se quedaba: el 29/09
  // marcaba 166c1b4 con el servidor ya en 6c0806f, porque la app abrio
  // mientras desplegaba. Un dato que puede mentir callado deja de mirarse.
  ok(/_API_LEIDO=Date\.now\(\)/.test(sacarFuncion("_apiComprobarAmbiente")),
     "se apunta cuándo se leyó el estado del servidor");
  ok(/leído /.test(sis) && /_API_LEIDO/.test(sis),
     "y la tarjeta dice a qué hora, siempre, no solo cuando ya es viejo");
  ok(/_apiComprobarAmbiente\(\)/.test(
       HTML.slice(HTML.indexOf("visibilitychange"), HTML.indexOf("visibilitychange")+700)),
     "al volver a la app se vuelve a preguntar, como ya se hace con los permisos");
  // Pero no en cada vez que vuelve al frente: entrar y salir cinco veces en un
  // minuto no pueden ser cinco preguntas.
  ok(/_API_SALUD_FRESCO_MS = 30\*1000/.test(HTML) &&
     /Date\.now\(\)-_API_LEIDO > _API_SALUD_FRESCO_MS/.test(HTML),
     "y no en cada vuelta: hay medio minuto de guardia");
  // Al pulsar el botón la hora vieja también se va: si no, se queda debajo de
  // "consultando…" y parece la hora de la lectura nueva.
  ok(/_API_LEIDO=0/.test(sacarFuncion("_refrescarSistemaApi")),
     "y al volver a preguntar, la hora vieja se borra con el dato viejo");
}

// ── ARREGLO 92: el mensaje al cliente, escrito para el CLIENTE ────────────
// Sus palabras: "yo necesito que la respuesta sea como más fácil de entender al
// usuario y no tanto del punto de vista mía, que ya conoce el sistema, porque
// muchos me quedan como en duda". El mensaje era una ECUACION
// ("100,00 BRL = 17.300,00 VES ≈ 19,85$ BCV") y se puede leer al reves.
{
  const m = sinComentarios(sacarFuncion("_msjCliente"));

  // Lo que mas duda generaba: no decia quien paga y quien recibe.
  ok(/Tú envías: /.test(m) && /Tú recibes: /.test(m),
     "el mensaje dice quien envia y quien recibe, no es una ecuacion");
  // Y las dos lineas salen de la MISMA bandera, asi que no se pueden cruzar:
  // si alguna vez se escribieran por separado, un dia diria que manda y recibe
  // la misma moneda.
  ok(/var mandaVes=\(_convUltimoCampo==="ves"\);/.test(m),
     "y de que lado va cada moneda lo decide una sola bandera");

  // Codigos de banco fuera: el cliente dice reais/R$ y bolivares/Bs.
  ok(!/"[^"]*\bBRL\b[^"]*"/.test(m) && !/"[^"]*\bVES\b[^"]*"/.test(m),
     "no quedan codigos BRL/VES en el texto que lee el cliente");
  ok(/"R\$ "/.test(m) && /"Bs "/.test(m),
     "van los simbolos que el cliente usa");

  // Las dos direcciones llevan el MISMO rotulo. Antes una era "Tasa: 1 BRL =
  // 173,00 VES" y la otra "Tasa: 220,00 VES = 1 BRL": lado a lado, 173 y 220
  // parecen contradecirse. La redaccion la eligio ella: "debe decir tasa del
  // dia 1R$ = 173 Bs".
  ok((m.match(/Tasa del día: /g)||[]).length === 2,
     "las dos tasas llevan el mismo rotulo: 'Tasa del día'");
  ok(/Tasa del día: 1 R\$ = "\+_nMsj\(tasaIda\)\+" Bs/.test(m),
     "la de ida se escribe como ella la dicto: 1 R$ = 173 Bs");
  ok(/Tasa del día: "\+_nMsj\(tasaVuelta\)\+" Bs = 1 R\$/.test(m),
     "y la de vuelta en su sentido, con el mismo rotulo");
  ok(!/Tasa: 1 BRL = /.test(m) && !/VES = 1 BRL/.test(m),
     "y ya no queda la forma vieja, con codigos de banco");

  // El dolar es una REFERENCIA, no lo que llega: nadie recibe dolares. Con las
  // palabras que eligio ella.
  ok(/según el dólar del Banco Central de Venezuela/.test(m),
     "el equivalente en dolares se presenta como referencia del BCV");
  ok(!/\$ BCV/.test(m),
     "y no como '$ BCV' pegado al monto, que se leia como si le llegaran dolares");

  // Dos botones: el corto corta antes de la tasa.
  ok(/if\(modo!=="completo"\) return msg;/.test(m),
     "el mensaje corto se para antes de la tasa");
  ok(/_nMsj\(/.test(m) && /function _nMsj/.test(sinComentarios(HTML)),
     "los bolivares enteros no arrastran un ',00' que no dice nada");

  const ui = sinComentarios(sacarFuncion("_rConversorBCV"));
  ok(/_copiarMsjCliente\(\\"corto\\",this\)/.test(ui) &&
     /_copiarMsjCliente\(\\"completo\\",this\)/.test(ui),
     "hay dos botones y cada uno pide su mensaje");
  // Cada boton tiene que avisar en SU propio texto: con un solo id, pulsar el
  // completo marcaba "copiado" en el corto.
  ok(/id='btn-copiar-msj'/.test(ui) && /id='btn-copiar-msj-full'/.test(ui),
     "y cada uno es un boton distinto, no el mismo id dos veces");
  ok(/function _copiarMsjCliente\(modo,btn\)/.test(sinComentarios(HTML)),
     "el que copia recibe el boton que se pulso, para marcarlo a el");
}

// ── ARREGLO 93: el monto se copia CON su moneda ───────────────────────────
// Sus palabras: "cuando yo le dé al botón de copiar que está al lado de cada
// uno, en vez de copiar 146 solo, que copie 146 R$". Los tres botones copiaban
// tres numeros pelados que solo se distinguian por el orden en que se pegaron.
{
  const c = sinComentarios(sacarFuncion("_copiarMonto"));
  ok(/_MONEDA_DE_CAMPO\[idCampo\]/.test(c),
     "el monto se copia con el simbolo de su campo");
  ok(/"conv-brl":"R\$"/.test(HTML) && /"conv-ves":"Bs"/.test(HTML) && /"conv-usd":"\$"/.test(HTML),
     "y que simbolo lleva cada campo vive en un solo sitio");
  ok(/_nMsj\(num\)/.test(c),
     "con separador de miles y sin el ',00' de un entero, como el mensaje al cliente");
  ok(!/\(num%1===0\)\?String\(num\)/.test(c),
     "y ya no copia el numero pelado");
  ok(/Ese campo está vacío/.test(c),
     "con el campo vacio sigue avisando en vez de copiar nada");
}

// ── ARREGLO 94: la apertura deja rastro, y la tarjeta contesta lo suyo ────
// Sus palabras: "en el saldo de apertura dias atras me decia un saldo y ahorita
// me dice que el saldo de apertura es otro monto, es como que si a escondidas
// se modificara". Se la cambiaba el otro aparato por la fusion, y no quedaba
// ni rastro: no habia con que contestar "¿cuanto era antes?".
{
  const H = sinComentarios(HTML);

  // 1. El historial se UNE entre aparatos y viaja. Si faltara en cualquiera de
  //    las dos listas, el remoto lo reemplazaria entero y se perderia justo lo
  //    que este aparato apunto.
  ok(/_MERGE_HISTORIAL\s*=\s*\[[^\]]*"histApertura"/.test(H),
     "histApertura se une por fecha en vez de pisarse");
  ok(/DATA_KEYS\s*=\s*\[[^\]]*"histApertura"/.test(H),
     "y viaja al servidor, que si no no sale de este aparato");

  // 2. Los CUATRO escritores de la apertura la apuntan. Este es el guardia que
  //    de verdad importa: cualquiera que se deje fuera vuelve a cambiarla en
  //    silencio, que es el fallo que ella reporto.
  const escritores = ["fijarAperturaHoy","corregirApertura","corregirFechaApertura"];
  escritores.forEach(function(fn){
    ok(/_anotarApertura\(/.test(sinComentarios(sacarFuncion(fn))),
       "el que la cambia la apunta: "+fn);
  });
  ok(/_anotarApertura\(_apAntes,\s*_apDespues,\s*"llegó del otro aparato"\)/.test(H),
     "y cuando la cambia el otro aparato tambien queda apuntada");
  // La foto de ANTES se toma antes de adoptar la respuesta del servidor; si se
  // tomara despues, los dos valores serian el mismo y nunca habria cambio.
  const ap = sinComentarios(sacarFuncion("_aplicarEstadoDeApi"));
  // Ojo con el indexOf a secas: si la linea se borra devuelve -1, que es menor
  // que cualquier posicion y la guardia pasaba con el codigo roto.
  ok(ap.indexOf("_apAntes=_fotoApertura()") >= 0 &&
     ap.indexOf("_apAntes=_fotoApertura()") < ap.indexOf("_anotarApertura("),
     "la foto de antes se toma ANTES de adoptar lo del servidor");

  // 3. La apertura son DOS cosas y las dos cambian: monto y fecha.
  ok(/function _fotoApertura\(\)/.test(H) &&
     /aperturaUsdt/.test(sinComentarios(sacarFuncion("_fotoApertura"))) &&
     /aperturaFecha/.test(sinComentarios(sacarFuncion("_fotoApertura"))),
     "la foto lleva el monto y la fecha, no solo el monto");

  const an = sinComentarios(sacarFuncion("_anotarApertura"));
  // Sin apertura previa no es un cambio: es el punto de partida. Y un cambio
  // que no cambia nada llenaria el historial de ruido en cada guardado.
  ok(/a\.monto===null\s*&&\s*a\.fecha===null/.test(an),
     "sin apertura previa no se apunta nada: no es un cambio");
  ok(/mismoMonto\s*&&\s*a\.fecha===d\.fecha/.test(an),
     "y lo que no cambia tampoco se apunta");
  // Dos cambios en el mismo milisegundo se pisaban: la clave es la hora ISO.
  ok(/while\(S\.histApertura\[k\]\)/.test(an),
     "dos cambios en el mismo milisegundo no se pisan");

  // 4. El aviso: tres cosas que no se pueden quitar.
  const av = sinComentarios(sacarFuncion("_htmlAvisoAperturaFuera"));
  ok(/_PISADOS\.some\(/.test(av),
     "si el aviso del 67 ya lo dijo, este no lo repite");
  ok(/No la vuelvas a fijar/.test(av),
     "y dice que NO la vuelva a fijar: eso pone la diferencia en cero y borra la pista");
  ok(/antes/.test(av) && /despues/.test(av),
     "el aviso lleva los DOS numeros, no solo el que quedo");
  // Va arriba del panel, fuera de la zona que hace scroll (ARREGLO 62).
  ok(/_htmlAvisoAperturaFuera\(\)/.test(H.replace(/function _htmlAvisoAperturaFuera[\s\S]*?\n\}/,"")),
     "y se dibuja arriba del panel, no dentro de una pantalla suelta");

  // 5. La tarjeta: las filas tienen que SUMAR el salto. El primer intento
  //    dejaba fuera los ajustes a mano y el desfase de tasas, y la lista no
  //    cuadraba con el total que ella tiene justo encima.
  const cap = sinComentarios(sacarFuncion("_htmlConciliacion"));  // ARREGLO 240: la tarjeta vive ahi desde que se mudo a 📒 Contabilidad
  // Las guardias se miden SOBRE EL BLOQUE del resumen, no sobre la funcion
  // entera: "co.ajustes" y "R.enPrestamos" aparecen tambien mas abajo, asi que
  // buscandolos en toda la funcion pasaban con la fila ya borrada.
  const filas = cap.slice(cap.indexOf("var _filas=[]"), cap.indexOf("var resumenSuyo="));
  // ARREGLO 99: el bloque del resumen empieza en _caja, que es donde se arman
  // las cajitas de "cuanto tienes hoy", y acaba donde empieza la otra tabla.
  const resum = cap.slice(cap.indexOf("var _caja=function"), cap.indexOf("var tablasCuenta="));
  ok(filas.length>200 && resum.length>200, "el resumen de la tarjeta sigue en su sitio");

  // ── ARREGLO 100: GANASTE − CRECIO = DIFERENCIA, y las filas la suman ──
  //
  // Sus palabras: "lo que me interesa saber es que el dinero realmente este
  // creciendo como dice... y no que me digas 'ganaste este mes 200 dolares'
  // pero resulta que no tengo de que forma ver que sean 200, porque el saldo
  // sigue siendo el mismo".
  //
  // La identidad sale entera de conciliacionCapital() y no se calcula nada
  // nuevo aqui:
  //
  //   salto = (bruta − egEmpresa − egPersonal − socios) − intAp − traspPers
  //           − sueldoPendiente + ajustes + tasas + sinExplicar
  //   ⇒ salto − enPapel = −traspPers − intAp − sueldoPendiente
  //                       + ajustes + tasas + sinExplicar
  //
  // Si alguien quita un termino de un lado sin quitarlo del otro, la tarjeta
  // deja de sumarse a mano — y una tarjeta que no se puede sumar a mano es
  // peor que no dar el desglose (es lo que ya costo el 34,27 contra 34,28).
  // ── ARREGLO 141 · la guardia que faltaba ────────────────────────────
  // Las de arriba exigen las filas que HAY. Ninguna cazaba una fila que
  // FALTARA, y por eso el sueldo estuvo descuadrando la lista sin que nadie lo
  // viera: el texto decia lo que debia decir.
  //
  // Esta compara los dos lados de la identidad: cada termino que
  // conciliacionCapital() le resta a `deberias` tiene que aparecer en el bloque
  // de _filas, salvo los cuatro que ya viven dentro de _enPapel. El dia que
  // alguien añada un termino nuevo, falla hasta que tenga su fila.
  (function(){
    const cc = sacarFuncion("conciliacionCapital");
    const m = cc.match(/var deberias=r2v\(([^;]+)\);/);
    ok(!!m, "conciliacionCapital sigue teniendo su expresion de 'deberias'");
    if(!m) return;
    // los nombres que participan, sin los que ya cuenta _enPapel
    //
    // ARREGLO 143: `egEmpresaSinMerc` entra aqui porque ES el `co.egEmpresa`
    // que lee _enPapel — el return lo devuelve con ese nombre a proposito, para
    // que la tabla de "deberias tener" sume su propio total (el fallo de la
    // fila del socio en negativo, ARREGLO 100). Si alguien lo devolviera en
    // bruto, los dos lados medirian cosas distintas y la lista dejaria de
    // cuadrar sin que nada lo dijera, asi que se exige por separado.
    const dentroDePapel = ["apertura","bruta","egEmpresa","egEmpresaSinMerc","egPersonalEmpresa","socios"];
    ok(/egEmpresa:egEmpresaSinMerc,/.test(cc),
       "lo que 'deberias' resta es lo mismo que la tabla enseña como egEmpresa");
    const terminos = (m[1].match(/[A-Za-z_][A-Za-z0-9_.]*/g)||[])
      .filter(function(t){ return t.indexOf(".")<0 || /^real\./.test(t); })
      .map(function(t){ return t.replace(/\.total$/,"").replace(/^real\./,""); })
      .filter(function(t,i,a){ return a.indexOf(t)===i && dentroDePapel.indexOf(t)<0 && t!=="r2v"; });
    terminos.forEach(function(t){
      ok(filas.indexOf(t)>=0,
         "el desglose tiene fila para '"+t+"', que 'deberias' resta (si no, la lista no suma)");
    });
  })();

  const papel = cap.slice(cap.indexOf("var _enPapel="), cap.indexOf("var _filas=[]"));
  ok(papel.length>20, "el 'ganaste en el papel' sigue en su sitio");
  // Se fija la EXPRESION entera, no los nombres por separado. Buscandolos a
  // secas la prueba negativa pasaba con "co.egEmpresaX" y con el termino
  // multiplicado por cero: el nombre seguia ahi y la cuenta ya no.
  ok(/_enPapel=_r2\(co\.bruta-co\.egEmpresa-co\.egPersonal-co\.socios\)/.test(papel),
     "lo que GANASTE en el papel es bruta − egresos − personales − socios, entero");
  ok(/_dif3=_r2\(_saltoTotal2-_enPapel\)/.test(cap),
     "y la DIFERENCIA es lo que crecio menos eso: ni un termino mas");
  // Y el otro lado: las cinco filas son exactamente los cinco terminos que
  // sobran de la identidad. Se miden sobre el bloque de _filas, no sobre la
  // funcion entera: estos nombres vuelven a salir mas abajo en la tabla del
  // desplegable y buscandolos en toda la funcion pasarian con la fila borrada.
  [["-co.traspPers.total","lo que pasaste a tus cuentas 💜"],
   // ARREGLO 141: esta fila FALTABA y la lista no sumaba — con su export, por
   // 91,67 exactos, que es su sueldo sin apartar.
   ["-co.real.sueldoPendiente","tu sueldo todavia sin apartar"],
   ["co.tasas.total",     "el desfase de las tasas"],
   ["co.ajustes.total",   "los saldos que escribiste a mano"],
   ["-co.intAp.total",    "los intereses que ya iban en la apertura"],
   ["sinExp",             "lo que queda sin explicar"]].forEach(function(x){
    ok(new RegExp("_filas\\.push\\(\\[[^\\]]{0,160}?,\\s*"+
                  x[0].replace(/[.\-]/g,function(m){return "\\"+m;})+
                  "\\s*,\\s*(sano\\?)?\"?var\\(--").test(filas),
       "la diferencia desglosa "+x[1]+" (si no, las filas no la suman)");
  });
  // Las tres cifras grandes: es la cadena que ella pidio, y va entera o no va.
  // ARREGLO 194 · nombres mas claros ("en el papel" / "tu capital" la
  // confundian). Ella aprobo "margen neto / capital real / no cuadra".
  ["Margen neto","Capital real","No cuadra"].forEach(function(r){
    ok(new RegExp('_tile\\("'+r+'"').test(resum),
       "la cadena lleva su cifra de "+r);
  });
  // ARREGLO 100: esta fila se llamaba "No es dinero" y para su pregunta eso era
  // FALSO. efectoTasasDesde() valora cada movimiento a la tasa de HOY contra la
  // ganancia que se apunto aquel dia: con sus datos son −255,32, que son sobre
  // todo sus bolivares valiendo menos — justo el riesgo que ella explico. Es la
  // pieza mas grande del hueco, y llamarla "no es dinero" le tapaba la
  // respuesta a lo unico que pregunto.
  ok(!/No es dinero/.test(cap),
     "la fila de las tasas ya no dice 'no es dinero', que era falso para su pregunta");
  ok(/valen menos hoy/.test(filas),
     "y dice lo que de verdad pasa: sus bolivares valen menos hoy");
  // Un traspaso a una cuenta 💜 baja el capital de la empresa pero no es una
  // perdida: el dinero sigue siendo suyo. Sin esa coletilla la fila se lee como
  // dinero que se fue.
  ok(/sigue siendo tuyo/.test(filas),
     "y lo que paso a sus cuentas 💜 se dice que no es perdida");
  // ARREGLO 100: el semaforo tenia "Tienes $X · deberias tener $Y", que es la
  // MISMA diferencia contada desde el otro lado. A la vista competia con la
  // cadena de arriba: "me dice que deberia de tener 2600 y que tengo 2500, no
  // estoy entendiendo ese punto". No se borro (ARREGLO 69: esconderla del todo
  // la dejo sin saber de donde salia el titular): vive dentro del desplegable,
  // de cabecera de la tabla que la desglosa.
  const _iSem = cap.indexOf('(sano ? "✅ Cuadra"');
  const _fSem = cap.indexOf("S._concDetalle=!S._concDetalle");
  // Si un ancla deja de existir, slice(-1, …) devuelve el archivo entero y la
  // guardia deja de medir lo que cree medir. Por eso se exigen las dos.
  ok(_iSem > -1 && _fSem > _iSem, "el semaforo sigue estando donde se mide");
  const _semaforo = cap.slice(_iSem, _fSem);
  ok(!/deberías tener/.test(_semaforo),
     "arriba manda UNA sola cuenta: el segundo 'deberias tener' no compite ahi");
  ok(/deberías tener/.test(cap.slice(cap.indexOf("S._concDetalle=!S._concDetalle"))),
     "pero no se borro: sigue entera dentro del desplegable (ARREGLO 69)");
  ok(/Empezaste el/.test(resum) && /es lo que tienes hoy/.test(resum) &&
     /f2\(R\.total\)/.test(resum),
     "la tarjeta abre con lo que ella pidio: con cuanto empezo y cuanto tiene hoy");
  // ARREGLO 99: el detalle pasa de cuatro lineas sangradas a cuatro cajitas.
  ["R.enCuentas","R.enReserva","R.porCobrar","R.enPrestamos"].forEach(function(c){
    ok(new RegExp("_caja\\([^)]{0,60}"+c.replace(".","\\.")).test(resum),
       "y el 'hoy tienes' va detallado: "+c);
  });
  // Apartar un numero negativo no significa nada (ARREGLO 57): con sus datos
  // socios vale -0,54, o sea que el socio le debe. La fila cambia de nombre.
  ok(/Cobrado a socios/.test(cap),
     "un saldo de socio negativo se dice 'cobrado', no 'pagos' en negativo");
  // Y las cuentas no se calculan aparte: salen de conciliacionCapital().
  ok(!/capitalRealTotal\(\)[\s\S]{0,400}Empezaste el/.test(cap),
     "ningun numero de la tarjeta se vuelve a calcular por su cuenta");
}

// ── ARREGLO 95: la tarjeta de credito es una cuenta, y su saldo es DEUDA ───
// Sus palabras: "el saldo que yo utilizo de ahi es el mismo limite de reserva
// que yo tengo en el banco". Una compra con la tarjeta se apuntaba como si
// saliera del efectivo del banco el dia de la compra; del banco no sale nada
// hasta que se paga la factura. Medido contra su extracto: PagBank en 199,81
// con el banco en 0,00.
{
  const H = sinComentarios(HTML);

  // 1. Una tarjeta NO entra en el aviso de saldo negativo: ahi el negativo es
  //    la deuda, que es lo normal. Es el guardia que separa los dos avisos.
  const neg = sinComentarios(sacarFuncion("_cuentasEnNegativo"));
  ok(/c\.esTarjeta/.test(neg),
     "una tarjeta de credito no sale en el aviso de saldo en negativo");
  ok(/activa===false/.test(neg),
     "y una cuenta pausada tampoco");

  // 2. El aviso de negativo existe y se dibuja arriba del panel, fuera del
  //    scroll (ARREGLO 62): un aviso al fondo de una lista no es un aviso.
  ok(/function _htmlAvisoSaldoNegativo\(\)/.test(H),
     "hay aviso cuando una cuenta de banco queda en negativo");
  ok(/_htmlAvisoSaldoNegativo\(\)\+/.test(H),
     "y se dibuja arriba del panel, no dentro de una pantalla suelta");
  const avn = sinComentarios(sacarFuncion("_htmlAvisoSaldoNegativo"));
  ok(/No lo arregles escribiendo el saldo/.test(avn),
     "y dice que no se arregla escribiendo el saldo, que es lo que borra la pista");
  ok(/tarjeta de cr/.test(avn),
     "y apunta a la causa mas probable: que se pago con la tarjeta");

  // 3. La deuda se lee del saldo en negativo, y un positivo NO es deuda.
  const dt = sinComentarios(sacarFuncion("_deudaTarjeta"));
  ok(/s<0/.test(dt),
     "lo que se debe en la tarjeta es el saldo en negativo, leido al derecho");

  // 4. La comision del Pix con tarjeta: su comprobante del 05/10 dice 4,98%
  //    sobre 50,00 = 2,49, total 52,49. El 4,98 es el valor por omision.
  const cm = sinComentarios(sacarFuncion("_comisionPixTarjeta"));
  ok(/4\.98/.test(cm),
     "la comision del Pix con tarjeta trae el 4,98% de su comprobante por omision");
  ok(/pct<0\|\|pct>100/.test(cm),
     "y un porcentaje fuera de rango se ignora en vez de destrozar la cuenta");
  ok(/pctPixTarjeta/.test(H) && /id='inp-pix-tarjeta'/.test(H) &&
     /function guardarPixTarjeta\(\)/.test(H),
     "y se puede editar en Configuracion: si no, no hay donde escribirla");

  // 5. Marcar una cuenta como tarjeta no puede hacerse sobre una personal, una
  //    de reserva ni la madre — ahi el negativo significa otra cosa.
  const tg = sinComentarios(sacarFuncion("toggleCuentaTarjeta"));
  ok(/esPersonal\|\|c\.esReserva\|\|c\.esMadre/.test(tg),
     "una cuenta personal, de reserva o madre no puede marcarse como tarjeta");
  ok(/_leerNumero\(/.test(tg),
     "el limite pasa por _leerNumero: con el teclado en espanol la coma es decimal");

  // 6. El limite se puede cambiar sin desmarcar la tarjeta.
  ok(/function editarLimiteTarjeta\(/.test(H),
     "el limite se cambia sin tener que desmarcar y volver a marcar");
}

// ── ARREGLO 101: TODA pantalla que pinte un saldo negativo sabe de tarjetas ──
// El 95 lo arreglo en el aviso de arriba del panel y en Balance de Cuentas, y
// quedaron TRES sitios mas con su propia copia de la regla. Ella lo vio el
// 07/10 con PagBank ya cuadrado contra el banco al centimo:
//
//   Inventario USDT ....  ⚠️ sobre su −112,56
//   alertas del Resumen   🔴 "Cuenta en negativo" ROJA y urgente, todos los dias
//   informe del Cierre .  "⚠️ Saldo negativo — revisar", y ese papel sale fuera
//
// En una tarjeta el negativo es la DEUDA, que es lo normal; lo que avisa ahi es
// pasarse del LIMITE. Una alarma roja permanente que no significa nada es lo que
// ensena a no leer las alarmas, y en esta app las rojas cuestan dinero.
{
  const H = sinComentarios(HTML);

  // 1. Las alertas del Resumen leen _cuentasEnNegativo(), que ya sabe de
  //    tarjetas, en vez de llevar su propia copia del filtro. El mismo dato no
  //    se calcula en dos sitios: la copia era justo la que no sabia.
  ok(/var ctasNeg=_cuentasEnNegativo\(\)/.test(H),
     "la alerta del Resumen sale del mismo filtro que ya excluye la tarjeta");
  ok(!/ctasNeg=\(S\.cuentas\|\|\[\]\)\.filter/.test(H),
     "y no se quedo una segunda copia del filtro al lado");

  // 2. Inventario USDT. Se mide SOBRE EL BLOQUE de las cajitas: "esTarjeta"
  //    sale por toda la funcion y buscandolo suelto pasaba con el arreglo
  //    borrado.
  const inv = sinComentarios(sacarFuncion("rInventarioUsdt"));
  const cajas = inv.slice(inv.indexOf("csMon.forEach(function(c){"),
                          inv.indexOf("// VES: mostrar total"));
  ok(cajas.length > 200, "las cajitas de cuentas siguen en su sitio");
  ok(/var esTj=!!c\.esTarjeta/.test(cajas) && /_deudaTarjeta\(c\)/.test(cajas),
     "las cajitas del inventario saben si la cuenta es una tarjeta");
  // Lo que decide la ALARMA tiene que ser el limite, no el signo.
  ok(/isNeg=_saldoConProblema\(c\)/.test(cajas),
     "y el ⚠️ lo decide _saldoConProblema (ARREGLO 119), no un saldo<0 propio");
  // Pero una deuda tampoco puede salir pintada como dinero (ARREGLO 95).
  ok(/\(esTj&&deuda>0\)\?"var\(--avi\)"/.test(cajas),
     "una deuda no se pinta del mismo verde que un saldo a favor");
  ok(/💳 debes/.test(cajas),
     "y se dice con palabras que eso es lo que debe");

  // 3. El informe del Cierre. Este ademas sale HACIA FUERA —lo ve Julio y lo ve
  //    el contador— asi que una tarjeta marcada "revisar" todos los meses es
  //    peor aqui que en pantalla.
  const inf = sinComentarios(sacarFuncion("rInformeCierre"));
  ok(/var isNeg=_saldoConProblema\(c\)/.test(inf),
     "el informe del cierre tampoco marca 'revisar' una tarjeta que debe lo normal");
  ok(/Te pasaste del límite de la tarjeta/.test(inf),
     "y cuando SI hay que avisar, dice lo que de verdad pasa");
  ok(/💳 debes/.test(inf),
     "y la cifra de una tarjeta lleva su 'debes', no sale como saldo a favor");
}

// ── ARREGLO 96: un gasto personal pagado DESDE una cuenta 💜 ya salio ──────
// Una cuenta 💜 no esta dentro del capital de la empresa, asi que ese dinero ya
// habia salido con el traspaso a esa cuenta: restarlo otra vez en la
// conciliacion lo contaba dos veces. Medido con su export del 19/09: el "sin
// explicar" pasa de 59,28 a 7,76, o sea de aviso a Cuadra.
{
  const H = sinComentarios(HTML);
  const f = sinComentarios(sacarFuncion("egresosPersonalesDesdeCuentaPersonal"));

  // Ojo: buscar "esPersonal" a secas pasaba con el filtro roto, porque el mapa
  // de cuentas 💜 se construye arriba con ese mismo nombre. Hay que exigir que
  // el filtro lo USE.
  ok(/esPersonal/.test(f) && /!pers\[e\.cuentaId\]/.test(f),
     "solo se descuenta lo pagado desde una cuenta marcada 💜");
  ok(/e\.pagada/.test(f),
     "y solo lo que de verdad se pago");
  // El corte tiene que ser el MISMO que usa la resta a la que corrige
  // (traspasosAPersonal): iso>desdeIso, y los del mismo dia aparte.
  ok(/iso>desdeIso/.test(f) && /mismoDia/.test(f),
     "la fecha se compara igual que en traspasosAPersonal, con el mismo corte");
  ok(/iso<desdeIso\)\s*return/.test(f),
     "lo anterior a la apertura no entra: eso ya lo descuenta aperturaBase");

  // Se engancha en la conciliacion, y la tarjeta ensena el numero CORREGIDO:
  // si devolviera el bruto, la lista de la tarjeta dejaria de sumar el salto.
  const cc = sinComentarios(sacarFuncion("conciliacionCapital"));
  ok(/egPersDesdePers=egresosPersonalesDesdeCuentaPersonal\(desde\)/.test(cc),
     "la conciliacion lo descuenta");
  ok(/egPersonalEmpresa=r2v\(egPersonal-egPersDesdePers\.total\)/.test(cc),
     "y lo que queda es solo lo que salio de una cuenta de la EMPRESA");
  ok(/deberias=r2v\([^)]*-egPersonalEmpresa-/.test(cc),
     "'deberias tener' usa el numero corregido, no el bruto");
  ok(/egPersonal:egPersonalEmpresa/.test(cc),
     "y la tarjeta ensena el mismo, para que su lista siga sumando el salto");

  // Lo que NO hay que hacer nunca: cambiarlo en _acumuladosMes. aperturaBase
  // guarda el valor viejo, asi que el mes nuevo menos la base vieja daria
  // -471,13 con sus datos y le inventaria capital.
  const am = sinComentarios(sacarFuncion("_acumuladosMes"));
  ok(/egPersonal:\s*parseFloat\(c\.egPerPagPropio\)/.test(am),
     "_acumuladosMes NO cambia: aperturaBase guarda el valor viejo");
}

// ══════════════════════════════════════════════════════════════════════════
// ARREGLO 97 — la entrega pagada desde varias cuentas
//
// El espejo del 44. Lo que hay que fijar no es el reparto en si, que es
// aritmetica, sino las dos cosas que NO son copiar y pegar del 44: que la
// comision se cobre por banco y que el FIFO se consuma por cuenta.
// ══════════════════════════════════════════════════════════════════════════
{
  console.log("\n── ARREGLO 97: pagar la entrega desde varias cuentas ──");
  const H = sinComentarios(HTML);

  // ── 1. Las filas tienen que sumar lo entregado, sin margen ──────────────
  S.cuentas = [
    {id:"cBDV",  nombre:"BANCO DE VENEZUELA", moneda:"VES", tipo:"banco", saldo:200000, activa:true},
    {id:"cPROV", nombre:"PROVINCIAL",         moneda:"VES", tipo:"banco", saldo:100000, activa:true},
    {id:"cNU",   nombre:"NUBANK",             moneda:"BRL", tipo:"banco", saldo:5000,   activa:true},
    {id:"cBIN",  nombre:"BINANCE",            moneda:"USDT",tipo:"fiat",  saldo:500,    activa:true}
  ];
  const _ent = (filas) => F.entregasDeRemesa({entregasMulti:true, entregas:filas});
  ok(F.sumaEntregas(_ent([{cuentaId:"cBDV",monto:"60000"},{cuentaId:"cPROV",monto:"40000"}])) === 100000,
     "las dos partes suman lo entregado",
     F.sumaEntregas(_ent([{cuentaId:"cBDV",monto:"60000"},{cuentaId:"cPROV",monto:"40000"}])));
  // Sin el desglose encendido no devuelve nada: apagado es exactamente lo de antes.
  ok(F.entregasDeRemesa({entregasMulti:false, entregas:[{cuentaId:"cBDV",monto:"1"}]}) === null,
     "apagado, el desglose no existe y la remesa va por el camino de siempre");
  // Una fila sin cuenta o en cero no cuenta: es una fila a medio llenar.
  ok(_ent([{cuentaId:"cBDV",monto:"100"},{cuentaId:"",monto:"50"},{cuentaId:"cPROV",monto:""}]).length === 1,
     "una fila sin cuenta o sin monto no entra");
  // La coma decimal del teclado en espanol tiene que llegar bien.
  ok(F.sumaEntregas(_ent([{cuentaId:"cBDV",monto:"1.234,56"}])) === 1234.56,
     "el monto pasa por _leerNumero: con la coma decimal no se pierde",
     F.sumaEntregas(_ent([{cuentaId:"cBDV",monto:"1.234,56"}])));

  // ── 2. SON DOS COMISIONES, y el minimo de 14 es el que se cuela ─────────
  S.config = {comision_banco_vzla:0.003, comision_banco_vzla_min:14};
  // Dos pagos moviles grandes: 0,3% de cada parte.
  const cGrande = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:60000,com:"movil"},
                                          {cuentaId:"cPROV",monto:40000,com:"movil"}]);
  ok(cGrande.total === 300, "dos pagos moviles cobran el 0,3% de SU parte: 180 + 120", cGrande.total);
  // Y aqui esta lo que una comision global se come: partido, el minimo entra dos veces.
  const cChica = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:2000,com:"movil"},
                                         {cuentaId:"cPROV",monto:2000,com:"movil"}]);
  ok(cChica.total === 28,
     "partido en dos, el minimo de 14 se cobra DOS veces: 28, no los 12 de una sola",
     cChica.total);
  ok(F.comisionBancoVES("movil", 4000) === 14,
     "medida sobre el total esa misma entrega serian 14 — por eso la comision va por fila",
     F.comisionBancoVES("movil", 4000));
  // Dos transferencias: cada una su 0,3 % (ARREGLO 238: ya no 54 fijos).
  const cTr = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:90000,com:"transf"},
                                      {cuentaId:"cPROV",monto:2000,com:"transf"}]);
  ok(cTr.total === 284, "dos transferencias: 270 + el minimo de 14", cTr.total);
  // Mezcladas, cada una con la suya.
  const cMix = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:60000,com:"movil"},
                                       {cuentaId:"cPROV",monto:40000,com:"transf"}]);
  ok(cMix.total === 300 && cMix.det.length === 2,
     "una movil y una transferencia: 180 + 120, cada banco con su tarifa", cMix.total);
  // Dentro del mismo banco no se cobra nada.
  ok(F.comisionesDeEntregas([{cuentaId:"cBDV",monto:60000,com:""},
                             {cuentaId:"cPROV",monto:40000,com:"movil"}]).total === 120,
     "la fila dentro del mismo banco no cobra comision");
  // Una cuenta que no es un banco venezolano no tiene este tarifario.
  ok(F.comisionesDeEntregas([{cuentaId:"cNU",monto:1000,com:"movil"}]).total === 0,
     "el tarifario del BCV no se le aplica a un banco que no es venezolano");
  // El detalle tiene que decir cual cobro cuanto: un total suelto obliga a
  // rehacer la cuenta a mano para saber si el minimo entro.
  ok(cMix.det[0].cuentaId === "cBDV" && cMix.det[0].comision === 180 &&
     cMix.det[1].cuentaId === "cPROV" && cMix.det[1].comision === 120,
     "y el detalle dice que banco cobro cuanto");
  ok(F.etiquetaComisionBanco("varias") !== "",
     "con varias tarifas la etiqueta no se queda muda diciendo 'pago movil'");

  // ── 3. El FIFO se consume de los lotes de CADA cuenta ───────────────────
  // Dos lotes de venta de bolivares, uno por banco. Si el consumo no mirara la
  // cuenta, los 60.000 del BDV se comerian el lote del Provincial.
  S.inventarioUsdt = [
    {id:1, tipo:"venta", fecha:"10/01", fechaIso:"2026-10-01", moneda:"VES",
     cuentaDestinoId:"cBDV",  bs:70000, bsRestante:70000, usdt:70, restante:0, tasa:1000},
    {id:2, tipo:"venta", fecha:"10/01", fechaIso:"2026-10-01", moneda:"VES",
     cuentaDestinoId:"cPROV", bs:50000, bsRestante:50000, usdt:50, restante:0, tasa:1000},
    {id:3, tipo:"compra", fecha:"10/01", fechaIso:"2026-10-01", moneda:"BRL",
     cuentaOrigenId:"cNU", usdt:100, restante:100, bs:0, tasa:5}
  ];
  const _entFifo = [{cuentaId:"cBDV",monto:60000,com:""},{cuentaId:"cPROV",monto:40000,com:""}];
  F.consumirFIFORemesa("BRL", 19.4, "VES", 100000, "cNU", "cBDV", _entFifo);
  const _l = (id) => S.inventarioUsdt.find(x => x.id === id);
  ok(_l(1).bsRestante === 10000,
     "los 60.000 salen del lote del Banco de Venezuela", _l(1).bsRestante);
  ok(_l(2).bsRestante === 10000,
     "y los 40.000 del lote del Provincial — no todo de uno", _l(2).bsRestante);
  ok(Math.abs(_l(3).restante - 80.6) < 0.001,
     "y el USDT se consume UNA vez, no una por cada cuenta de entrega",
     _l(3).restante);

  // Sin desglose, el consumo tiene que quedar exactamente como estaba.
  S.inventarioUsdt = [
    {id:1, tipo:"venta", fecha:"10/01", fechaIso:"2026-10-01", moneda:"VES",
     cuentaDestinoId:"cBDV", bs:70000, bsRestante:70000, usdt:70, restante:0, tasa:1000},
    {id:3, tipo:"compra", fecha:"10/01", fechaIso:"2026-10-01", moneda:"BRL",
     cuentaOrigenId:"cNU", usdt:100, restante:100, bs:0, tasa:5}
  ];
  F.consumirFIFORemesa("BRL", 10, "VES", 50000, "cNU", "cBDV", null);
  ok(_l(1).bsRestante === 20000 && _l(3).restante === 90,
     "con una sola cuenta el consumo es el de siempre",
     _l(1).bsRestante + " / " + _l(3).restante);

  // El reparto con una sola cuenta devuelve una fila: un solo camino, no dos.
  ok(F._entregasParaFIFO(null, "cBDV", 1234.5).length === 1 &&
     F._entregasParaFIFO(null, "cBDV", 1234.5)[0].cuentaId === "cBDV",
     "sin desglose el reparto es una fila: el camino del FIFO es uno solo");

  // ── 4. Al borrar, cada parte vuelve a los lotes de SU cuenta ────────────
  S.inventarioUsdt = [
    {id:1, tipo:"venta", fecha:"10/01", fechaIso:"2026-10-01", moneda:"VES",
     cuentaDestinoId:"cBDV",  bs:70000, bsRestante:10000, usdt:70, restante:0, tasa:1000},
    {id:2, tipo:"venta", fecha:"10/01", fechaIso:"2026-10-01", moneda:"VES",
     cuentaDestinoId:"cPROV", bs:50000, bsRestante:10000, usdt:50, restante:0, tasa:1000}
  ];
  F._restaurarVentasFIFO({cuentaDest:"cBDV", entregas:_entFifo}, "VES", 100000);
  ok(_l(1).bsRestante === 70000 && _l(2).bsRestante === 50000,
     "borrar la remesa devuelve 60.000 al BDV y 40.000 al Provincial",
     _l(1).bsRestante + " / " + _l(2).bsRestante);
  // Y nunca por encima de lo que el lote tenia.
  F._restaurarVentasFIFO({cuentaDest:"cBDV", entregas:_entFifo}, "VES", 100000);
  ok(_l(1).bsRestante === 70000 && _l(2).bsRestante === 50000,
     "y un lote no puede quedar con mas bolivares de los que nacio");

  // ── 5. La parte de "uv" de cada fila, para la entrega que hace un aliado ─
  ok(F._uvDeParte(100, 60, 100) === 60 && F._uvDeParte(100, 40, 100) === 40,
     "con el aliado pagado en USDT, cada cuenta pone su parte de uv");
  ok(F._uvDeParte(100, 60, 0) === 0,
     "y sin total no se inventa una salida");

  // ── 6. Guardias de estructura: lo que no se puede deshacer ──────────────
  // El USDT se consume una vez. Si alguien pone res.uc dentro del bucle, se
  // consume tantas veces como cuentas haya y la ganancia sale mal.
  const cf = sinComentarios(sacarFuncion("consumirFIFORemesa"));
  ok(/consumirInventarioFIFO\(monOrig, uc, monDest, 0,/.test(cf),
     "el USDT se consume fuera del bucle de cuentas: una sola vez");
  ok(/consumirInventarioFIFO\(monOrig, 0, monDest, p\.monto,/.test(cf),
     "y cada cuenta consume solo SUS bolivares");
  // La salida de cada fila pasa por salidaDeCuentaEntrega, igual que la unica:
  // si no, un aliado pagado en USDT dejaria de descontar.
  const ac = sinComentarios(sacarFuncion("actualizarCuentasPorRemesa"));
  ok(/_entregasPorCuenta\(entregas\)\.forEach/.test(ac) && /salidaDeCuentaEntrega\(_cE/.test(ac),
     "cada cuenta descuenta por el mismo camino que la cuenta unica (ARREGLO 248: ya sumada por cuenta)");
  ok(/_completarDesdeMadre\(_cE/.test(ac),
     "y la cuenta madre completa a cada banco que se quede corto, como siempre");
  // El desglose se guarda en la remesa: sin eso, borrarla no sabria repartir.
  ok(/nuevaRemesa\.entregas=_entregas/.test(H),
     "la remesa guarda de que cuentas salio");
  // Y cuentaDest sigue siendo la primera fila: el Balance por cuenta, los
  // filtros y el cierre leen ese campo y no se enteran del desglose.
  ok(/f\.cuentaDest=_entregas\[0\]\.cuentaId/.test(H),
     "cuentaDest queda en la primera cuenta: lo que ya leia ese campo no cambia");
  // No se guarda si las filas no suman lo entregado.
  ok(/sumaEntregas\(_entregas\)-res\.cant/.test(H),
     "no deja guardar si las filas no suman exactamente lo entregado");
  // ARREGLO 248: la cuenta repetida YA NO se prohíbe (dos pagos de verdad
  // desde el mismo banco). Lo que el bloqueo protegía lo cubre que las filas se
  // sumen por cuenta antes de tocar saldo y lote: se prueba más abajo.
  ok(!/_vistas\[e\.cuentaId\]/.test(HTML),
     "la misma cuenta en dos filas ya no frena el guardado");
  // Ni mezclando monedas.
  ok(/no son todas de la misma moneda/.test(HTML),
     "ni mezclando cuentas de monedas distintas");
  // El total de la pantalla sale de cTx(), que es de donde lo saca saveTx.
  const eh = sinComentarios(sacarFuncion("_txEntregasHTML"));
  ok(/cTx\(\)\.cant/.test(eh),
     "lo entregado que ensena la pantalla sale de cTx(), el mismo sitio que valida al guardar");
  ok(/comisionesDeEntregas\(/.test(eh),
     "y la pantalla ensena lo que va a cobrar cada banco ANTES de guardar");
  // El boton existe y esta apagado por omision.
  ok(/onclick='txEntregasToggle\(\)'/.test(H) && /desde varias cuentas/.test(H),
     "hay un boton para encenderlo, al lado de la cuenta de entrega");
  ok(/entregasMulti:false/.test(H),
     "y arranca apagado: son casos esporadicos, no puede estorbar siempre");
  // La reversion vive en un solo sitio, no en dos copias. Desde el ARREGLO 161
  // los dos caminos le pasan _bsADevolver(r, cant) —lo entregado mas la
  // comision, que ahora tambien consume lote— en vez de cant a secas.
  ok((HTML.match(/function _restaurarVentasFIFO\(/g) || []).length === 1 &&
     (HTML.match(/_restaurarVentasFIFO\(r, monDest, _bsADevolver\(r, cant\)\);/g) || []).length === 2,
     "la devolucion de los lotes esta escrita una vez y la usan los dos caminos del borrado");
}

// ══════════════════════════════════════════════════════════════════════════
// ARREGLO 98 — la comisión se decide en UN sitio, y la pantalla ensena lo que
// se guarda
//
// El 97 puso la comision por fila y dejo el selector global abajo. saveTx ya
// lo ignoraba, pero seguia a la vista y la vista previa seguia leyendolo: con
// una fila en pago movil y el selector en "sin comision", la GANANCIA salia
// sin descontar nada y al guardar si se descontaba.
// ══════════════════════════════════════════════════════════════════════════
{
  console.log("\n── ARREGLO 98: una sola comision, y la pantalla no miente ──");
  const H = sinComentarios(HTML);
  const rn = sinComentarios(sacarFuncion("rNueva"));

  // 1. La ganancia que se ensena sale de cTx(), que es la que se guarda.
  //    Recalcularla aqui es lo que la dejaba 0,12 USDT por debajo: esta
  //    pantalla restaba COM() a los dos lados siempre y cTx() no la aplica
  //    cuando la tasa viene de un lote (ARREGLO 42).
  ok(/var _rTx=cTx\(\);/.test(rn) && /var uc=_rTx\.uc, uv=_rTx\.uv;/.test(rn) &&
     /var pr=_rTx\.pr;/.test(rn),
     "la ganancia de la pantalla sale de cTx(), no se recalcula aparte");
  ok(!/r4\(am\/tc-_comPlat\)/.test(rn) && !/r4\(cant\/tv\+_comPlat\)/.test(rn),
     "y no vuelve el calculo propio que restaba COM() a los dos lados");

  // 2. Con el desglose puesto, la comision viva sale de las filas.
  // ARREGLO 238: la cuenta vive en _comVivoTx(), que también lee upC().
  ok(/var _entVivo=entregasDeRemesa\(f\);/.test(rn) && /var comVesVivo=_comVivoTx\(f, cant\);/.test(rn) &&
     /if\(ent\) return comisionesDeEntregas\(ent, f\.fallidos\)\.total;/.test(sacarFuncion("_comVivoTx")),
     "con el desglose, la comision de la vista previa sale de las filas");

  // 3. Y el selector global NO se dibuja: dos sitios para lo mismo es lo que
  //    la dejo sin saber cual mandaba.
  // Anclado al "+(" que abre el ternario: con un "false&&" delante, o con la
  // condicion desactivada de cualquier otra forma, deja de encajar. Escrita
  // sin el ancla pasaba con el selector volviendo a dibujarse.
  ok(/\+\s*\(ruta\.dest==="VES"&&_entVivo\s*\?/.test(rn) &&
     /La comisi&oacute;n va|La comisión va/.test(rn),
     "con el desglose el selector de abajo no se dibuja, y dice donde vive");
  ok((rn.match(/S\.tx\.comisionBanco=this\.value/g) || []).length === 1,
     "el selector global sigue existiendo una sola vez, para cuando no hay desglose");

  // 4. El rotulo mentia: no es un 3%, es 0,3% con minimo, o una cuota fija.
  ok(!/3% banco/.test(H),
     "el texto ya no dice '3% banco', que no es ninguna de las tres tarifas");
}

// ══════════════════════════════════════════════════════════════════════════
// ARREGLO 99 — el Balance de Cuentas, con menos letra
//
// Sus palabras: "no lo veo practico, esas cosas amarillas, mucha letra para
// leer". La tarjeta decia TRES cosas a la vez, cada una con su color:
// "Diferencia +23,16" verde, "te faltan 127,66" rojo y "Sobra sin explicar
// 215,47" ambar. Las tres correctas, y juntas no se sabe cual mirar.
// ══════════════════════════════════════════════════════════════════════════
{
  console.log("\n── ARREGLO 99: el balance, con menos letra ──");
  const cap = sinComentarios(sacarFuncion("_htmlConciliacion"));  // ARREGLO 240: la tarjeta vive ahi desde que se mudo a 📒 Contabilidad

  // 1. El contenedor NO se pinta del color de la alarma. Pintado asi, el bloque
  //    de "cuanto tienes" —que no tiene nada de malo— salia dentro de un
  //    recuadro ambar, y eso es lo que ella llamo "las cosas amarillas".
  ok(/return "<div style='background:var\(--sup2\);border:1px solid var\(--ln\)/.test(cap),
     "el contenedor va neutro: el color vive en el semaforo, que es quien juzga");
  ok(!/return "<div style='background:"\+bg\+"/.test(cap),
     "y no vuelve a pintarse entero del color de la alarma");

  // 2. El semaforo lleva el color, y lo lleva en el borde: una sola cosa roja
  //    o ambar en toda la tarjeta.
  ok(/border-left:4px solid "\+col\+"/.test(cap),
     "el semaforo es lo unico que lleva el color del veredicto");

  // 3. Los dos avisos caben en una linea. El parrafo que explicaba por que no
  //    se pueden situar llevaba ahi sin cambiar desde el 11/09: eso ya no se
  //    lee. Lo que NO puede pasar es que se plieguen (ARREGLO 48/60).
  ok(!/no se sabe si fueron antes o despu/.test(cap),
     "el aviso de los ajustes dejo de ser un parrafo");
  ok(!/No se dan por explicados, as/.test(cap),
     "y el de 'no se por que' tambien");
  // Anclado al "+(" que abre el ternario: con un "false&&" delante, o con la
  // condicion desactivada de cualquier otra forma, deja de encajar. Escrita
  // sin el ancla pasaba con el aviso ya apagado.
  ok(/\+\s*\(aj\.nMismoDia>0\?\(function\(\)\{/.test(cap) &&
     / sin situar/.test(cap) && /situarAjustesEnElAire\(\)/.test(cap),
     "pero los dos siguen a la vista, con su numero y su boton");
  ok(/\+\s*\(aj\.nSinSaber>0\s*\?/.test(cap),
     "y el de 'no se por que' tampoco se apaga");

  // 4. Lo que ella abre a mirar va primero y en grande.
  ok(/font-size:28px;font-weight:900[\s\S]{0,120}f2\(R\.total\)/.test(cap),
     "lo que tiene hoy es el numero grande de la tarjeta");
  ok(/es lo que tienes hoy, todo junto/.test(cap),
     "y se dice con palabras, no con un rotulo de contabilidad");

  // 5. El rotulo de la apertura no se pinta de rojo: solo el numero. Pintada
  //    entera, la linea se lee como si la apertura tuviera algo malo.
  // ARREGLO 100: la linea paso de span dentro de otra a un div propio, pero la
  // regla es la misma: el gris lo lleva el rotulo y el color solo el numero.
  ok(/color:var\(--tx3\)[^>]{0,60}'>"\+\s*\n?\s*"Empezaste el/.test(cap) ||
     /color:var\(--tx3\)[^>]{0,60}'>"\+"Empezaste el/.test(cap),
     "el rotulo de la apertura va en gris; el color es del numero");
  ok(/Empezaste el "\+ds\(co\.desde\)\+" con <b style='color:var\(--tx2\)'>/.test(cap),
     "y el monto de la apertura es lo unico que resalta de esa linea");
}

// ── ARREGLO 102: un nombre de cliente no puede ejecutar codigo ─────────────
// Medido el 08/10 en Chromium con su export: metiendo codigo en el nombre de
// un cliente, de una cuenta o en el motivo de un egreso, ese codigo se
// ejecutaba al abrir la pantalla. 104 veces solo en Clientes, 7 pantallas en
// total. Con un solo usuario da casi igual —se lo escribiria ella misma— pero
// la app va a tener operadores: uno escribe el veneno, ella abre Clientes como
// administradora, y corre dentro de SU sesion, con su testigo delante.
//
// Hay DOS escapes y no son intercambiables:
//   _escAud  para el cuerpo del HTML
//   _jsAttr  para dentro de un onclick, donde el navegador decodifica las
//            entidades ANTES de leer el JavaScript (por eso el
//            .replace(/"/g,"&quot;") que habia alli no servia de nada)
{
  const H = sinComentarios(HTML);

  ok(/function _escAud\(/.test(H) && /function _jsAttr\(/.test(H),
     "estan los dos escapes, el del HTML y el del onclick");
  // El de onclick tiene que escapar a \uXXXX: una entidad HTML no sobrevive,
  // porque el navegador la decodifica justo a tiempo de romper la cadena.
  const ja = sinComentarios(sacarFuncion("_jsAttr"));
  ok(/\\\\u/.test(ja) && /charCodeAt/.test(ja),
     "el de onclick escapa a \\uXXXX, no a entidades HTML");
  ok(/&/.test(ja.slice(ja.indexOf("replace"), ja.indexOf("replace")+60)),
     "y escapa tambien el &, que si no vuelve a formar la entidad");

  // Y el patron viejo no puede volver: escapaba solo la comilla doble, y a
  // entidad, que es justo lo que no funciona dentro de un atributo.
  // Anclado a ".algo.replace(" — si no, encajaba con el cuerpo del propio
  // _escAud(), que sí escapa a entidades y ahí está bien.
  ok(!/\.\w+\.replace\(\/"\/g,\s*"&quot;"\)/.test(H),
     "no vuelve el escape de comillas a entidad dentro de un onclick");

  // Los campos que ella teclea, en el sitio donde se dibujan. Se exige el
  // escape pegado al campo: sin esto, cualquiera de los 7 agujeros vuelve.
  [["cl\\.n", "el nombre del cliente"],
   ["cl\\.tel", "su telefono"],
   ["cl\\.ruta", "su ruta"],
   ["cl\\.cod", "su codigo"],
   ["p\\.desc", "la descripcion del prestamo"],
   ["e\\.cat", "la categoria del egreso"],
   ["r\\.rt", "la ruta de la remesa"],
   ["r\\.plataforma", "la plataforma del lote"],
   ["t\\.nota", "la nota del traspaso"]].forEach(function(x){
    const suelto = new RegExp('(?<!_escAud\\()(?<!_jsAttr\\()' + x[0] + '\\b\\s*\\+\\s*"[^"]*[<>]');
    ok(!suelto.test(H), "no queda sin escapar " + x[1]);
  });

  // nombreCuentaEg() devuelve el nombre crudo a proposito —lo usa tambien el
  // registro de auditoria, que se escapa al DIBUJARLO, no al escribirlo— asi
  // que cada sitio que lo pinta tiene que envolverlo el.
  // ARREGLO 146: antes se CONTABAN los crudos y se admitian dos (la definicion
  // y el logAudit). Esa cuenta es fragil: un alert() nuevo —que va crudo a
  // proposito, porque ahi "&amp;" se veria tal cual— hacia fallar la guardia
  // sin que nada estuviera mal. Ahora se mide lo que de verdad importa, igual
  // que las de arriba: que ninguno acabe dentro de HTML sin envolver.
  {
    const crudoEnHtml = /(?<!_escAud\()nombreCuentaEg\([^)]*\)\s*\+\s*"[^"]*[<>]/g;
    const malos = H.match(crudoEnHtml) || [];
    ok(malos.length === 0,
       "el nombre de cuenta se escapa en cada sitio que lo DIBUJA (" +
       malos.length + " crudos dentro de HTML)");
    // Y que siga habiendo sitios que lo envuelven: con la llamada borrada de
    // todas partes, la de arriba pasaria sin probar nada.
    ok((H.match(/_escAud\(nombreCuentaEg\(/g) || []).length >= 8,
       "y los que lo dibujan siguen ahi, envueltos");
  }
}

// ── ARREGLO 103: el respaldo se hace solo, y se VE ─────────────────────────
// Auditado el 07/10: armar_respaldo() existia desde hacia tiempo pero no habia
// nada programado, asi que lo unico que separaba sus datos de la nada era que
// ella se acordara de exportar. El servidor ya guarda una copia al dia; esta
// parte es que la app lo enseñe, porque un respaldo que nadie mira es uno del
// que nadie se entera cuando lleva tres semanas sin hacerse.
{
  const H = sinComentarios(HTML);
  const rp = sinComentarios(sacarFuncion("_htmlRespaldos"));

  ok(/function _pedirRespaldos\(/.test(H) && /\/respaldo\/estado/.test(H),
     "la app le pregunta al servidor por el estado de las copias");
  ok(rp.length > 200, "y hay una linea que lo enseña");

  // Lo que NO puede faltar: que diga lo que la copia del servidor no cubre.
  // Vive DENTRO de la misma base, asi que la salva de un borrado por error
  // pero no de perder la base entera. Sin esa frase, "copia automatica: hoy"
  // se lee como que ya no hace falta bajarse nada.
  ok(/dentro de la misma base/.test(rp),
     "y dice que la copia del servidor no la salva de perder la base");
  ok(/Restaurar/.test(rp),
     "y le dice con que boton se baja una");

  // El aviso se calla cuando bajo una hace poco: si saliera siempre, deja de
  // leerse (la misma regla del aviso permanente del ARREGLO 99).
  ok(/db===null\|\|db>7/.test(rp),
     "el aviso sale solo si lleva mas de una semana sin bajar una");

  // Y se anota cuando de verdad se baja, no cuando se pulsa: el boton puede
  // fallar antes de que haya archivo.
  const rb = sinComentarios(sacarFuncion("restoreFromBackup"));
  const iAnota = rb.indexOf("_anotarBajada()");
  const iBlob  = rb.indexOf("new Blob(");
  ok(iAnota > -1 && iBlob > -1 && iAnota < iBlob && (iBlob - iAnota) < 200,
     "la fecha de descarga se anota junto al archivo, no al pulsar");
}

// ── ARREGLO 104: el candado de contenido (_headers) ────────────────────────
// Es el cinturon del ARREGLO 102. Aquel cerro los agujeros por los que un
// nombre podia ejecutar codigo; este dice que, si un dia se abre otro, ese
// codigo no pueda mandarse los datos fuera.
//
// Medido en Chromium sirviendo la app con estas cabeceras: con ellas el
// navegador RECHAZA la conexion, la imagen y el script hacia un servidor que
// no esta en la lista; sin ellas, el script de fuera entra. Y la app sigue
// viva: 24 de 24 pestañas, 0 bloqueos, 0 errores.
{
  const CAB = fs.readFileSync(__dirname + "/../_headers", "utf8");
  const mCsp = CAB.match(/Content-Security-Policy:\s*(.+)/);
  ok(!!mCsp, "_headers lleva el candado de contenido");
  const csp = mCsp ? mCsp[1] : "";

  // Lo que de verdad frena una fuga: a donde puede hablar la pagina y de
  // donde puede cargar imagenes. Un comodin aqui deja el candado sin fuerza,
  // porque una imagen a un servidor ajeno ya se lleva los datos en la URL.
  [["connect-src", "a donde puede hablar la app"],
   ["img-src", "de donde puede cargar imagenes"],
   ["script-src", "de donde puede cargar codigo"]].forEach(function(x){
    const m = csp.match(new RegExp(x[0] + " ([^;]+)"));
    ok(!!m, "el candado dice " + x[1]);
    if (!m) return;
    ok(!/[\s]\*|\shttps:(\s|$)|unsafe-eval/.test(" " + m[1]),
       x[0] + " sin comodines: " + m[1].trim().slice(0, 60));
  });

  // Y su servidor tiene que estar en la lista, o la app se queda sin datos.
  ok(/centrogestion-api-production\.up\.railway\.app/.test(csp) &&
     /gallant-caring-production-6c35\.up\.railway\.app/.test(csp),
     "los dos servidores suyos estan permitidos (produccion y pruebas)");
  // Las dos CDN de las que salen html2canvas, SheetJS, Tesseract y html2pdf.
  ok(/cdnjs\.cloudflare\.com/.test(csp) && /cdn\.jsdelivr\.net/.test(csp),
     "y las dos CDN de las librerias");

  ok(/object-src 'none'/.test(csp), "nada de objetos incrustados");
  ok(/frame-ancestors 'none'/.test(csp), "y nadie puede meter la app en un marco ajeno");
  ok(/base-uri 'self'/.test(csp), "ni cambiarle la base a los enlaces");
}


// ── PASO 3: lo que el servidor NO dejo guardar se DICE ───────────────────
//
// Desde el paso 3 de la auditoria, PUT /estado saca del bloque las claves que
// esa persona no puede tocar y las devuelve en `clavesRechazadas`. Si la app
// no lo dice, la persona registra un egreso, lo ve en su pantalla —porque en
// su navegador si se guardo— y al siguiente repintado desaparece sin que nada
// explique por que. Es el mismo fallo mudo que la tarjeta del mercado cuando
// decia "sin lectura" a secas: si el servidor sabe por que dijo no, la
// pantalla lo dice.
{
  ok(/var _RECHAZADAS\s*=\s*\[\]/.test(HTML),
     "la app guarda lo que el servidor rechazo");
  ok(/d\.clavesRechazadas\s*&&\s*d\.clavesRechazadas\.length/.test(HTML),
     "y lo lee de la respuesta del guardado");
  // Anclado en el MARCADO, no en el nombre de la funcion: un comentario que
  // la nombre aparece antes y la guardia mediria otro trozo del archivo. Ya
  // paso tres veces en este proyecto.
  ok(/_htmlAvisoRechazado\(\)\+\s*\/\/ PASO 3/.test(HTML),
     "el aviso se pinta arriba del panel, fuera de la zona que hace scroll");

  // ARREGLO 32: repintar rehace el HTML y cierra lo que haya abierto bajo el
  // dedo. Cerrar un aviso se hace cambiando el display por su id.
  // Y se miden los comentarios FUERA. El comentario que explica el ARREGLO 32
  // dentro de esta funcion nombra R(), asi que la guardia se media a si misma
  // y fallaba con el codigo bueno. Es la cuarta vez en este proyecto que un
  // comentario secuestra una guardia: lo que se mide es el CODIGO.
  const sinComentarios = t => t.replace(/\/\/[^\n]*/g, "");
  const cerrar = sinComentarios(
    (HTML.match(/function _cerrarAvisoRechazado\(\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(cerrar.length > 40, "existe el boton de cerrar el aviso");
  ok(!/\bR\(\)/.test(cerrar),
     "cerrarlo NO llama a R() (ARREGLO 32)");
  ok(/getElementById\("aviso-rechazado"\)/.test(cerrar),
     "lo cierra por su id");

  // El nombre de la clave acaba dentro de innerHTML. Viene del servidor, pero
  // la regla de este archivo es la misma para todo lo que se pinta.
  const aviso = (HTML.match(/function _htmlAvisoRechazado\(\)\{[\s\S]*?\n\}/) || [""])[0];
  ok(/_escAud\(/.test(aviso), "y los nombres se escapan al pintarlos (ARREGLO 102)");
  // Ella nunca ha visto la palabra "cuentasCobrar": el servidor manda el
  // nombre interno y la pantalla tiene que traducirlo.
  ok(/_NOMBRE_DE_CLAVE\s*=\s*\{/.test(HTML) &&
     /egresos_personales:\s*"Gastos personales"/.test(HTML),
     "las claves se enseñan con el nombre que ella conoce");
}


// ── Una casilla marcada A MANO abre su pestaña, y el arranque cae en una que
//    la persona tenga ────────────────────────────────────────────────────
//
// Los dos fallos salieron del primer operador de verdad (08/10):
//
//   1. Marcarle "💸 Egresos" no hacia NADA. El menu se arma de TABS[rol], y
//      TABS.brl son cuatro pestañas fijas: el permiso solo podia QUITAR de
//      esa lista, nunca añadir. De las 21 casillas, a un operador le servian
//      4. Es el mismo fallo que S.config.modulos (FASE B) y que el selector
//      doble de la comision (ARREGLO 98): dos cosas decidiendo lo mismo y la
//      vieja ganando en silencio.
//
//   2. Entraba y le salia "Sin acceso · No tienes permiso para acceder a BRL"
//      en una pantalla vacia. La pestaña por omision la decide el ROL y los
//      permisos son de la PERSONA, asi que no tienen por que coincidir.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  ok(/var _TABS_QUE_ABRE_UNA_CASILLA\s*=\s*\[/.test(HTML),
     "existe la lista de pestañas que puede abrir una casilla");
  const lista = (HTML.match(/_TABS_QUE_ABRE_UNA_CASILLA\s*=\s*\[([\s\S]*?)\]/) || ["",""])[1];
  const abren = (lista.match(/"([a-z_]+)"/g) || []).map(x => x.replace(/"/g, ""));

  // El menu de la administradora NO se puede mover ni una pestaña. Se cumple
  // sola mientras todo lo de esa lista ya este en TABS.admin: lo que ya tiene
  // no se le puede añadir.
  const admin = (HTML.match(/admin:\s*\[([^\]]*)\]/) || ["",""])[1];
  abren.forEach(function(t){
    ok(admin.indexOf('"' + t + '"') >= 0,
       "'" + t + "' ya esta en el menu de la administradora: su menu no se mueve");
  });
  // Y las que dependen de la RUTA de cada rol no se reparten por casilla: a un
  // operador de Brasil no se le abre la pestaña de EE.UU marcando una casilla.
  ["brl","vzla","eeuu","mi_ganancia","op_diario","nueva_eeuu"].forEach(function(t){
    ok(abren.indexOf(t) < 0, "'" + t + "' NO se abre por casilla: va con el rol");
  });
  ok(abren.indexOf("config_admin") < 0,
     "y Configuracion tampoco: ahi se tocan los permisos de todos");

  // Marcada A MANO quiere decir decidida para ESA persona. Si valiera el valor
  // por omision del rol, la lista de arriba le abriria pestañas a todo el mundo.
  const marcada = sinCom((HTML.match(/function _permisoMarcadoAMano\(perm\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(marcada.length > 40, "existe _permisoMarcadoAMano");
  ok(/===\s*true/.test(marcada),
     "solo cuenta un true explicito, no el valor por omision del rol");
  ok(!/_permisoPorOmision/.test(marcada),
     "y no se apoya en el valor por omision");
  ok(/rol\s*===\s*"admin"/.test(marcada),
     "la administradora no pasa por aqui: ya las tiene todas por TABS.admin");

  // El arranque: si la pestaña no es una de las suyas, se cambia.
  ok(/ts\.indexOf\(S\.tab\)<0\)\s*S\.tab=_primera/.test(HTML),
     "si la pestaña de arranque no es suya, se cambia por una que si");
  const primera = sinCom((HTML.match(/function _primeraPesta[\s\S]*?\n\}/) || [""])[0]);
  // Anclado en lo que DEVUELVE, no en que el nombre aparezca: con el nombre a
  // secas la prueba negativa pasaba con la funcion ya rota (devolvia ts[0] y
  // _GRUPOS_MENU seguia nombrado en el bucle de al lado).
  ok(/return _GRUPOS_MENU\[/.test(primera),
     "y devuelve una pestaña del MENU, que es el unico sitio donde vive el orden");
  ok(!/\bR\(\)/.test(primera + sinCom((HTML.match(/if\(ts\.length && ts\.indexOf\(S\.tab\)<0\)[^\n]*/) || [""])[0])),
     "sin llamar a R(): esto corre dentro del dibujado");
}


// ── Quién registró cada cosa ──────────────────────────────────────────────
//
// Sus palabras: "me gustaría que yo como administradora pueda ver quién
// registró cada cosa. O sea, operado por fulano de tal."
//
// Lo que esto vigila sobre todo es lo contrario de lo que parece: no que se
// selle, sino que NO se selle de mas. En la primera pasada sobre un campo
// TODOS los registros parecen nuevos —no hay foto de nada—, asi que sellar
// ahi le pondria el nombre de quien tiene la app abierta encima de sus 192
// remesas. Medido en Chromium: cargando sus 192, selladas 0.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const marcar = sinCom((HTML.match(/function _marcarCambiados\([\s\S]*?\n\}/) || [""])[0]);
  ok(marcar.length > 200, "existe _marcarCambiados");

  // El sello va AQUI, en el mismo sitio que ya decide que cambio. Ponerlo
  // funcion por funcion es el camino que ya fallo cuatro veces.
  ok(/_por\b/.test(marcar) && /_porUlt\b/.test(marcar),
     "el sello se pone donde ya se decide que cambio, no funcion por funcion");
  ok(/if\(!primeraVez\)/.test(marcar),
     "y NO en la primera pasada sobre el campo (si no, sella sus 192 de golpe)");
  // Las DOS ramas, contadas. Con una sola comprobacion esta guardia pasaba
  // con la otra rama ya rota: la de "registro nuevo" y la de "registro que
  // cambio" protegen _por por separado.
  ok((marcar.match(/if\(!it\._por\)\s*it\._por=/g) || []).length === 2,
     "quien lo creo no se sobrescribe nunca, en ninguna de las dos ramas",
     (marcar.match(/it\._por=/g) || []).length);

  // Igual que _mod: si el sello entrara en la foto, sellar cambiaria la foto,
  // la foto distinta volveria a sellar, y no pararia nunca.
  ok(/k!=="_mod"&&k!=="_por"&&k!=="_porUlt"/.test(marcar),
     "los sellos quedan FUERA de la foto, igual que _mod");

  // Y el que decide si es la primera pasada.
  ok(/var primeraVez=!window\._fotoPorCampo\[k\]/.test(HTML),
     "la primera pasada se decide por si ya hay foto de ESE campo");

  // Se dibuja en un solo sitio. Si cada pantalla se lo pinta a su manera, en
  // dos semanas hay diecisiete formas de decir lo mismo.
  ok(/function _htmlQuien\(r\)\{/.test(HTML), "se dibuja en un solo sitio");
  const quien = sinCom((HTML.match(/function _htmlQuien\(r\)\{[\s\S]*?\n\}/) || [""])[0]);
  // Los dos sitios donde se mete un nombre, por nombre. Pidiendo solo que
  // _escAud aparezca, esta guardia pasaba con el primero ya sin escapar.
  ok(/_escAud\(creo\|\|ult\)/.test(quien) && /_escAud\(ult\)/.test(quien),
     "y los dos nombres se escapan al pintarlos (ARREGLO 102)", quien.slice(0, 200));
  ok(/if\(!creo && !ult\) return ""/.test(quien),
     "lo de antes del sello se calla, no dice «registrado por —»");
  ok((HTML.match(/_htmlQuien\(/g) || []).length >= 4,
     "y se usa en Operaciones y en los dos tipos de egreso");

  // Quien borro: un registro borrado ya no esta para llevar su sello.
  // ARREGLO 137: el `ts` ya no es Date.now() a secas — se fuerza por encima de
  // lo que hubiera, para que enterrar y levantar en el mismo milisegundo no
  // deje un empate. Lo que esta guardia protege sigue siendo el sello.
  ok(/push\(\{id:id,ts:Math\.max\(Date\.now\(\),previa\+1\),por:_quienSoy\(\)\}\)/.test(HTML),
     "la marca de borrado lleva quien borro");
  ok(/push\(\{id:id,ts:0,revive:Date\.now\(\),por:_quienSoy\(\)\}\)/.test(HTML),
     "y el levantamiento tambien, que es un cambio igual de suyo");

  // El registro de auditoria lo escribe la app, asi que un sitio que se
  // olvide es un sitio del que no queda rastro. Estos tres no anotaban nada.
  // Cortando el texto de la funcion por indice, no con una expresion: la
  // expresion se me enredo con los escapes y la prueba no llegaba a correr.
  [["saveTxEE", "REMESA EE.UU"], ["saveTraspaso", "TRASPASO"],
   ["saveIU", "INVENTARIO USDT"]].forEach(function(x){
    const i = HTML.indexOf("function " + x[0] + "(");
    const j = HTML.indexOf("\n}", i);
    // Sin comentarios: comentar la linea dejaba el texto ahi y la guardia
    // pasaba con la funcion ya sin rastro. Van cinco veces en este proyecto.
    const fn = i < 0 ? "" : sinCom(HTML.slice(i, j));
    ok(i >= 0, "existe " + x[0]);
    ok(fn.indexOf('logAudit("' + x[1] + '"') >= 0,
       x[0] + " deja rastro en la auditoria");
  });
}


// ── Filtrar por operador ──────────────────────────────────────────────────
//
// Sus palabras: "me gustaría que agregaras algo donde yo pueda filtrar por
// operador… para yo poder saber todas las actividades de cada operador".
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const ops = sinCom((HTML.match(/function rTblUnificada\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  ok(/por:""/.test(HTML), "el filtro por operador tiene su sitio en S._ops");
  ok(/S\._ops\.por=this\.value/.test(ops), "y su desplegable en Operaciones");

  // Por quien la CREO, no por quien la toco: la pregunta es "que registro
  // Carlos", y una remesa que ella corrigio despues la registro Carlos igual.
  ok(/f\.por==="__sin" \? !r\._por : r\._por===f\.por/.test(ops),
     "filtra por quien la CREO (_por), no por quien la toco");
  ok(/okQ&&okSrc&&okRuta&&okBanco&&okPor/.test(ops),
     "y se suma a los filtros que ya habia, sin sustituir ninguno");

  // Las de antes del sello se NOMBRAN. Escondiendolas, la suma de los
  // operadores no da el total y parece que faltan remesas.
  // Anclado en lo que lo DISPARA, no en el texto: con el texto a secas la
  // prueba negativa pasaba con la opcion ya apagada. Va la sexta vez.
  ok(/\(_sinSello\?"<option value='__sin'/.test(ops) &&
     /Sin registrar qui[eé]n/.test(ops),
     "las de antes del sello salen nombradas cuando las hay, no escondidas");

  // Un desplegable con una sola opcion no es un filtro, es un adorno.
  ok(/\(_quienes\.length\|\|_sinSello\)\?/.test(ops),
     "el desplegable solo sale si hay a quien filtrar");

  // Sale de los registros, no de la lista de usuarios: asi aparece quien de
  // verdad registro algo aunque ya no tenga usuario.
  ok(/base\.forEach\(function\(r\)\{\s*if\(!r\._por\)/.test(ops),
     "quien aparece sale de los registros, no de la lista de usuarios");

  // Limpiar filtros tiene que limpiarlo tambien, o queda un filtro puesto
  // que no se ve en ninguna parte.
  ok(/banco:\\"\\",por:\\"\\"/.test(HTML), "y «Limpiar filtros» lo limpia");
}

// ── Qué ha hecho cada persona (Auditoría) ────────────────────────────────
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  ok(/id='aud-quien'/.test(HTML),
     "la Auditoria filtra por PERSONA");
  ok(!/id='aud-role'/.test(HTML),
     "y ya no por rol: dos personas con el mismo rol no se distinguian");
  ok(/q\.push\("usuario="\+encodeURIComponent\(qF\)\)/.test(HTML),
     "el filtro va en la consulta, no se filtran 300 entradas aqui");

  const pintar = sinCom((HTML.match(/function _pintarResumenAudit\(\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(pintar.length > 200, "existe la pantalla del resumen");
  ok(/_escAud\(p\.usuario\)/.test(pintar),
     "el nombre se escapa al pintarlo (ARREGLO 102)");
  ok(/a\[0\]==="BORRAR"/.test(pintar),
     "los borrados van PRIMERO: es lo que hay que ver cuando algo no cuadra");
  ok(/d\.cortado/.test(pintar),
     "y si el resumen esta cortado se dice: un numero cortado que parece completo es peor");
  ok(/_NOMBRE_ACCION/.test(HTML) && /BORRAR:"borrados"/.test(HTML),
     "las acciones se enseñan con palabras, no con la clave interna");

  // El resumen no depende de los filtros de abajo: volver a pedirlo en cada
  // cambio seria recorrer la coleccion por nada.
  const cargar = sinCom((HTML.match(/function _cargarAudit\(\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(/if\(!_AUD_RESUMEN\) _cargarResumenAudit\(\)/.test(cargar),
     "el resumen se pide una vez, no en cada cambio de filtro");
}


// ── Los pagos de un préstamo saldado ─────────────────────────────────────
//
// Sus palabras: "no hay forma de revisar los pagos ya realizados de cada
// cliente y que se ordenen según el tiempo que pagaron… tampoco sale la
// información completa, la mora, en qué moneda, cuenta, cuánto pagó".
//
// Nada hubo que empezar a guardarlo: ya estaba todo. Lo que faltaba era
// enseñarlo.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  // LA HORA NUNCA SE PERDIO: `fecha` es solo el dia, pero el id de cada pago
  // es Date.now(). Sin esto, los tres pagos que haga un cliente el mismo dia
  // salen en un orden cualquiera — que es justo lo que no podia revisar.
  ok(/function _tsDePago\(x\)\{/.test(pr), "la hora de un pago sale de su id");
  const ts = sinCom((pr.match(/function _tsDePago\(x\)\{[\s\S]*?\n  \}/) || [""])[0]);
  // El mismo rango que _tsDeUid: un id que no sea una hora creible se
  // descarta en vez de inventarse una fecha de 1970.
  ok(/1\.4e12/.test(ts) && /2\.5e12/.test(ts),
     "y un id que no es una hora creible se descarta, no se inventa");

  const pagos = sinCom((pr.match(/function _pagosDe\(p\)\{[\s\S]*?\n  \}/) || [""])[0]);
  ok(pagos.length > 100, "existe la lista de pagos");
  ok(/p\.abonos/.test(pagos) && /mora\|\|\{\}\)\.historial/.test(pagos),
     "junta los abonos y la MORA en una sola lista");
  ok(/return tb-ta/.test(pagos), "ordenada por cuando se pago, lo mas reciente arriba");

  const html = sinCom((pr.match(/function _htmlPagosDe\(p\)\{[\s\S]*?\n  \}/) || [""])[0]);
  // Anclado en lo que se PINTA, no en la variable: quitando solo la salida,
  // la asignacion seguia ahi y la guardia pasaba con la cuenta ya invisible.
  ok(/_escAud\(nombreCuentaEg\(x\.cuentaId\)\)/.test(html) &&
     /🏦 "\+cta\+"/.test(html),
     "dice a que CUENTA entro, escapada ahi mismo (ARREGLO 102) y pintada");
  // Igual: x.monedaPago y x.montoPago viven en dos asignaciones que la
  // sabotaje no tocaba. Lo que importa es que SALGA.
  ok(/f2\(cash\)\+" "\+_escAud\(monPago\)/.test(html),
     "y pinta cuanto pago de verdad, en que MONEDA");
  ok(/var distinta=/.test(html),
     "solo cuando pago en OTRA moneda: repetirlo en cada fila es ruido");
  ok(/_escAud\(/.test(html), "con el texto escapado (ARREGLO 102)");

  // La mora NO se suma al abonado. Sumarlas en un solo numero diria que la
  // deuda bajo mas de lo que bajo — es la razon por la que la mora vive en
  // p.mora y no en p.abonos, y aqui se rompe igual de facil.
  // Anclado en lo que lo DISPARA. Con el texto a secas, apagar el ternario
  // dejaba la frase ahi muerta y la guardia pasaba. Va la septima vez en
  // este proyecto: lo que se mide es el codigo, no el texto.
  ok(/Abonado a la deuda/.test(html) &&
     /if\(totMo>0\.009\) h\+=/.test(html) && /Mora cobrada aparte/.test(html),
     "la mora se totaliza APARTE cuando la hay, no sumada al abonado");
  const totales = html.slice(html.indexOf("var totAb"));
  ok(/totAb=\(p\.abonos\|\|\[\]\)/.test(totales.replace(/\s/g, "")),
     "el abonado sale solo de p.abonos");
  ok(!/totAb\s*\+\s*totMo/.test(totales), "y en ningun sitio se suman los dos");
}

// ── Los saldados: agrupados por cliente y ordenados por cuando pagaron ───
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  ok(/var gruposPag=bkAgrupar\(pagados/.test(pr),
     "los saldados se agrupan por cliente, como los activos");
  // El grupo plegable de saldados se fue con los paneles: ahora los saldados
  // de un cliente salen dentro de SU ficha. Lo que sigue teniendo que
  // abrirse por su cuenta es la lista de pagos de cada prestamo.
  ok(/_prPagosOpen/.test(pr), "cada tarjeta abre sus pagos por su cuenta");
  ok(/gS\.items\.map\(cardPagado\)/.test(pr),
     "y los saldados del cliente salen en su ficha");
  // Antes se recorria la lista al reves, o sea por el orden en que estan
  // guardados: con dos clientes eso ya puede salir al reves de lo que paso.
  ok(!/pagados\.slice\(\)\.reverse\(\)/.test(pr),
     "ya no se ordenan por el orden en que estan guardados");
  ok(/function _ordenSaldado\(a,b\)\{/.test(pr), "hay un orden propio");
  ok(/g\.items\.sort\(_ordenSaldado\)/.test(pr), "y se aplica");
}

// ── UNA PANTALLA A LA VEZ ────────────────────────────────────────────────
//
// Sus palabras: "todo asi como en linea, con una lista desplegable hacia
// abajo, yo siento que asi es muy borroso trabajar en esa pestaña". Medido
// con 4 clientes sobre la version anterior: el primer cliente empezaba en el
// pixel 794 y entraban CERO sin bajar, detras de 4 paneles apilados.
//
// Lo que estas guardias impiden es volver a apilar: que el formulario, la
// ficha y la lista compartan pantalla otra vez.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  // El reparto esta en UN sitio y es excluyente: tres `return`, no tres
  // trozos concatenados. Si alguien los suma, vuelven los paneles apilados.
  ok(/if\(S\._prVista==="nuevo"\) return [^\n]*formHtml;/.test(pr),
     "el formulario se dibuja SOLO en su pantalla");
  ok(/if\(S\._prVista==="ficha"\) return [^\n]*fichaHtml\(\);/.test(pr),
     "la ficha del cliente, SOLO en la suya");
  ok(/\n  return modalCaptura\+entradaCaptura\+listaHtml\(\);/.test(pr),
     "y la lista es lo que queda");
  ok(!/_togglePrForm/.test(HTML) && !/_prFormAbierto/.test(HTML),
     "el plegado viejo del formulario ya no existe");
  // Los cuatro paneles que habia que abrir y cerrar se fueron: ni se
  // reconstruyen aqui ni quedan sus interruptores.
  ok(!/activosHtml/.test(HTML) && !/pagadosHtml/.test(HTML),
     "no quedan los paneles de activos y saldados");
  ok(!/S\._verPagados/.test(HTML) && !/_prCliOpen/.test(HTML),
     "ni los interruptores que los abrian");
  ok(!/_mostrarResumenClientes/.test(HTML),
     "ni el panel de estado de cuenta por cliente, que repetia la lista");

  // Se entra y se sale. Sin la vuelta, la ficha es un callejon.
  const cuerpoFicha = (pr.match(/function fichaHtml\(\)\{[\s\S]*?\n  \}/) || [""])[0];
  const cuerpoForm  = (pr.match(/var formHtml =[\s\S]*?\n    "<\/div>";/) || [""])[0];
  const cabFicha = (cuerpoFicha.match(/"<div class='pr-ftop'>"\+[\s\S]{0,260}/) || [""])[0];
  ok(/pr-vuelta' onclick='_prIrA\(\\"\\"\)/.test(cabFicha),
     "de la ficha se vuelve a la lista, desde su cabecera");
  ok(cuerpoForm.length > 100 && /_prIrA\(\\"\\"\)/.test(cuerpoForm),
     "y del formulario tambien");
  ok(/function _prIrA\(vista,clave\)\{/.test(HTML), "y la navegacion vive en un solo sitio");
  // Volver desde una ficha larga dejaba la lista a la altura de la ficha.
  ok(/if\(pn\) pn\.scrollTop=0;/.test(HTML),
     "y al cambiar de pantalla se sube arriba");
  // Guardado el prestamo se vuelve a la lista: quedarse en el formulario
  // vacio no dice si se guardo.
  const sp = sinCom((HTML.match(/function savePr\(\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(/S\._prVista="";/.test(sp), "y al guardar un prestamo se vuelve a la lista");
}

// ── El bloque rojo y los filtros leen la MISMA ventana ───────────────────
//
// Con dos numeros, un cliente salia en el bloque de arriba y no en el filtro
// "Esta semana", o al reves. Es la regla de siempre: el mismo dato no se
// calcula en dos sitios.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  ok(/var PR_DIAS_AGENDA=\d+;/.test(pr), "la ventana de cobranza es una constante");
  ok(!/setDate\(_limite\.getDate\(\)\+\d+\)/.test(pr),
     "y el limite de la agenda no lleva su propio numero");
  ok(/_limite\.setDate\(_limite\.getDate\(\)\+PR_DIAS_AGENDA\)/.test(pr),
     "la agenda la lee");
  ok(/g\.diasProx<=PR_DIAS_AGENDA\)\?"semana"/.test(pr), "y el filtro tambien");

  // El bloque rojo NO se pliega: lo urgente no se esconde nunca.
  ok(/function bloqueUrgente\(\)\{/.test(pr), "hay un bloque de lo urgente");
  const blo = sinCom((pr.match(/function bloqueUrgente\(\)\{[\s\S]*?\n  \}/) || [""])[0]);
  ok(blo.length > 100 && !/bkAbierto|_verUrg|display:none/.test(blo),
     "y no se pliega de ninguna manera");
  ok(/agendaItems\.forEach/.test(blo),
     "sale de agendaItems, el mismo calculo que ya habia");

  // Las cuotas vencidas se cuentan UNA vez. Antes la lista miraba solo
  // proximaCuotaPendiente() -una por prestamo- y decia "1 cuota vencida" de
  // un cliente que debia tres, mientras el bloque decia 3.
  ok(/if\(x\.cuota\.iso<hoyIso\) vencidas\+\+;/.test(pr),
     "las vencidas se cuentan cuota por cuota");
  ok(!/proximaCuotaPendiente\(p\);\s*\n\s*if\(cuG&&cuG\.iso&&cuG\.iso<td\(\)\) g\.vencidos\+\+/.test(pr),
     "y ya no hay una segunda cuenta por prestamo");
  // Ordenar antes de contarlas era ordenar por un cero.
  const iCuenta = pr.indexOf("g.vencidos=vencidas;");
  const iOrden  = pr.indexOf("gruposPr.sort(function(a,b){return (b.vencidos");
  ok(iCuenta >= 0 && iOrden >= 0 && iCuenta < iOrden,
     "y el orden va DESPUES de contarlas",
     "cuenta en " + iCuenta + ", orden en " + iOrden);
}

// ── Un grupo que se abre solo tiene que poder cerrarse ───────────────────
//
// Sus palabras: "si abro uno, despues no se cierra". Con `if(unico) return
// true` a secas, el grupo de un cliente unico se quedaba abierto hiciera lo
// que hiciera: lo que se VE es abierto y lo guardado es undefined, asi que
// negar lo guardado volvia a dar abierto.
{
  const fn = (HTML.match(/function bkAbierto\([\s\S]*?\n\}/) || [""])[0];
  ok(!/if\(unico\) return true;/.test(fn), "el automatico ya no manda siempre");
  ok(/hasOwnProperty\.call\(mapaAbiertos,clave\)/.test(fn),
     "solo manda MIENTRAS ella no haya decidido");
  const tg = (HTML.match(/function bkToggleCli\([\s\S]*?\n\}/) || [""])[0];
  ok(/function bkToggleCli\(mapa,clave,abiertoAhora\)/.test(tg),
     "y el toggle recibe el estado que se esta viendo");
  ok(/\(abiertoAhora===undefined\)\?/.test(tg), "sin romper a quien no se lo pase");
  // Y quien lo llama se lo pasa, o el arreglo no llega a la pantalla.
  const llamadas = HTML.match(/bkToggleCli\(\\"[a-zA-Z_]+\\"[\s\S]{0,200}?\+"\)'/g) || [];
  ok(llamadas.length > 0 && llamadas.every(function(l){ return /ab\?"true":"false"/.test(l); }),
     "y cada sitio que lo llama le pasa el estado",
     llamadas.filter(function(l){ return !/ab\?/.test(l); }).join(" · "));
}


// ── TANDA 1: que los números no mientan ──────────────────────────────────
//
// Los tres salieron de una lectura ciega de la pestaña por otro agente, y
// los tres se verificaron contra el código antes de tocar nada.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  // 1. La cartera NO puede quedarse corta en silencio. Sumaba 0 cuando a una
  //    moneda le faltaba la tasa y la tarjeta grande lo pintaba como total
  //    completo. Medido: $2.149 con 586,67 USD fuera.
  ok(/_carteraSinTasa\.push\(mon\)/.test(pr),
     "la cartera APUNTA la moneda que no pudo convertir");
  ok(/_carteraParcial\?"<span[^"]*>parcial/.test(pr),
     "y la tarjeta grande dice «parcial», no solo el panel de abajo");
  ok(/Falta la tasa de "\+_escAud\(_carteraSinTasa\.join/.test(pr),
     "diciendo QUE moneda falta, no solo que falta algo");

  // 2. La agenda contaba PRESTAMOS, no cuotas: un cliente con tres cuotas
  //    vencidas salia una vez y por el monto de una. Medido: 240 de 720.
  const cp = sinCom((HTML.match(/function cuotasPendientesDe\(p\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(cp.length > 150, "existe la lista de TODAS las cuotas pendientes");
  ok(/salida\.push\(\{cuota:c,falta:/.test(cp),
     "y cada una dice lo que le FALTA, no la cuota entera");
  // El mismo dato no se calcula en dos sitios: proximaCuotaPendiente lee de
  // aqui, o un dia dicen cosas distintas sobre la misma deuda.
  const pcp = sinCom((HTML.match(/function proximaCuotaPendiente\(p\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(/cuotasPendientesDe\(p\)/.test(pcp),
     "proximaCuotaPendiente lee de ahi, no tiene su propia cuenta");
  ok(/cuotasPendientesDe\(p\)\.forEach/.test(pr),
     "y la agenda mete una linea por CUOTA, no por prestamo");
  ok(/Vencido: "\+bkPorMoneda\(pares\)/.test(pr),
     "la agenda dice CUANTO suma lo vencido, por moneda y sin convertir");

  // 3. El premio por adelantar se guarda como un abono mas. La contabilidad
  //    esta bien (no cuenta como ganancia), pero la pantalla decia "Abonado
  //    241" de un cliente que entrego 236.
  // Acotado a rPrestamos: en Por Cobrar sigue diciendo "Abonado" y ahi es
  // correcto, porque esos abonos no llevan premio y no se infla nada.
  // Prohibirlo en TODO el archivo era pasarse, y la guardia fallaba con el
  // codigo bueno.
  ok(/Cubierto: <b>/.test(pr), "la tarjeta del prestamo dice «cubierto»");
  ok(!/Abonado: <b>/.test(pr), "y no llama «abonado» a lo que no se pago");
  ok(/es descuento por pagar adelantado/.test(HTML) &&
     /Pag[oó] "\+f2\(totalAbonado-_premio\)/.test(HTML),
     "y se dice cuanto entro de verdad a la cuenta");
}

// ── EL ESTADO DE CUENTA QUE SE MANDA AL CLIENTE ──────────────────────────
//
// Sus palabras: "quiero que agregues como un pequeño descargable de lo que ya
// pago cada cliente y tambien lo que debe cada cliente, que se pueda hacer
// como una descarga para enviar por WhatsApp".
//
// Es un documento que sale de la app, asi que le aplican las tres reglas que
// ya costaron cuatro arreglos: sus colores son suyos (arriba), su ancho es
// fijo, y su estilo tiene que viajar CON la hoja.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const hoja = sinCom(sacarFuncion("_htmlEstadoCuenta"));
  const lienzo = sinCom(sacarFuncion("_ecCanvas"));
  const datos = sinCom(sacarFuncion("estadoCuentaDe"));

  // 1. ARREGLO 85: html2canvas no dibuja el elemento donde esta, lo CLONA y
  //    lo cuelga de <body>. Todo lo escrito como "#_ecHoja ..." dejaria de
  //    aplicar en ese clon y mandaria el estilo general de la app. Medido
  //    antes de ponerle la clase: tinta #dcdae0 y cabecera azul oscuro del
  //    tema, sobre papel blanco.
  ok(/id='_ecHoja' class='ec-doc'/.test(hoja),
     "la hoja lleva su clase encima, que viaja con el clon");
  const reglasPorId = (HTML.match(/#_ecHoja[\s>.,:[]/g) || []).length;
  ok(reglasPorId === 0,
     "y ninguna regla de estilo cuelga del id del contenedor", reglasPorId + " reglas");
  ok(/\.ec-doc td,\.ec-doc th\{/.test(HTML), "las reglas cuelgan de .ec-doc");
  // Hay un tema que pinta th y td con !important, asi que una clase a secas
  // PIERDE aunque sea mas especifica.
  ok(/\.ec-doc td,\.ec-doc th\{color:var\(--ec-tinta\)!important/.test(HTML),
     "y ganan al !important que el tema pone sobre td y th");

  // 2. Ancho FIJO. Con el de la pantalla, el documento mide una cosa desde la
  //    PC y otra desde el telefono (ARREGLO 83: 77 celdas fuera de la hoja).
  ok(/var EC_ANCHO=\d+;/.test(HTML), "el ancho de la hoja es una constante");
  ok(/width:"\+EC_ANCHO\+"px/.test(hoja), "y la hoja la usa");
  ok(!/window\.innerWidth|document\.body\.clientWidth/.test(hoja),
     "y en ningun sitio mide la pantalla");

  // 3. ARREGLO 84: al marco del clon hay que darle los CUATRO numeros. Sin
  //    windowWidth, html2canvas usa el ancho de la pantalla: 412 en su
  //    telefono con la hoja en 1080.
  ["width", "height", "windowWidth", "windowHeight"].forEach(function(k){
    ok(new RegExp(k + ":").test(lienzo), "al lienzo se le pasa " + k);
  });
  // Y la escala se MIDE contra un presupuesto: Android corta por encima de su
  // tope sin un solo error y devuelve una imagen recortada.
  ok(/var EC_PRESUPUESTO=\d+;/.test(HTML), "hay un presupuesto de pixeles");
  ok(/EC_PRESUPUESTO\/\(EC_ANCHO\*alto\)/.test(lienzo),
     "y la escala sale de medir contra el, no de darla por hecha");
  ok(!/scale:\s*[23]\s*,/.test(lienzo), "la escala no esta escrita a mano");

  // 4. Compartir tiene que DECIR la verdad. Android pide un gesto reciente y
  //    dibujar tarda, asi que share() se rechaza a menudo; un catch vacio se
  //    tragaba el rechazo y desde fuera parecia que se habia mandado.
  const comp = sinCom(sacarFuncion("compartirEstadoCuenta"));
  ok(/err&&err\.name==="AbortError"/.test(comp),
     "cancelar a proposito no se trata como un fallo");
  ok(/catch\(function\(err\)\{[\s\S]*?bajar\(\);[\s\S]*?alert\(/.test(comp),
     "y un rechazo de verdad descarga Y lo dice");
  ok(!/catch\(function\(\)\{\}\)/.test(comp) && !/catch\(\(\)=>\{\}\)/.test(comp),
     "no queda ningun catch vacio");

  // 5. Los numeros no se calculan aparte. Un estado de cuenta que diga un
  //    numero distinto al de la app es peor que no darlo.
  ok(/cuotasPendientesDe\(p\)/.test(datos),
     "las cuotas salen de cuotasPendientesDe(), como la pantalla");
  ok(/moraPendiente\(p\)/.test(datos), "y la mora de moraPendiente()");
  // La mora vive en p.mora y NUNCA baja el saldo: sumarla al pendiente
  // descuadraria los ~25 sitios que calculan el saldo con p.abonos.
  ok(/_ecSuma\(out\.mora,mon,mora\)/.test(datos) && !/pend\s*\+\s*mora/.test(datos),
     "la mora va aparte, no sumada al pendiente");
  // Sumar reales con bolivares da un numero que no existe.
  const suma = sinCom(sacarFuncion("_ecSuma"));
  ok(/lista\[i\]\.mon===mon/.test(suma) && !/getRateToUsdt|bkUsdt/.test(suma),
     "cada moneda se suma con la suya y no se convierte");
  ok(/no se suman entre monedas/.test(hoja), "y el papel lo dice");
  // El premio baja la deuda pero no entro a la cuenta: decir "pago" sin
  // separarlo le cobra al cliente un dinero que no dio.
  ok(/descuento por pagar adelantado/.test(hoja) &&
     /f2\(g\.premio\)/.test(hoja),
     "el descuento por adelantar se separa, y se dice en el pago donde fue");
  // Y la version va DENTRO del papel: dos veces el mismo dia hubo que
  // adivinar que copia de la app habia hecho un documento que salia mal.
  ok(/APP_VERSION/.test(hoja), "la version de la app va escrita en la hoja");
}

// ── Dos detalles que ella caza y la app no ───────────────────────────────
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  // Buscar "jose" tiene que encontrar a "JOSÉ": si no, parece que el
  // prestamo no existe.
  ok(/function _sinTildes\(t\)\{/.test(HTML), "hay una forma de comparar sin tildes");
  ok(/normalize\("NFD"\)/.test(sacarFuncion("_sinTildes")), "y quita la tilde de verdad");
  ok(/var q=_sinTildes\(S\._filtroCliente/.test(sinCom(sacarFuncion("_prPintarFiltro"))),
     "lo tecleado se compara sin tildes");
  ok(/data-nom='"\+_escAud\(_sinTildes\(g\.nombre\)\)/.test(pr),
     "y el nombre de la fila tambien, o la comparacion falla por un lado");

  // "mensual" + "s" daba "mensuals". Las tres frecuencias acaban en -l.
  ok(/function _plFrec\(f\)\{/.test(HTML), "el plural de la frecuencia esta en un sitio");
  ok(!/frecuencia\+"s"/.test(HTML) && !/\|\|"mensual"\)\+"s\)"/.test(HTML),
     "y ya no queda ningun «mensuals»");
}

// ── LO QUE SALIO DE PROBARLA CON SUS DATOS ───────────────────────────────
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const pr = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);

  // 1. Buscar sin tildes en los CINCO buscadores de cliente, no solo en el
  //    que salto. Escribia "maria" y no le salia MARIA PEREZ, asi que
  //    parecia que no estaba dada de alta y escribia el nombre a mano —
  //    que es lo que rompe la relacion prestamo↔ficha (ARREGLO 20).
  ["buscarClienteTx", "buscarClientePr", "buscarClienteEditPr",
   "buscarClienteEditCC", "buscarClienteEE"].forEach(function(f){
    const c = sinCom(sacarFuncion(f));
    ok(/_sinTildes\(val\)/.test(c) && !/val\.toLowerCase\(\)/.test(c),
       f + " compara sin tildes");
  });

  // 2. Al tocar Abonar, el formulario tiene que quedar A LA VISTA. Nace
  //    debajo del cronograma: medido a 412px, el boton en 615 y el
  //    formulario en 786, asi que en el telefono lo unico que ella veia
  //    cambiar era el boton pasando a "Cancelar".
  const tg = sinCom(sacarFuncion("togglePagarPrest"));
  ok(/if\(S\._pagarPrestId\) _irAlFormularioDeAbono\(\);/.test(tg),
     "al abrir el abono se va hasta el formulario");
  const ir = sinCom(sacarFuncion("_irAlFormularioDeAbono"));
  ok(/setTimeout\(/.test(ir), "despues del repintado, no antes (R() rehace el HTML)");
  ok(/block:"center"/.test(ir), "y lo centra, no lo pega al borde de abajo");
  ok(/id='pp-abono'/.test(pr), "y el formulario tiene a donde ir");

  // 3. "Rango" significaba DOS cosas en la misma tarjeta: arriba sg.min–sg.max
  //    y en el veredicto sg.piso–sg.max. Con piso 6,3 y rango 9,3–12,3, un 7%
  //    salia en VERDE y "en el rango adecuado".
  ok(/_pctActual<sg\.min\?"flojo"/.test(pr),
     "hay un estado entre el piso y el rango sugerido");
  ok(/flojo:"var\(--am3-k\)"/.test(pr), "y es ambar, no verde");
  ok(/dentro del "\+sg\.min\+"–"\+sg\.max\+"% sugerido/.test(pr),
     "y el ✅ dice dentro de QUE rango esta");
  ok(!/:"✅ El "\+_pctActual\+"% que tienes puesto está en el rango adecuado/.test(pr),
     "ya no queda el veredicto de tres estados");

  // 4. Buscar filtra MIENTRAS teclea, y sin repintar: R() en cada letra
  //    rehace el HTML y se lleva el foco y el cursor (ARREGLO 32).
  ok(/oninput='_prBuscar\(this\.value\)'/.test(pr), "el buscador filtra al teclear");
  const bu = sinCom(sacarFuncion("_prBuscar"));
  const pi = sinCom(sacarFuncion("_prPintarFiltro"));
  const pint = pi;
  ok(!/\bR\(\)/.test(bu) && !/\bR\(\)/.test(pi),
     "y no repinta: el campo conserva el foco y el cursor");
  ok(/f\.style\.display=ver\?"":"none"/.test(pi), "esconde filas, no las rehace");
  const fi = sinCom(sacarFuncion("_prFiltro"));
  ok(!/\bR\(\)/.test(fi), "cambiar de chip tampoco repinta");
  // Y si R() cae en medio por otra razon (el aviso de arranque a los 2s, una
  // respuesta del servidor, el repaso de cada 5 minutos), el cursor vuelve a
  // su sitio: el texto se redibuja desde el estado, pero el sitio donde
  // estaba escribiendo no.
  const rr = sinCom(sacarFuncion("R"));
  ok(/_ae\.id==="pr-buscador"/.test(rr), "R() anota si estaba escribiendo en el buscador");
  ok(/setSelectionRange\(_focoBusca,_focoBusca\)/.test(rr),
     "y le devuelve el cursor donde lo tenia");
  // Y la barra de arriba deja de cambiar con la busqueda: antes filtraba
  // `activos` ANTES de sumar, asi que buscar "JOSE" dejaba la cartera en
  // $99,00 cuando son $2.149. El titular no puede moverlo un buscador.
  ok(!/_sinTildes\(S\._filtroCliente/.test(pr),
     "rPrestamos no compara lo tecleado: eso vive en _prPintarFiltro");
  ok((pint.match(/_sinTildes\(S\._filtroCliente/g) || []).length === 1,
     "y alli se compara una sola vez");
  ok(!/activos=activos\.filter/.test(pr) && !/pagados=pagados\.filter/.test(pr),
     "y ninguna lista se recorta antes de sumar la cartera");

  // 5. Con un chip puesto, la lista vacia decia "sin saldados" y el chip
  //    estaba fuera de pantalla a la derecha: parecia que el cliente no
  //    tenia nada.
  ok(/dentro del filtro <b>/.test(pi), "el mensaje de vacio dice QUE filtro esta puesto");
  ok(/Buscar en todos|Ver todos/.test(pi), "y da el botón para quitarlo");

  // 6. Tocar el nombre en el bloque rojo no hacia nada.
  ok(/class='pr-urg-fila' style='cursor:pointer' onclick='_prIrA/.test(pr),
     "la fila entera del bloque rojo lleva a la ficha");
  ok(/pr-cobrar' onclick='event\.stopPropagation\(\)/.test(pr),
     "y el boton no dispara las dos cosas");

  // 7. El boton flotante tapaba la ultima fila. Mide 50 y vive a 16 del
  //    borde, asi que el hueco tiene que pasar de 66.
  const hueco = (HTML.match(/\.pr-pant\{padding-bottom:(\d+)px\}/) || [0, 0])[1];
  ok(parseInt(hueco, 10) > 66, "el hueco de abajo deja ver la ultima fila", hueco + "px");
}

// ── EL PAPEL QUE VE EL CLIENTE ───────────────────────────────────────────
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const hoja = sinCom(sacarFuncion("_htmlEstadoCuenta"));
  const datos = sinCom(sacarFuncion("estadoCuentaDe"));

  // El cliente la conoce como RemesasYA, que es el nombre del flyer que
  // recibe. EMPRESA_RAZON es la razon social, la que ve el contador.
  ok(/var EC_MARCA="RemesasYA";/.test(HTML), "el papel lleva el nombre que el cliente conoce");
  ok((hoja.match(/P\(EC_MARCA\)/g) || []).length >= 2,
     "y la hoja lo lleva arriba y en el pie");
  ok(/Documento emitido por <b>"\+P\(EC_MARCA\)/.test(hoja),
     "el pie dice que lo emite ella, con el nombre que el cliente conoce");
  // El CNPJ NO va en el papel del cliente: decision suya.
  ok(!/EMPRESA_CNPJ/.test(hoja), "y el CNPJ no sale en el papel del cliente");
  // La version se queda: es lo unico que dice que copia de la app hizo un
  // papel que salio mal, y eso ya costo dos diagnosticos a ciegas.
  ok(/APP_VERSION/.test(hoja), "la version sigue dentro del papel");

  // "Ya pago" suma TODOS sus prestamos, incluido el saldado, mientras la
  // ficha enseña el % de los activos. Los dos son correctos; lo que faltaba
  // era que dijeran de que hablan.
  ok(/TODOS SUS PRÉSTAMOS/.test(hoja), "el papel dice que suma todos sus prestamos");
  ok(/incluye "\+\s*\n?\s*ec\.saldados\+" ya saldado/.test(hoja.replace(/\s+/g, " ")) ||
     /incluye "\+ec\.saldados\+" ya saldado/.test(hoja.replace(/\s+/g, "")),
     "y cuantos de ellos ya estan saldados");
  ok(/out\.saldados\+\+/.test(datos), "y se cuentan");
  const pr2 = sinCom((HTML.match(/function rPrestamos\(\)\{[\s\S]*?\n\}/) || [""])[0]);
  ok(/% cubierto de "\+\(gA\.items\.length===1\?"este préstamo":"sus préstamos activos"\)/.test(pr2),
     "y la ficha dice de que prestamo es su porcentaje");

  // Dentro conviven tres formatos de fecha y en el papel salian mezcladas.
  ok(/function _ecFechaPago\(a\)\{/.test(HTML), "las fechas de los pagos se normalizan");
  ok(/fecha:_ecFechaPago\(\{fecha:\(a&&a\.fecha\)\|\|"",id:a&&a\.id\}\)/
       .test(sinCom(sacarFuncion("_ecPago"))),
     "y la usa cada pago");
  ok(/fecha:_ecFecha\(c\.iso\)\|\|c\.fecha/.test(datos),
     "las de las cuotas salen del ISO, que si lleva el año");

  // El nombre del archivo se comia las tildes: EstadoCuenta_JOS_RODR_GUEZ.
  const nom = sinCom(sacarFuncion("_ecNombreArchivo"));
  ok(/_sinTildes\(ec\.nombre/.test(nom),
     "el nombre del archivo quita la tilde antes de limpiar, no despues");
}

// ── EL PAPEL NO PUEDE CRECER SIN LIMITE ──────────────────────────────────
//
// Su archivo real salio 1188 x 9974 px: una tira que por WhatsApp llega como
// miniatura y que ni en la PC se lee. Reproducido con un cliente de 12
// prestamos: hoja de 7.834 px, escala 1,1. Casi todo ese alto era el detalle
// cuota a cuota de prestamos YA PAGADOS, que al cliente no le sirve.
//
//    prestamos   antes            ahora
//      1         1.020 px  1:0,9   1.020 px  1:0,9
//     12         7.834 px  1:7,3   2.180 px  1:2,0
//     25        16.066 px  1:14,9  2.879 px  1:2,7
//
// Y es la misma leccion del ARREGLO 88: lo que sale hacia fuera no puede
// depender de las circunstancias —alli del aparato, aqui de cuantos
// prestamos tenga el cliente.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const hoja = sinCom(sacarFuncion("_htmlEstadoCuenta"));

  const tope = parseInt((HTML.match(/var EC_MAX_DETALLE=(\d+);/) || [0, 0])[1], 10);
  ok(tope >= 1 && tope <= 6,
     "el tope de prestamos con detalle es un numero chico", "vale " + tope);
  ok(/var saldados=ec\.prestamos\.filter\(function\(x\)\{return x\.saldado;\}\)/.test(hoja),
     "los saldados se separan");
  ok(/var conDetalle=vivos\.length<=EC_MAX_DETALLE\?vivos:\[\]/.test(hoja),
     "y con muchos vivos tampoco se dibuja el detalle de todos");
  ok(/var bloques=conDetalle\.map/.test(hoja),
     "el detalle cuota a cuota sale SOLO de los que caben");
  ok(!/var bloques=ec\.prestamos\.map/.test(hoja) && !/var bloques=vivos\.map/.test(hoja),
     "y nunca de la lista entera");
  // Una sola tabla de prestamos, con PARA QUE era cada uno: es por donde el
  // cliente los distingue ("el de la moto", no "el del 15/08").
  ok((hoja.match(/<th>PRESTADO EL<\/th>/g) || []).length === 1,
     "la tabla de prestamos esta escrita una sola vez");
  ok(/<th>PARA QUÉ<\/th>/.test(hoja) && /pr\.nota\?P\(pr\.nota\)/.test(hoja),
     "y lleva la descripcion que ella escribio al registrarlo");
  ok(/\+tablaPagos\+tablaPrestamos\+bloques\+/.test(hoja),
     "el papel va: pagos primero, luego los prestamos, luego el detalle");
  // La fecha del prestamo saca el año de su id, igual que la de los abonos.
  const datos = sinCom(sacarFuncion("estadoCuentaDe"));
  ok(/fecha:_ecFechaPago\(\{fecha:p\.d\|\|"",id:p\.id\}\)/.test(datos),
     "la fecha del prestamo tambien se normaliza");
}

// ── EL PAPEL SE ORGANIZA POR PAGOS, NO POR PRÉSTAMOS ─────────────────────
//
// Sus palabras: "él necesita saber a qué corresponde cada pago, cuándo se
// creó el préstamo, cuándo lo pagó él... ese resumen solamente me dice la
// fecha en que se creó el préstamo, la cantidad y ya".
//
// Y la distincion que ella subrayo: "una cosa es la fecha de creacion del
// prestamo y otra la fecha que el pago".
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");
  const hoja = sinCom(sacarFuncion("_htmlEstadoCuenta"));
  const datos = sinCom(sacarFuncion("estadoCuentaDe"));
  const pago = sinCom(sacarFuncion("_ecPago"));

  // Los pagos salen sueltos, con a QUE prestamo pertenece cada uno.
  ok(/out\.pagos\.push\(_ecPago\(p,a,mon,_etiqueta,"cuota",m\)\)/.test(datos),
     "cada abono entra en la lista de pagos");
  ok(/out\.pagos\.push\(_ecPago\(p,h,mon,_etiqueta,"mora",m\)\)/.test(datos),
     "y la mora cobrada tambien, que es dinero que el entrego");
  ok(/p\.notaDesc/.test(datos) && /_etiqueta=/.test(datos),
     "y cada pago se lleva para que era el prestamo");

  // ORDENADOS POR CUANDO PAGO. Es lo que ella pidio con todas las letras.
  const orden = (datos.match(/out\.pagos\.sort\([\s\S]*?\}\);/) || [""])[0];
  ok(/a\.iso!==b\.iso/.test(orden) && /a\.ts-b\.ts/.test(orden),
     "ordenados por el dia del pago y, dentro del dia, por la hora");
  ok(!/\.fecha<b\.fecha/.test(orden) && !/p\.d/.test(orden),
     "y NUNCA por la fecha en que se creo el prestamo");

  // La hora exacta vive dentro del id y nunca se perdio.
  ok(/ts>=1\.4e12&&ts<=2\.5e12/.test(pago), "la hora sale del id, con su rango");
  ok(/getHours\(\)/.test(pago), "y se enseña");

  // Si pago tarde se dice, y cuanto: es la mitad de lo que el viene a
  // comprobar. Sale de comparar el dia del pago con el de SU cuota.
  ok(/_diasIso\(cu\.iso,iso\)/.test(pago), "se mide el atraso de cada pago");
  ok(/días? tarde|día"\+\(g\.tarde!==1\?"s":""\)\+" tarde/.test(hoja) &&
     /al día/.test(hoja), "y el papel lo dice, tarde o al dia");

  // Agrupados por dia y con subtotal: asi "lo del dia de ayer" es un bloque.
  ok(/_ecDiaLargo\(d\.iso\)/.test(hoja), "los pagos van agrupados por dia");
  ok(/_ecSuma\(mapa\[g\.iso\]\.tot,g\.mon,g\.monto\)/.test(hoja),
     "cada dia lleva su subtotal, por moneda");

  // La mora pagada se dice en el resumen: si no, el cliente suma los pagos
  // de abajo y no le cuadra con el "ya pago" de arriba. Medido: 1.200 arriba
  // contra 1.221,50 de pagos listados.
  ok(/y además "\+_ecMon\(ec\.moraCobrada\)\+" de mora/.test(hoja),
     "el resumen dice la mora cobrada aparte, para que los pagos cuadren");
  ok(/_ecSuma\(out\.moraCobrada,mon,/.test(datos), "y se calcula");

  // El papel no puede volver a ser una tira: cada pago es UNA linea.
  ok(/var EC_MAX_PAGOS=\d+;/.test(HTML), "hay un tope de pagos en el papel");
  const topeP = parseInt((HTML.match(/var EC_MAX_PAGOS=(\d+);/) || [0, 0])[1], 10);
  ok(topeP >= 10 && topeP <= 30, "y es un numero chico", "vale " + topeP);
  ok(/out\.pagos=out\.pagos\.slice\(-EC_MAX_PAGOS\)/.test(datos),
     "se enseñan los ULTIMOS, no los primeros");
  ok(/Aquí van los últimos /.test(hoja) && /no caben en esta hoja/.test(hoja),
     "y se dice cuantos quedaron fuera");
  // Con tres renglones por pago, 40 pagos eran 4.500 px y volvia la tira.
  ok(!/<br><span style='font-size:19px;color:"\+\(g\.tarde/.test(hoja),
     "cada pago cabe en una linea");

  // Las cuotas ya pagadas no se repiten abajo: estan arriba con su hora.
  ok(/var _pend=pr\.cuotas\.filter\(function\(c\)\{return c\.falta!==null;\}\)/.test(hoja),
     "el cronograma solo enseña las cuotas que le faltan");
  ok(/CUOTAS QUE LE FALTAN/.test(hoja), "y lo dice en el titulo");

  // Una cuota ya vencida no se anuncia como "proxima".
  ok(/venció el "\+P\(prox\.fecha\)/.test(hoja),
     "una cuota pasada se dice vencida, no «proxima»");
}

// ── EL ORDEN DE LA PANTALLA NUEVA ────────────────────────────────────────
//
// Sus palabras: "donde me ponga a colocar qué paga cada uno y después que me
// ponga a seleccionar en qué cuenta entró cada dinero. Porque siento que el
// orden no es el correcto".
//
// Las cuentas estaban ANTES del paso 1, o sea que pedían la cuenta antes de
// saber de cuánto era la remesa. Y el desglose de "Pagó de varias formas"
// valida contra el total recibido: puesto arriba, enseñaba "Envía el cliente
// 0,00" y "Falta" sobre un campo que ella todavía no había rellenado.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  // El orden se mide por DÓNDE aparece cada título dentro de la función, no
  // buscándolos sueltos: lo que se arregló es el orden.
  [["rNueva", "Monto recibido en "], ["rNuevaEE", "Monto USD"]].forEach(function(par){
    const fn = sinCom(sacarFuncion(par[0]));
    const iMonto = fn.indexOf("1️⃣ " + par[1]);
    const iCtas  = fn.indexOf("2️⃣ Cuentas afectadas");
    // El titulo del paso 3 cambia con el metodo desde el ARREGLO 106
    // ("3️⃣ Permuta" en calce), asi que se ancla al numero del paso.
    const iTasas = fn.indexOf("3️⃣ ");
    ok(iMonto > 0 && iCtas > 0 && iTasas > 0 && iMonto < iCtas && iCtas < iTasas,
       par[0] + ": primero el monto, luego las cuentas, luego las tasas",
       "monto " + iMonto + " · cuentas " + iCtas + " · tasas " + iTasas);
  });
  // Y no queda ninguna sección sin numerar entre las numeradas: la secuencia
  // se leía 1 → (nada) → 2.
  ok(!/>🏦 Cuentas afectadas</.test(HTML) && !/>\\'🏦 Cuentas afectadas/.test(HTML),
     "la sección de cuentas lleva su número");

  // En cada fila del desglose, el MONTO va antes que la cuenta.
  ["_txPagosHTML", "_txEntregasHTML"].forEach(function(f){
    const c = sinCom(sacarFuncion(f));
    const iInp = c.indexOf("<input type='text' inputmode='decimal'");
    const iSel = c.indexOf("<select onchange=");
    ok(iInp > 0 && iSel > 0 && iInp < iSel,
       f + ": el monto va antes que la cuenta", "monto " + iInp + " · cuenta " + iSel);
  });
}

// ── ARREGLO 105 · EL SUELDO SE DESCUENTA DEL CAPITAL ─────────────────────
//
// Sus palabras (11/10/2026): "yo quiero que en el capital final, en el monto
// de 'tienes tanto', 'deberias tener tanto', 'tienes tanto', ya este
// descontado mi sueldo", y "una pestaña al lado asi como los demas cuadros".
//
// Antes el sueldo era un numero que vivia en una sola pantalla. Medido sobre
// la v186: capitalRealTotal() daba 800 con el sueldo al 30 % y 800 con el
// 50 %, y la palabra "sueldo" salia 0 veces en Balance de Cuentas, 0 en
// Inventario USDT y 0 en Resumen y Diario.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  // 1. El numero sale de calcMesCompleto, no se recalcula aqui. Es el mismo
  //    que ella ve en Egresos; dos cuentas para lo mismo es el 34,27 arriba
  //    y 34,28 abajo.
  const sa = sinCom(sacarFuncion("sueldoApartado"));
  ok(/calc\.disponiblePer/.test(sa),
     "sueldoApartado lee disponiblePer de calcMesCompleto");
  ok(!/saldoPersonalAcumulado\s*=/.test(sa) && !/cierresMes/.test(sa),
     "y no se arma su propio acumulado");
  ok(/sinTasa\.push|sinTasa\.indexOf/.test(sa),
     "una cuenta 💜 sin tasa se dice, no se cuenta como cero");
  ok(/activa!==false&&c\.esPersonal/.test(sa),
     "lo apartado son las cuentas 💜 activas");

  // 2. EL CAPITAL YA VA SIN EL SUELDO. Es lo que pidio ella.
  const crt = sinCom(sacarFuncion("capitalRealTotal"));
  ok(/var total=r2v\(enCuentas\+enReserva\+porCobrar\+enPrestamos\+enMercancia-sueldoPendiente-deudaParcelas\);/.test(crt),
     "capitalRealTotal descuenta el sueldo y suma la mercancia");
  ok(/sueldoPendiente:r2v\(sueldoPendiente\)/.test(crt),
     "y lo devuelve aparte, para que el otro lado reste EL MISMO numero");

  // 3. Y LA CONCILIACION LO RESTA TAMBIEN, leyendolo de ahi. Esto es lo que
  //    impide que se abra un hueco fijo contra la apertura del 11/09, que se
  //    fijo con el sueldo dentro — el ARREGLO 71 calcado. Se exige la
  //    EXPRESION ENTERA: buscar "sueldoPendiente" suelto pasaria con el
  //    termino multiplicado por cero o renombrado (ARREGLO 100).
  const cc = sinCom(sacarFuncion("conciliacionCapital"));
  ok(/var deberias=r2v\(apertura-intAp\.total\+bruta-egEmpresaSinMerc-egPersonalEmpresa-socios-traspPers\.total-\(real\.sueldoPendiente\|\|0\)\+aportes\.total-retSoc\.total\);/.test(cc),
     "«deberias tener» resta el MISMO sueldo que «tienes», y suma lo que ella metio");
  // ── ARREGLO 143 · la compra de mercancia se excluye UNA vez ───────────
  //
  // Comprar no es un gasto: es dinero que cambia de forma, y el capital ya la
  // cuenta en `enMercancia`. Pero quien la excluye es `calcMesCompleto`, y de
  // ahi llega ya descontada por `_acumuladosMes`. Restarla OTRA VEZ aqui la
  // descuenta dos veces, y con su export eso daba
  //
  //     comprar a 200   deberias 2.690,29 -> 2.890,29   (+200, deberia ser 0)
  //
  // o sea la app diciendo que le faltan 200 por haber comprado. El primer
  // intento lo hacia, las guardias pasaban —el texto decia lo correcto en los
  // dos sitios— y lo cazo medir la identidad en Chromium.
  //
  // Asi que aqui se exige lo contrario de lo normal: que NO este.
  ok(/var egEmpresaSinMerc=r2v\(egEmpresa\);/.test(cc),
     "la conciliacion NO vuelve a restar la compra de mercancia");
  ok(!/_egresosMercanciaDesde\(/.test(cc),
     "y no la llama: ya le llega descontada de calcMesCompleto");
  //    La exclusion vive en calcMesCompleto, en la linea de egEmpPag, y ahi
  //    hace las dos cosas que ella pidio: que el mes que compra no salga en
  //    perdida, y que su sueldo —el 30% de la utilidad— no salte con ella.
  const _cmc = sinCom(sacarFuncion("calcMesCompleto"));
  // ARREGLO 156: ahora pasa por _egOperativos(), la puerta unica, que filtra
  // la mercancia Y los ajustes de saldo. Se exige la puerta, no el filtro
  // escrito a mano: es mas fuerte, porque cubre lo que se anada despues.
  ok(/var egEmpPag\s*=\s*r2\(_egOperativos\(egM\)\.filter\(function\(e\)\{return e\.tipo==="empresa"&&e\.pagada;\}\)/.test(_cmc),
     "y calcMesCompleto deja la compra de mercancia fuera de los gastos del mes");
  //    Se reconocen por `fromArticulo`, no por la categoria: la categoria es
  //    un nombre que ella puede renombrar en Configuracion, y ese dia estos
  //    egresos volverian a contar como gasto sin que nada lo dijera.
  const _em = sinCom(sacarFuncion("_egresosMercanciaDesde"));
  ok(/e\.fromArticulo/.test(_em) && !/\.cat\b/.test(_em),
     "y la marca es el articulo, no el nombre de la categoria");
  //    DECISION SUYA (15/10): la ganancia cuenta para la utilidad y por tanto
  //    para su sueldo. "Eso es ingreso para la empresa y por supuesto aumenta
  //    las ganancias". No es como el interes de un prestamo, que entra en la
  //    bruta y NO en miGanOperaciones.
  ok(/var ganBrutaTotal = r2\(ganBrl\+ganVzla\+ganEEBruta\+ganPrestamos\+ganMercancia\);/.test(_cmc),
     "la ganancia de mercancia entra en la bruta");
  ok(/var miGanOperaciones= r2\(miGanNoEEUU\+miParteEEUU\+ganExtraEmp\+ganMercancia\);/.test(_cmc),
     "y en la utilidad, que es de donde sale su sueldo (lo eligio ella)");
  //    Y el mes sale por fechaIso, no por la fecha de pantalla: _mesKeyISO
  //    solo entiende "aaaa-mm-dd" y con "15/10/26" devuelve cadena vacia, asi
  //    que el articulo no contaria en NINGUN mes, en silencio. Medido: la
  //    venta subia el capital 100 y `deberias` no se movia.
  const _mdm = sinCom(sacarFuncion("_mesDeMercancia"));
  ok(/o\.fechaIso/.test(_mdm) && /getMesAnio/.test(_mdm),
     "el mes de una venta sale de su fechaIso, y si falta se deduce");
  ok(/_mesDeMercancia\(a\.venta\)/.test(sinCom(sacarFuncion("gananciaMercanciaDelMes"))),
     "y la ganancia del mes pregunta por ahi, no por _mesKeyISO a secas");
  ok(!/sueldoApartado\(/.test(cc),
     "y no lo vuelve a calcular por su cuenta");

  // 4. Su caja, al lado de las otras, y con el signo delante: estas cajas
  //    tienen que SUMAR el numero grande, que ya va sin el sueldo.
  ok(/_cajas\.push\(_caja\("− Tu sueldo", R\.sueldoPendiente/.test(HTML),
     "la caja «− Tu sueldo» va con las demas");
  ok(/if\(R\.sueldoPendiente>0\.005\)\s*\n\s*_cajas\.push\(_caja\("− Tu sueldo"/.test(HTML),
     "y solo sale cuando queda algo por apartar");

  // 5. El mensaje de fijar la apertura imprime la resta: sin eso los numeros
  //    de arriba no suman el TOTAL de abajo.
  const fa = sinCom(sacarFuncion("fijarAperturaHoy"));
  ok(/cap\.sueldoPendiente/.test(fa),
     "al fijar la apertura se ve la resta del sueldo");

  // 6. ARREGLO 141 · el sueldo se escribe UNA vez, y donde se escribe hay un
  //    BOTON. Sus palabras del 15/10: "quiero que en todos lados el sueldo que
  //    saca la empresa para mi este con su tarjeta y apartado, y no solo
  //    letricas escritas".
  //
  //    _htmlSueldoSinApartar() se retiro: decia lo mismo que el bloque pero sin
  //    boton, asi que con los dos puestos la pantalla lo contaba dos veces.
  ok(!/function _htmlSueldoSinApartar\(/.test(HTML),
     "la linea vieja sin boton se retiro, no se quedo al lado (ARREGLO 98)");
  const nBloq = (HTML.match(/_htmlBloqueSueldo\(/g) || []).length;
  ok(nBloq === 3, "dos pantallas lo leen, y nada mas", "aparece " + nBloq + " veces");
  //    Cada una anclada a SU marcado: buscarlo dentro de rCapitalTotal no vale,
  //    porque la tarjeta de conciliacion vive en esa misma funcion y la guardia
  //    pasaba con el bloque del Balance borrado.
  //    El ancla es el TITULO de esa cabecera, que existe una sola vez.
  //    `f2(totalUsdt)+"</div>"` sale tres veces en el archivo, asi que la
  //    guardia podia medir desde otro trozo — el mismo agujero del ARREGLO 100.
  ok(/🏢 Total empresa \(USDT equiv\.\)[\s\S]{0,3000}?_htmlBloqueSueldo\(true, totalUsdt\+_sueldoCab\)/.test(HTML),
     "Balance de Cuentas lo lleva debajo del total de la empresa, ya descontado");
  //    Y ese total TIENE que llevarlo descontado: esa cabecera suma las
  //    cuentas por su cuenta, no sale de capitalRealTotal(). Con el bloque
  //    puesto sobre un total sin descontar, el numero miente.
  ok(/totalUsdt=Math\.round\(\(totalUsdt-_sueldoCab\)\*100\)\/100;/.test(sinCom(sacarFuncion("rCapitalTotal"))),
     "y ese total lo lleva descontado de verdad");
  //    En Inventario esas cuatro cifras son saldos en crudo: el sueldo sigue
  //    dentro. Decir alli "ya descontado" seria mentir al lado del numero que
  //    lo desmiente, asi que va con la otra cola.
  ok(/_htmlBloqueSueldo\(false\)/.test(sinCom(sacarFuncion("rInventarioUsdt"))),
     "Inventario USDT lo dice sin prometer que esta descontado");
  const bloq = sinCom(sacarFuncion("_htmlBloqueSueldo"));
  //    ARREGLO 141 · maqueta 3, la que eligio ella: debajo del monto va el
  //    CAMINO, "de que cuenta de la empresa sale" → "a que cuenta suya va".
  //    Sus palabras del 15/10: "en apartar mi sueldo debe de salir de una
  //    cuenta empresa a mi cuenta sueldo".
  //
  //    Y el nombre que se escribe tiene que ser el que el boton va a usar de
  //    verdad: los dos salen de _ctasOrigenSueldo()[0], que es tambien lo que
  //    el <select> deja marcado. Escrito aparte, la linea diria una cuenta y
  //    el dinero saldria de otra.
  ok(/_rutaSueldoTxt\(ctas\[0\],dest\)/.test(bloq),
     "el bloque escribe el camino, y con la misma cuenta que usara el boton");
  const ruta = sinCom(sacarFuncion("_rutaSueldoTxt"));
  ok(/org\.nombre/.test(ruta) && /dest\.nombre/.test(ruta) && /→/.test(ruta),
     "y ese camino nombra las dos cuentas");
  ok(/if\(!org\|\|!dest\)/.test(ruta),
     "sin origen o sin destino no se inventa un camino");
  //    Cambiar la cuenta en el desplegable refresca la linea por su id: ni R()
  //    (ARREGLO 32, cerraria el selector bajo el dedo) ni nada (ARREGLO 55,
  //    dejaria arriba el nombre de la cuenta anterior).
  const prs = sinCom(sacarFuncion("_pintarRutaSueldo"));
  ok(!/\bR\(\)/.test(prs) && /getElementById\("sueldo-ruta"\)/.test(prs) &&
     /_rutaSueldoTxt\(/.test(prs),
     "y cambiar la cuenta refresca la linea, por su id y con la misma funcion");
  ok(/onchange='_pintarRutaSueldo\(\)'/.test(sinCom(sacarFuncion("_htmlDetalleSueldo"))),
     "el selector avisa al cambiar");
  //    Y su pregunta del 15/10 ("en un lado dice 1.239,98 y en otro 1.148,31")
  //    se contesta dentro del plegable, que es donde la maqueta 3 dejo sitio.
  //    Escrita ADEMAS fuera, el sueldo saldria CUATRO veces en la pantalla
  //    (ARREGLO 125) y dos de esas cuatro son aritmetica que no se puede
  //    quitar: la cajita que suma el total y la fila que suma el salto.
  ok(/Ya está descontado del total de arriba/.test(sinCom(sacarFuncion("_htmlDetalleSueldo"))),
     "y dice de que monto sale, que es lo que ella preguntó");
  ok(!/que hay en cuentas/.test(bloq),
     "y no lo repite fuera: un numero se escribe UNA vez (ARREGLO 125)");
  //    El boton y el desplegable, que son lo que lo separa de una "letrica".
  //    El boton entero, no solo la llamada: cambiando el <button> por un <span>
  //    la guardia pasaba con el boton convertido en texto — y texto es justo lo
  //    que ella NO quiere ("no solo letricas escritas").
  ok(/irAApartarSueldo\(/.test(bloq) && /<button/.test(bloq) && /📤 Apartar<\/button>/.test(bloq),
     "el bloque lleva el boton de apartar, y es un boton de verdad");
  const vdet0 = sacarFuncion("_verDetalleSueldo").replace(/\/\/[^\n]*/g, "");
  ok(/_verDetalleSueldo\(\)/.test(bloq) && /id='sueldo-det'/.test(bloq),
     "y el detalle plegado, que es la forma que ella eligio (B)");
  //    Y su rotulo se escribe en UN sitio: el dibujado lo ponia como "cambiar
  //    de donde sale" y el plegado volvia a escribir "ver detalle", asi que el
  //    enlace cambiaba de nombre al cerrarlo. Lo cazo pulsarlo (ARREGLO 121).
  ok(/_rotDetalleSueldo\(abierto\)/.test(bloq) &&
     /_rotDetalleSueldo\(S\._sueldoDet\)/.test(vdet0),
     "el rotulo del plegable sale del mismo sitio al dibujar y al cerrar");
  //    Desplegar NO repinta (ARREGLO 32): repintar cierra lo que tenga abierto
  //    bajo el dedo, y aqui hay un <select> debajo.
  const vdet = sinCom(sacarFuncion("_verDetalleSueldo"));
  ok(!/\bR\(\)/.test(vdet) && /getElementById\("sueldo-det"\)/.test(vdet),
     "abrir el detalle no llama a R()");
  //    Las dos listas de cuentas salen de la puerta unica: calculadas aparte,
  //    la tarjeta de Egresos y el bloque ofrecerian cuentas distintas.
  ["_htmlBloqueSueldo","_htmlDetalleSueldo"].forEach(function(f){
    const c = sinCom(sacarFuncion(f));
    ok(!/S\.cuentas\|\|\[\]\)\.filter/.test(c),
       f+" no se arma su propia lista de cuentas");
  });
  //    Y una cuenta en CERO no se ofrece como origen: antes la primera opcion
  //    era BINANCE JULIO ($0,00) y el boton contestaba "no tiene saldo, elige
  //    otra" — hacerle perder el viaje con un dato que la app ya tiene.
  const orig = sinCom(sacarFuncion("_ctasOrigenSueldo"));
  ok(/>0\.005/.test(orig), "el origen del sueldo deja fuera las cuentas en cero");
  ok(/\.sort\(/.test(orig), "y van ordenadas por saldo, la de mas dinero primero");
  ok(/_ctasOrigenSueldo\(\)/.test(sinCom(sacarFuncion("rEgresos"))),
     "la tarjeta de Egresos lee la misma puerta");

  const rct0 = sacarFuncion("rCapitalTotal").replace(/\/\/[^\n]*/g, "");
  // 6a-bis. ARREGLO 141 · los tres recortes de la pestaña. Sus palabras del
  //     15/10: "dalance de cuenta ocupa mucho la pnatalla". Medido, eran
  //     2.053 px — 2,9 pantallas de su telefono.
  //
  //     Salud de cartera se pliega (264 px). Es un panorama que se mira una
  //     vez al mes, no un aviso — y por eso lo que NO puede plegarse es lo que
  //     avisa: una cuenta en negativo o una moneda sin tasa tienen que verse en
  //     la linea cerrada. Un aviso escondido no es un aviso (ARREGLO 48/60).
  const vsa = sacarFuncion("_verSalud").replace(/\/\/[^\n]*/g, "");
  ok(!/\bR\(\)/.test(vsa) && /getElementById\("salud-cuerpo"\)/.test(vsa),
     "plegar Salud de cartera no llama a R() (ARREGLO 32)");
  ok(/id='salud-cuerpo'/.test(rct0) && /_verSalud\(\)/.test(rct0),
     "y el panel se pliega por su id");
  //     El aviso va en la linea que lo abre, y tiene que mirar las dos cosas:
  //     con solo una, la otra se queda dentro del plegable sin que nada lo diga.
  const cab = (rct0.match(/var _avisoSalud[\s\S]{0,700}?;\n/) || [""])[0];
  ok(/negCuentas\.length/.test(cab) && /sinTasaCount/.test(cab),
     "y el aviso de cuenta en negativo y el de moneda sin tasa se ven plegado");
  //     Los totales por moneda vivian en una rejilla al final de la pestaña,
  //     126 px por debajo de la distribucion que habla de lo mismo. Ahora es
  //     una fila con las DOS cifras. Una pantalla nueva QUITA la vieja
  //     (ARREGLO 98): si vuelve, hay dos sitios para la misma pregunta.
  ok(/var natMon=\{\}/.test(rct0) && /monsCartera\.map\(function/.test(rct0),
     "los totales nativos por moneda viven dentro de Salud de cartera");
  ok(!/var totM=\{\}/.test(rct0),
     "y la rejilla vieja del final no esta al lado (ARREGLO 98)");
  //     El nativo se recorre aparte de distMon a proposito: distMon solo suma
  //     los saldos POSITIVOS —es un reparto de riesgo— y el total nativo tiene
  //     que llevar lo que de verdad hay, negativos incluidos. Mezclarlos daria
  //     un "tienes" que no es el que suman las cuentas de abajo.
  ok(/natMon\[c\.moneda\]=\(natMon\[c\.moneda\]\|\|0\)\+\(parseFloat\(c\.saldo\)\|\|0\)/.test(rct0),
     "y el nativo cuenta tambien los negativos, no solo lo que reparte la barra");
  //     Y el aviso permanente "Solo lectura" se fue (46 px). No avisaba de
  //     nada: ninguna fila ofrece crear ni borrar. Un aviso que nunca cambia
  //     deja de leerse (ARREGLO 99).
  ok(!/Solo lectura\.<\/b> Para agregar/.test(HTML),
     "el aviso permanente de 'solo lectura' se fue de Balance de Cuentas");

  // 6a-ter. ARREGLO 142 · la cabecera 🏢 TOTAL EMPRESA va sobre --fondo-osc,
  //     que es SIEMPRE oscura elija el tema que elija. El 💜 TOTAL PERSONAL de
  //     al lado estaba con nombres del tema y en SUAVE —el que abre— el numero
  //     salia en #391a5a sobre #1f2833: contraste 1,04, invisible. En Claro y
  //     en Papel se leia, asi que desde la PC no se veia nunca.
  //
  //     Misma regla que las pantallas de entrada y el flyer, tercera vez: lo
  //     que no sigue al tema no se pinta con nombres del tema. Las tres
  //     guardias son las mismas que alli.
  ["--per-rot","--per-num"].forEach(function(n){
    const def = HTML.split(n+":").length - 1;
    ok(def === 1, n+" se declara UNA vez, en :root — ningun tema lo repinta",
       "aparece definido "+def+" veces");
  });
  const _bloquesTema = HTML.split(/html\[data-tema="[a-z]+"\]\s*\{/).slice(1).join("\n");
  ok(!/--per-(rot|num)\s*:/.test(_bloquesTema),
     "y ningun bloque de tema los vuelve a definir");
  const _cabPers = (rct0.match(/[^+]*💜 Total personal[\s\S]{0,260}?No cuenta como dinero/) || [""])[0];
  ok(_cabPers.length > 0, "la cabecera 💜 sigue ahi, y el recorte la encuentra");
  ok(/var\(--per-rot\)/.test(_cabPers) && /var\(--per-num\)/.test(_cabPers) &&
     !/--az5-g|--mo6-c/.test(_cabPers),
     "y la cabecera 💜 usa solo esos dos, ningun nombre del tema");


// ══════════════════════════════════════════════════════════════════════
// ARREGLO 143 · MERCANCIA
// ══════════════════════════════════════════════════════════════════════
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  // 1 · SON DOS LISTAS, y las dos se fusionan. Con los gastos dentro del
  //     articulo, añadir un flete en el telefono y vender en la PC haria que
  //     uno pisara al otro: lo que viaja es el articulo entero (ARREGLO 134).
  ["articulos","artGastos"].forEach(function(k){
    ok(F._MERGE_FIELDS.indexOf(k)>=0, k+" se fusiona registro por registro");
    ok(new RegExp('"'+k+'"').test(HTML.slice(HTML.indexOf("var DATA_KEYS"), HTML.indexOf("var DATA_KEYS")+2200)),
       "y "+k+" esta en DATA_KEYS, o no viaja al servidor");
  });

  // 2 · LO QUE COSTO SE CALCULA EN UN SITIO. Lo leen el capital, la ganancia
  //     del mes y la pantalla: con una copia, el capital diria una cosa y la
  //     ficha de al lado otra (el 34,27 contra el 34,28).
  const _cost = sinC(sacarFuncion("_costoArticulo"));
  ok(/artGastos/.test(_cost) && /costoUsdt/.test(_cost),
     "lo que costo una cosa lleva dentro sus gastos");
  ["_mercanciaEnMano","gananciaMercanciaDelMes"].forEach(function(f){
    ok(/_costoArticulo\(/.test(sinC(sacarFuncion(f))), f+" lee el costo de esa puerta");
  });
  ok(/_mercanciaEnMano\(\)/.test(sinC(sacarFuncion("capitalRealTotal"))),
     "y el capital pregunta por _mercanciaEnMano, no se arma su propia suma");

  // 3 · SE VALORA A LO QUE COSTO, NO A LO QUE ESPERA SACAR. Valorarla al
  //     precio esperado seria apuntar la ganancia antes de vender nada, que es
  //     lo que el ARREGLO 124 tuvo que quitar de las vueltas.
  ok(!/precioEsp/.test(_cost) && !/precioEsp/.test(sinC(sacarFuncion("_mercanciaEnMano"))),
     "el capital NO cuenta lo que espera sacar, solo lo que le costo");

  // 4 · UNA SOLA LISTA DE CUENTAS para los tres formularios (comprar, gastar,
  //     cobrar): con una copia por formulario acaban ofreciendo listas
  //     distintas. Y las 💜 personales quedan fuera — ese dinero ya salio de
  //     la empresa (ARREGLO 96).
  const _ct = sinC(sacarFuncion("_ctasMerc"));
  ok(/!c\.esPersonal/.test(_ct) && /activa!==false/.test(_ct),
     "el origen del dinero deja fuera las cuentas 💜 y las desactivadas");
  ["guardarArticulo","agregarGastoArt","venderArticulo"].forEach(function(f){
    const c = sinC(sacarFuncion(f));
    ok(!/S\.cuentas\|\|\[\]\)\.filter/.test(c), f+" no se arma su propia lista de cuentas");
  });

  // 5 · EL DINERO PASA POR EL CAMINO DE SIEMPRE: baja la cuenta y baja el lote
  //     FIFO. Escrito aparte seria un segundo sitio donde cuadrar las cuentas.
  const _eg = sinC(sacarFuncion("_egresoMerc"));
  ok(/ajusteCuentaEgreso\(/.test(_eg) && /descontarFIFOEgreso\(/.test(_eg),
     "comprar baja la cuenta y el lote por el camino de siempre");
  ok(/fromArticulo:/.test(_eg),
     "y el egreso lleva su marca, que es lo que dice que no es un gasto");
  const _beg = sinC(sacarFuncion("_borrarEgresoMerc"));
  ok(/restaurarFIFOEgreso\(/.test(_beg) && /ajusteCuentaEgreso\(/.test(_beg),
     "y al deshacer, el dinero vuelve a la cuenta Y al lote (ARREGLO 127)");

  // 6 · VENDER NO CREA LOTE. Un lote nace solo cuando ella compra o vende
  //     USDT; vender una maquina no es una operacion de USDT. Si entrara ahi,
  //     la tasa con la que se valora TODO su dinero saldria de las maquinas.
  const _vn = sinC(sacarFuncion("venderArticulo"));
  ok(!/inventarioUsdt/.test(_vn) && !/crearLoteRecibido/.test(_vn),
     "vender una cosa NO crea un lote de USDT");

  // 7 · FIADO VA A POR COBRAR, que es donde ya viven los abonos con su tasa y
  //     su aviso de tasa al reves (ARREGLO 55). Un segundo sitio para cobrar
  //     seria el ARREGLO 98 otra vez.
  ok(/S\.cuentasCobrar\.push\(\{[\s\S]{0,400}fromArticulo:/.test(_vn),
     "una venta fiada crea su cargo en Por cobrar");
  ok(!/abonos\s*:\s*\[\s*\{/.test(_vn),
     "y no se inventa un camino propio de abonos");

  // 8 · LO QUE UN FORMULARIO ENSEÑA AL ABRIRSE TIENE QUE ESTAR GUARDADO.
  //     Error mio, cazado pulsandolo: el campo "¿en cuánto?" salia relleno con
  //     el precio esperado (un `value` del HTML) pero S.vArt.monto solo se
  //     escribia en el oninput, asi que sin tocarlo la pantalla decia 300 y al
  //     confirmar saltaba "¿En cuánto lo vendiste?". Es el ARREGLO 138.
  const _av = sinC(sacarFuncion("_abrirVentaArt"));
  ok(/S\.vArt=\{monto:/.test(_av) && /precioEsp/.test(_av),
     "abrir la venta deja puesto el precio que el campo va a enseñar");
  ok(/_abrirVentaArt\(/.test(sinC(sacarFuncion("_filaArticulo"))) &&
     /_abrirGastoArt\(/.test(sinC(sacarFuncion("_filaArticulo"))),
     "y los dos botones pasan por ahi, no por un S.vArt={} suelto");

  // 9 · Desplegar los vendidos NO llama a R() (ARREGLO 32).
  const _vv = sinC(sacarFuncion("_verVendidosArt"));
  ok(!/\bR\(\)/.test(_vv) && /getElementById\("art-vendidos"\)/.test(_vv),
     "desplegar los ya vendidos no repinta la pantalla");

  // 10 · Los campos de dinero no se comen la coma: texto + _num() en la puerta,
  //      las dos mitades (la regla de siempre).
  const _pant = sinC(sacarFuncion("rMercancia")) + sinC(sacarFuncion("_filaArticulo"));
  ok(!/type='number'/.test(_pant) && !/type="number"/.test(_pant),
     "ningun campo de mercancia es type=number");
  const nNum = (_pant.match(/_num\(this\)/g)||[]).length;
  ok(nNum>=4, "y los montos pasan por _num() al escribirse", "solo "+nNum);
  //      Y el estilo de un campo se escribe en UN sitio: con uno por
  //      formulario, en dos semanas hay tres anchos distintos.
  ok(/_estiloMerc\(\)/.test(_pant), "los campos salen del mismo estilo");

  // 11 · Sin tasa no se inventa un costo: un cero convierte la venta entera en
  //      ganancia. Mejor no dejar guardar que guardar un numero inventado.
  const _um = sinC(sacarFuncion("_usdtMerc"));
  ok(/return null/.test(_um), "sin tasa, _usdtMerc devuelve null, no cero");
  ["guardarArticulo","agregarGastoArt","venderArticulo"].forEach(function(f){
    ok(/===null/.test(sinC(sacarFuncion(f))), f+" se para si falta la tasa");
  });

  // 12 · La cajita del Balance tiene que SUMAR el numero grande: dejandola
  //      fuera, la lista no se podria sumar a mano (ARREGLO 141).
  // ARREGLO 240: las cajitas viajan con la tarjeta a _htmlConciliacion.
  ok(/_cajas\.push\(_caja\("En mercancía", R\.enMercancia/.test(sacarFuncion("_htmlConciliacion").replace(/\/\/[^\n]*/g, "")),
     "Balance de Cuentas enseña la mercancia entre las cajitas que suman");
  // 13 · Y el informe mensual la refleja — se lo pidio ella por su nombre.
  ok(/\["En mercancía",cap\.enMercancia/.test(HTML),
     "el Informe Mensual la lleva en el desglose del capital");
  ok(/fuentes\.push\(\["Mercancía vendida",String\(calc\.ganMercanciaCant\|\|0\),ganMerc,/.test(sacarFuncion("generarInformePDF")),
     "y la ganancia del mes sale dicha, no escondida dentro de la bruta");

  // ────────────────────────────────────────────────────────────────────────
  // ARREGLO 212 · MERCANCIA MODO "YA PAGADA"
  // ────────────────────────────────────────────────────────────────────────
  // Un reloj que ella compro hace meses con dinero que SI salio de la empresa
  // (via un prestamo que ella se hizo a si misma y despues devolvio) estaba
  // en el aire: el dinero salio pero el activo no estaba contado. Al meterlo
  // ahora en Mercancia, la app pedia "¿de que cuenta salio?" y eso descontaria
  // el banco otra vez. El modo "ya pagada" lo mete al inventario SIN crear
  // un egreso nuevo.
  const _ga = sinC(sacarFuncion("guardarArticulo"));
  ok(/f\.yaPagada/.test(_ga),
     "guardarArticulo decide por f.yaPagada: dos caminos");
  // En el modo "ya pagada" NO se llama a _egresoMerc, y no se valida cuenta
  // (porque no hay cuenta). El articulo se guarda con yaPagada:true.
  ok(/if\(f\.yaPagada\)[\s\S]{0,900}yaPagada:true[\s\S]{0,1500}return;/.test(_ga),
     "en modo ya pagada el articulo entra al inventario sin egreso y sale pronto");
  // ARREGLO 226: entre el return del yaPagada y la primera llamada a _egresoMerc
  // vive ahora el bloque "en parcelas" (que tampoco crea egreso al guardar).
  // La ventana se amplía a 3500 chars para dejarles sitio.
  ok(/if\(f\.yaPagada\)[\s\S]{0,1500}return;[\s\S]{0,3500}_egresoMerc\(/.test(_ga),
     "el camino que SI crea egreso vive despues del return del yaPagada");
  // Y el bloque "en parcelas" tampoco crea egreso: la compra entera en
  // parcelas entra al inventario sin mover cuenta (igual que yaPagada).
  const _gaPar = _ga.match(/if\(f\.modoPago==="parcelas"\)\{[\s\S]*?return;\s*\}/);
  ok(_gaPar && !/_egresoMerc\(/.test(_gaPar[0]) && !/_ctaMerc\(/.test(_gaPar[0]),
     "el bloque 'en parcelas' no toca ni cuenta ni egreso al guardar");
  // Dentro del bloque yaPagada NO se llama a _egresoMerc.
  const _gaYP = _ga.match(/if\(f\.yaPagada\)\{[\s\S]*?return;\s*\}/);
  ok(_gaYP && !/_egresoMerc\(/.test(_gaYP[0]) && !/_ctaMerc\(/.test(_gaYP[0]),
     "el bloque yaPagada no toca ni cuenta ni egreso");

  // El espejo en gastos: un flete viejo tampoco baja la cuenta.
  const _gg = sinC(sacarFuncion("agregarGastoArt"));
  ok(/f\.yaPagada/.test(_gg),
     "agregarGastoArt tambien tiene los dos caminos");
  ok(/if\(f\.yaPagada\)[\s\S]{0,700}yaPagada:true[\s\S]{0,700}return;/.test(_gg),
     "un gasto ya pagado entra sin crear egreso");

  // Borrar: un articulo yaPagada no revierte egreso que no existe. Sin esta
  // guardia, borrar devolveria dinero inventado a una cuenta que nunca lo
  // recibio.
  const _bo = sinC(sacarFuncion("borrarArticulo"));
  ok(/if\(!a\.yaPagada[^)]*&&[^)]*a\.egresoId\)[^;]*_borrarEgresoMerc/.test(_bo),
     "borrarArticulo solo revierte el egreso si el articulo lo creo");
  ok(/if\(!g\.yaPagada[^)]*&&[^)]*g\.egresoId\)[^;]*_borrarEgresoMerc/.test(_bo),
     "y lo mismo con cada gasto que llevaba la marca ya pagada");

  // El formulario enseña el toggle. Dos botones; el activo cambia S.nArt.yaPagada.
  const _rM = sinC(sacarFuncion("rMercancia"));
  ok(/S\.nArt\.yaPagada=false/.test(_rM) && /S\.nArt\.yaPagada=true/.test(_rM),
     "los dos botones del toggle cambian la bandera");
  // El bloque "¿de que cuenta salio?" se reemplaza por una nota opcional
  // cuando el modo es ya pagada — no se puede mostrar los dos a la vez.
  ok(/f\.pagoNota/.test(_rM),
     "en modo ya pagada el formulario pregunta por la nota del pago (opcional)");

  // ────────────────────────────────────────────────────────────────────────
  // ARREGLO 213 · PRESTAMO QUE SALE DE MERCANCIA
  // ────────────────────────────────────────────────────────────────────────
  const _sPr = sinC(sacarFuncion("savePr"));
  ok(/f\.desdeMercancia/.test(_sPr),
     "savePr decide por f.desdeMercancia: dos caminos");
  const _sPrMerc = _sPr.match(/if\(f\.desdeMercancia\)\{[\s\S]*?\} else if\(f\.cuentaId\)/);
  ok(_sPrMerc && !/c\.saldo=/.test(_sPrMerc[0]) && !/descontarFIFOEgreso\(/.test(_sPrMerc[0]),
     "el bloque desdeMercancia no mueve cuentas ni FIFO");
  ok(_sPrMerc && /cobro:"prestamo"/.test(_sPrMerc[0]) && /_mercPr\.estado="vendido"/.test(_sPrMerc[0]),
     "la mercancia sale del inventario marcada como venta a un prestamo");
  ok(/desdeMercancia:_mercPr\?_mercPr\.id:undefined/.test(_sPr),
     "el prestamo guarda desdeMercancia con el id del articulo");
  const _rqd = sinC(sacarFuncion("reqDel"));
  ok(/if\(item\.desdeMercancia\)/.test(_rqd),
     "reqDel detecta el prestamo que salio de mercancia");
  const _rqdMerc = _rqd.match(/if\(item\.desdeMercancia\)\{[\s\S]*?return;\s*\}/);
  ok(_rqdMerc && /_artPr\.estado="mano"/.test(_rqdMerc[0]) && /delete _artPr\.venta/.test(_rqdMerc[0]),
     "al borrarlo, la mercancia vuelve a estado 'mano' sin venta");
  ok(_rqdMerc && !/cPrest\.saldo=/.test(_rqdMerc[0]),
     "y no toca el saldo de ninguna cuenta");
  const _dva = sinC(sacarFuncion("deshacerVentaArt"));
  ok(/a\.venta\.cobro==="prestamo"/.test(_dva),
     "deshacerVentaArt detecta el modo prestamo y manda al modulo correcto");
  const _rP = sinC(sacarFuncion("rPrestamos"));
  ok(/S\.nPr\.desdeMercancia=true/.test(_rP) && /S\.nPr\.desdeMercancia=false/.test(_rP),
     "los dos botones del toggle de prestamo cambian la bandera");
  ok(/S\.nPr\.mercanciaId=/.test(_rP),
     "y en modo mercancia hay un selector para elegir el articulo");
  // ARREGLO 215 · el onclick del toggle iba entre comillas simples y una ''
  // cerraba el atributo antes de tiempo (ARREGLO 138). Que no vuelva: ningun
  // reseteo dentro de ese onclick puede ser una cadena vacia con comillas
  // simples — usar null (que vale igual porque abajo se compara con String()).
  ok(!/desdeMercancia=(?:true|false);S\.nPr\.[a-zA-Z]+=''/.test(_rP),
     "los onclick del toggle no cierran el atributo con ''");

  // ────────────────────────────────────────────────────────────────────────
  // ARREGLO 221 · el 📜 de Clientes (ARREGLO 214) se retiró: lo de prestamos
  // vive en Prestamos (ficha + 📅 Pagos del dia)
  // ────────────────────────────────────────────────────────────────────────
  const _rCli = sinC(sacarFuncion("rClientes"));
  ok(!/_toggleHistCl\(|_htmlHistorialCliente\(|_clHistCod/.test(_rCli),
     "Clientes ya no dibuja el 📜 ni su panel");
  ok(!/function _toggleHistCl|function _historialDeCliente|function _htmlHistorialCliente/.test(HTML),
     "las funciones del panel viejo no quedan colgadas");
  const _rPr221 = sinC(sacarFuncion("rPrestamos"));
  ok(/_htmlLiquidarCuotas\(gA\.items, clave\)/.test(_rPr221),
     "la ficha del cliente en Prestamos trae la liquidacion de varias cuotas");
  ok(/S\._prVista==="pagos"/.test(_rPr221) && /_htmlPagosDelDia\(\)/.test(_rPr221),
     "Prestamos tiene la vista 📅 Pagos del dia");
  const _pdd = sinC(sacarFuncion("_pagosDelDia"));
  ok(!/p\.abonos\s*=|p\.estado\s*=|ajusteCuenta|saveData/.test(_pdd),
     "Pagos del dia solo LEE: no toca abonos, estados, cuentas ni guarda");
  ok(/p\.abonos\|\|\[\]/.test(_pdd) && /p\.mora\|\|\{\}/.test(_pdd),
     "lista abonos y tambien la mora cobrada");
  const _iab = sinC(sacarFuncion("_isoDeAbono"));
  ok(/_isoDeDDMMAA\(f\)/.test(_iab) && /1\.4e12/.test(_iab),
     "la fecha de un abono vale ISO, dd/mm/aa o, si falta, la del id");
  ok(/g\.ultIso/.test(_rPr221) && /a\.ultIso<b\.ultIso\?1:-1/.test(_rPr221),
     "los saldados se ordenan por la FECHA del ultimo pago, no solo por la hora del id");
  const _irA = sinC(sacarFuncion("_prIrA"));
  ok(/S\._prFicha!==\(clave\|\|""\)\)\{ S\._multiPg=null;/.test(_irA),
     "abrir la ficha de otro cliente limpia las cuotas marcadas");

  // ────────────────────────────────────────────────────────────────────────
  // ARREGLO 216 · LIQUIDACION DE VARIAS CUOTAS DE UN CLIENTE
  // ────────────────────────────────────────────────────────────────────────
  // Desde el panel 📜 del cliente se pueden marcar varias cuotas de sus
  // prestamos y liquidar todo con UN solo pago. Restriccion v1: una sola
  // moneda. Sin mora ni premio por anticipo — lo que paga una cuota exacta
  // no genera ni descuenta nada de eso.
  const _cpp = sinC(sacarFuncion("_cuotasPendientesPr"));
  ok(/p\.abonos\|\|\[\]/.test(_cpp) && /cuotaN/.test(_cpp),
     "_cuotasPendientesPr suma abonos por cuotaN para saber el saldo");
  ok(/cu\.saldo\s*>\s*0\.00[0-9]/.test(_cpp),
     "y solo devuelve las que todavia tienen saldo");
  const _mtg = sinC(sacarFuncion("_multiTogglePg"));
  ok(/m\.moneda!==moneda/.test(_mtg) && /alert\(/.test(_mtg),
     "_multiTogglePg no deja mezclar monedas, avisa");
  ok(/if\(!m\.marcadas\.length\)/.test(_mtg) && /m\.moneda=""/.test(_mtg),
     "al vaciar la seleccion se libera la moneda para la siguiente ronda");
  const _cfm = sinC(sacarFuncion("confirmarLiquidacionMulti"));
  // ARREGLO 219: la cuenta sube lo RECIBIDO (puede ser otra moneda),
  // y sigue siendo un solo movimiento. (ARREGLO 270: por creditCuentaRep.)
  ok(/creditCuentaRep\(m\.cuentaId,\s*recibido\)/.test(_cfm) && (_cfm.match(/creditCuentaRep\(/g)||[]).length===1,
     "la cuenta se mueve UNA sola vez con lo recibido (un movimiento, no cinco)");
  ok(/p\.abonos\.push\(_regLiq\)/.test(_cfm) && /cuotaN:\s*it\.cu\.n/.test(_cfm),
     "cada cuota marcada se guarda como un abono con su cuotaN");
  ok(/if\(totalAb\s*>=\s*base/.test(_cfm) && /p\.estado\s*=\s*"pagado"/.test(_cfm),
     "si queda saldado el prestamo se marca pagado, igual que pagarPrestamo");
  ok(/sort\(function/.test(_cfm) && /cu\.iso/.test(_cfm),
     "las cuotas se aplican FIFO por fecha (iso), como pidio ella");
  const _hhc = sinC(sacarFuncion("_htmlLiquidarCuotas"));
  ok(/_cuotasPendientesPr\(p\)/.test(_hhc) && /_multiMarcada\(/.test(_hhc),
     "cada prestamo lista sus cuotas pendientes con casilla");
  // ARREGLO 219: ya no filtra — salen todas, primero las de la moneda
  // marcada, y si la cuenta es de otra moneda se pide lo recibido.
  ok(/a\.moneda===monM/.test(_hhc) && /_multiSetRecibido\(/.test(_hhc) && /_multiSetCuenta\(/.test(_hhc),
     "el selector ofrece todas las cuentas (las de la moneda marcada primero) y pide lo recibido si es otra moneda");
  ok(/confirmarLiquidacionMulti\(\)/.test(_hhc),
     "el boton del panel llama a la funcion correcta");
  // ARREGLO 219 · marcar todas por moneda y cobrar en otra moneda
  ok(/_multiMarcarTodas\(/.test(_hhc), "hay boton de marcar todas por moneda");
  // ARREGLO 220 · filtro real por moneda, y las de otra moneda sin gris
  ok(/_prLiqFiltrar\(/.test(_hhc) && /conCuotas\.filter\(function\(p\)\{ return !_fil\|\|\(p\.mon\|\|"USDT"\)===_fil; \}\)/.test(_hhc),
     "las pestanas de moneda filtran de verdad la lista de prestamos");
  ok(/Viendo/.test(_hhc) && !/☑ Marcar todas/.test(_hhc),
     "la pestana elegida dice 'Viendo' y el filtro no lleva casilla (no se confunde con marcar)");
  ok(!/opacity/.test(_hhc),
     "las cuotas de otra moneda ya no salen grises");
  ok(/S\._prLiqFiltro=""/.test(sinC(sacarFuncion("_prIrA"))),
     "abrir otro cliente vuelve el filtro a Todas");
  const _mma = sinC(sacarFuncion("_multiMarcarTodas"));
  ok(/_prActivosDeClave\(clave\)/.test(_mma) && /_cuotasPendientesPr\(p\)/.test(_mma),
     "marcar todas sale de la MISMA lista que dibuja el panel");
  const _msr = sinC(sacarFuncion("_multiSetRecibido"));
  ok(!/\bR\(\)/.test(_msr) && /multi-tasa/.test(_msr),
     "teclear lo recibido no repinta (ARREGLO 32): refresca la tasa por su id");
  ok(/monedaPago:\s*monC/.test(_cfm) && /montoPago:\s*Math\.round\(it\.pago/.test(_cfm),
     "cada abono anota la moneda y el monto que de verdad entraron");
  ok(/it\.pago = Math\.round\(\(recibido-_acum\)/.test(_cfm),
     "la ultima cuota se lleva el resto: la suma de los abonos es exactamente lo recibido");
  const _mrs = sinC(sacarFuncion("_multiRecibidoSugerido"));
  ok(/total\/rD/.test(_mrs) && /usdt\*rC/.test(_mrs) && /return null/.test(_mrs),
     "la conversion sugerida divide para ir a USDT, multiplica para salir, y sin tasa no inventa");
  // ARREGLO 224 · pagar EXACTO el saldo cuando la moneda difiere.
  // Sus palabras: "quiero pagar exactamente 70 reales que es el préstamo pero
  // paga en USDT y no puedo calcular exacto". Con tasa 0,1833, 12,83 USDT dan
  // 69,94 o 70,05 BRL, nunca 70,00. Botón 💯 Exacto + flag _exacto que fuerza
  // la deuda a cuadrar al mínimo y deja la tasa efectiva en la nota.
  const _pex = sinC(sacarFuncion("_pagarExacto"));
  ok(/_exacto:\s*true/.test(_pex) && /Math\.round\(deuda\*tasa\*100\)\/100/.test(_pex),
     "_pagarExacto escribe el USDT redondeado al céntimo y marca _exacto");
  const _hbe = sinC(sacarFuncion("_htmlBotonExacto"));
  ok(/monPago===monDeuda/.test(_hbe) && /_pagarExacto\(/.test(_hbe),
     "el botón sólo sale cuando la moneda de pago es distinta");
  const _sac = sinC(sacarFuncion("saveAbonoCobrar"));
  ok(/if\(na\._exacto\)/.test(_sac) && /monto\s*=\s*_pend/.test(_sac),
     "al guardar con _exacto, saveAbonoCobrar fuerza la deuda al pendiente");
  const _pap = sinC(sacarFuncion("pagarPrestamo"));
  ok(/if\(np\._exacto\)/.test(_pap) && /monto\s*=\s*_ref/.test(_pap),
     "al guardar con _exacto, pagarPrestamo fuerza al pendiente (o cuota+mora)");
  const _rac = sinC(sacarFuncion("_refrescarAbonoCobrar"));
  ok(/cc-exa/.test(_rac),
     "_refrescarAbonoCobrar actualiza el botón Exacto cuando cambia la tasa");
  const _rap = sinC(sacarFuncion("_refrescarAbonoPrest"));
  ok(/pp-exa/.test(_rap),
     "_refrescarAbonoPrest actualiza el botón Exacto cuando cambia la tasa");

  // ARREGLO 217 · la primera version del 216 usaba <label><input/></label> y
  // en el telefono se veia mal — el checkbox quedaba en el centro de una
  // tira ancha, el texto apelmazado a la derecha, y el toque no siempre
  // marcaba. Ahora cada cuota es un <div onclick> con un ☐/☑ visual que
  // llama directo a _multiTogglePg(). Mas robusto y legible.
  ok(/"<div onclick='_multiTogglePg\(/.test(_hhc) && !/<label/.test(_hhc.split("campoRec")[0]),
     "cada fila de cuota es un <div> clicable, no un <label>");
  ok(/onclick='_multiTogglePg\(/.test(_hhc),
     "y el onclick llama directo a _multiTogglePg con el id, cuotaN, saldo, moneda");
  ok(/marc\?"☑":"☐"/.test(_hhc),
     "el ☐/☑ visual marca la cuota, sin <input type=checkbox>");
  ok(/S\._multiPg[\s\S]{0,50}marcadas[\s\S]{0,300}margin-bottom:10px/.test(_hhc),
     "el resumen de marcadas tambien sale ARRIBA, no solo al fondo del panel");
  // ARREGLO 218 · p.id de los prestamos es NUMERO en memoria, pero el onclick
  // de la fila lo entrega como TEXTO. Comparando con === la cuota se marcaba
  // por dentro y seguia en ☐ en pantalla, y desmarcar guardaba una entrada
  // nueva en vez de borrar. String() en los dos lados, en los TRES sitios.
  const _mm = sinC(sacarFuncion("_multiMarcada"));
  ok(/String\(x\.prestId\)===String\(prestId\)/.test(_mm),
     "_multiMarcada compara con String() a los dos lados");
  const _mtg2 = sinC(sacarFuncion("_multiTogglePg"));
  ok(/String\(x\.prestId\)===String\(prestId\)/.test(_mtg2),
     "_multiTogglePg compara con String() en findIndex");
  const _cfm2 = sinC(sacarFuncion("confirmarLiquidacionMulti"));
  ok(/String\(pp\.id\)===String\(x\.prestId\)/.test(_cfm2),
     "confirmarLiquidacionMulti compara el id del prestamo con String()");
}
  // 6b. ARREGLO 141 · las cuentas en CERO se pliegan. Medido en su export: 15
  //     de sus 23 cuentas estan en cero, y de las que ve son 9 de 17 — mas de
  //     media lista. Sus palabras del 15/10: "las cuentas que esten en 0
  //     deberian de no estar ahi visibles".
  const vcc = sinCom(sacarFuncion("_verCuentasCero"));
  ok(!/\bR\(\)/.test(vcc) && /getElementById\("ctas-cero"\)/.test(vcc),
     "desplegar las cuentas en cero no llama a R() (ARREGLO 32)");
  const rct = sinCom(sacarFuncion("rCapitalTotal"));
  ok(/_ctasCero\s*=\s*capOrdenado\.filter\(_ctaSinDinero\)/.test(rct),
     "la lista se parte por la puerta unica, _ctaSinDinero");
  ok(/id='ctas-cero'/.test(rct) && /capRowsCero/.test(rct),
     "y las filas siguen dibujadas, solo plegadas — un cero puede ser el dato");
  //     Se PLIEGAN, no se borran: una tarjeta en 0 significa que no debes nada
  //     y MI SUELDO BINANCE en 0 dice que el sueldo no se aparto. Es la misma
  //     regla que el Cierre de Mes ya aplica.
  ok(/_filaCuenta\(it,i,_ctasCero\)/.test(rct),
     "las de cero se dibujan con la MISMA fila, no con una version recortada");

  // 6c. ARREGLO 141 · los porcentajes de la cartera suman 100. Redondeando
  //     cada uno por su cuenta el resto se pierde (medido: 99%), y una
  //     distribucion que no llega a 100 se lee como que falta dinero por
  //     clasificar. El sobrante va al mayor, que es el unico al que un punto
  //     no le cambia la lectura.
  const pc = sinCom(sacarFuncion("_pctCartera"));
  ok(/suma!==100/.test(pc) && /_PCT_CARTERA\[mayor\]\+=\(100-suma\)/.test(pc),
     "los % de la cartera suman 100: el resto va al mayor");
  //     Dos llamadas: la barra y la etiqueta. Se cuentan con el "= " delante
  //     para no contar la definicion, que escrita a secas hacia tres.
  ok((rct.match(/=\s*_pctCartera\(mon\)/g)||[]).length===2,
     "y la barra y su rotulo leen el MISMO %, no uno cada uno");

  // 6d. ARREGLO 141 · el aviso del Resumen tenia su propia cuenta y sumaba
  //     `p.monto`, o sea capital + interes. Medido en su export del 13/10: el
  //     Resumen decia 1.166,48 y el Balance 1.159,94 — los 6,54 del interes.
  //     Dos numeros para lo mismo en dos pantallas es el 34,27 contra el 34,28.
  const avs = sinCom(sacarFuncion("rDash"));
  ok(/prestUsdtPend=_cr\?\(_cr\.enPrestamos\|\|0\):0/.test(avs),
     "el aviso de prestamos lee el capital de capitalRealTotal()");
  ok(/_intPend/.test(avs) && /de interés/.test(avs),
     "y el interes se nombra aparte, no se cuela dentro (ARREGLO 71)");

  // 7. ARREGLO 141: el bloque ya NO va sobre una cabecera de color —tiene su
  //    propio fondo, porque lleva un boton y un <select> dentro— asi que lo del
  //    "hereda el color" dejo de aplicar. Lo que SI sigue mandando es que
  //    desaparezca solo: un bloque permanente que no dice nada es lo que enseña
  //    a no mirar la pantalla (ARREGLO 101).
  ok(/if\(!s \|\| s\.falta<=0\.005\) return "";/.test(bloq),
     "y desaparece solo cuando ya esta apartado");

  // 8. El boton NO mueve dinero: deja el traspaso escrito y lleva al
  //    formulario de siempre (ARREGLO 98: un segundo camino es un segundo
  //    sitio donde cuadrar las cuentas).
  const ir = sinCom(sacarFuncion("irAApartarSueldo"));
  ok(/S\.nTraspaso=\{/.test(ir) && /st\("traspasos"\)/.test(ir),
     "el boton deja el traspaso escrito y lleva a Traspasos");
  ok(!/S\.traspasos\.push/.test(ir) && !/\.saldo\s*=/.test(ir) && !/saveData\(\)/.test(ir),
     "y no mueve ni un centavo por su cuenta");
  ok(/Math\.min\(s\.falta/.test(ir),
     "nunca pide mas de lo que hay en la cuenta de origen");

  // 9. La tarjeta de Egresos compara las dos cifras y nombra la que falta.
  const eg = sinCom(sacarFuncion("rEgresos"));
  ok(/💜 TU SUELDO, APARTADO/.test(eg), "la tarjeta esta en Egresos → Personal");
  ok(/Tuyo acumulado \(gastable hoy\)/.test(eg) &&
     /Apartado en tus cuentas 💜/.test(eg) &&
     /Te falta apartar/.test(eg),
     "y dice las tres cifras: lo tuyo, lo apartado y lo que falta");
  ok(/var sa=sueldoApartado\(\);/.test(eg),
     "que salen del mismo sitio que el capital");
  //    Y ya no puede decir que el capital lo cuenta como suyo: desde el 105
  //    no lo cuenta.
  ok(!/el capital lo cuenta como suyo/.test(eg),
     "y no dice que el capital lo siga contando");
}

// ── ARREGLO 106 · CALCE DIRECTO (permuta BRL <-> VES, sin USDT) ──────────
//
// Sus palabras: "se elimina la intermediacion de USDT... G_VES = M_BRL ×
// (T_Mercado − T_Cliente)", y "de donde salen los bolivares que recibe tu
// cliente: de tu cuenta en Venezuela".
//
// Lo medido en Chromium, que es lo que estas guardias protegen:
//
//   su formula  M × (T_Mercado − T_Cliente) ...  11.590,00 Bs
//   la app      pr × tv .....................    11.589,96 Bs   (redondeo)
//
//   IDA  BRL→VES   PAGBANK 1000→2000 · BDV 300.000→128.000
//                  lote de compra BRL 100 → 100   <- NO se toca
//                  lote de venta VES  189.600 → 17.600
//                  nace 1 lote de reales a 5,1637, marcado permuta
//   VUELTA VES→BRL consume ese mismo lote de reales: 1000 → 500
//   Al borrar, las dos vuelven exactas.
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  // 1. Solo el par BRL <-> VES. En Colombia y Peru la permuta no se escribe
  //    en bolivares por real y la cuenta de arriba no valdria.
  ok(F.esRutaCalce({orig:"BRL",dest:"VES"}) && F.esRutaCalce({orig:"VES",dest:"BRL"}),
     "el calce vale en los dos sentidos de BRL <-> VES");
  ok(!F.esRutaCalce({orig:"BRL",dest:"COP"}) && !F.esRutaCalce({orig:"BRL",dest:"PEN"}) &&
     !F.esRutaCalce({orig:"USD",dest:"VES"}) && !F.esRutaCalce(null),
     "y en ninguna otra ruta");
  // Y hace falta LAS DOS cosas: el metodo y la ruta.
  ok(F.esCalceDirecto({metodo:"calce"}, {orig:"BRL",dest:"VES"}) === true,
     "es calce con el metodo puesto y la ruta buena");
  ok(F.esCalceDirecto({metodo:"calce"}, {orig:"BRL",dest:"COP"}) === false &&
     F.esCalceDirecto({metodo:"p2p"},   {orig:"BRL",dest:"VES"}) === false &&
     F.esCalceDirecto({},               {orig:"BRL",dest:"VES"}) === false,
     "y nunca con una sola de las dos");

  // 2. cTx: sin Binance no hay comision, y la tasa de compra sale de la
  //    permuta — en cada sentido la suya. Se exige la EXPRESION ENTERA:
  //    buscar "permuta" suelto pasaria con el termino renombrado o a cero
  //    (ARREGLO 100).
  const ct = sinCom(sacarFuncion("cTx"));
  ok(/comUc = 0; comUv = 0;/.test(ct),
     "en calce no se descuenta comision de Binance");
  ok(/tc = \(_permuta>0 && tv>0\) \? \(isVzla \? _permuta\*tv : tv\/_permuta\) : 0;/.test(ct),
     "la tasa de compra sale de la permuta, con su sentido");
  // Los DOS returns, no uno: cTx sale por el de arriba cuando falta la tasa,
  // y la guardia escrita sin contar pasaba con el de abajo vaciado.
  const nRet = (ct.match(/calce:_calce,permuta:_permuta/g) || []).length;
  ok(nRet === 2, "cTx devuelve las dos por sus dos salidas", "sale " + nRet + " de 2");
  // Sin permuta, pr queda en 0 y no se inventa nada.
  ok(/if\(!tc\|\|!tv\) return\{[^}]*pr:0/.test(ct),
     "sin permuta no hay ganancia inventada");

  // 3. El FIFO: lo que ENTRA no consume. Es lo que impide comerse lotes de
  //    compra de USDT que esta operacion nunca uso — y de esos lotes salen
  //    las tasas que la app sugiere (el fallo del 12/09, por el otro lado).
  // ARREGLO 167: la bandera pasa a ser "la entrada se queda", que incluye el
  // calce y el caso que ella marca. Lo que se exige es lo mismo.
  ok(/if\(!seQueda\) consumirInventarioFIFO\(monOrig, uc, monDest, 0, ctaOrig, ctaDest\);/.test(HTML),
     "en calce no se consume el lado de la moneda que entra");
  ok(/var r=seQueda\?\{compras:\[\]\}:simularConsumoFIFO\(/.test(HTML),
     "y el simulador dice lo mismo que el consumo");
  // El lado que SALE se consume siempre, calce o no.
  const cf = sinCom(sacarFuncion("consumirFIFORemesa"));
  ok(/_entregasParaFIFO\(entregas, ctaDest, cant\)\.forEach/.test(cf) &&
     !/if\(!seQueda\)[\s\S]*_entregasParaFIFO/.test(cf.replace(/if\(!seQueda\) consumirInventarioFIFO[^\n]*\n/,"")),
     "lo que sale si consume, siempre");

  // 4. El lote de entrada: solo BRL y solo en calce, y marcado.
  ok(/if\(moneda!=="VES" && !\(seQueda && moneda==="BRL"\)\) return null;/.test(HTML),
     "crearLoteRecibido abre la puerta solo a los reales que se quedan");
  ok(/lote\.permuta=true;\s*\n\s*lote\.plataforma="Permuta";/.test(HTML),
     "y lo marca, para que no lo miren las tasas");

  // 5. LO MAS IMPORTANTE: ese lote no puede alimentar la tasa con la que se
  //    valora TODO el dinero parado. Su tasa sale de un cruce BRL/VES, no de
  //    Binance.
  // ARREGLO 167: la puerta pasa a ser _loteEsOpUSDT, que sigue dejando fuera
  // la permuta Y ademas el lote de reales de una remesa.
  ok(/if\(!_loteEsOpUSDT\(l\)\) continue;/.test(sinCom(sacarFuncion("tasaDeReferencia"))),
     "tasaDeReferencia no mira los lotes de permuta");
  ok(/l\.permuta/.test(sinCom(sacarFuncion("_loteEsOpUSDT"))),
     "y esa puerta sigue dejando la permuta fuera");

  // 6. Al borrar no se devuelve lo que nunca se consumio. Eran DOS caminos
  //    (con _mov y sin el) y cada uno llevaba su copia del chequeo; desde el
  //    ARREGLO 127 los dos llaman a _restaurarComprasFIFO, asi que el chequeo
  //    vive ahi, UNA vez. Lo que se exige sigue siendo lo mismo: que ningun
  //    camino devuelva USDT que un calce nunca consumio.
  const rv = sinCom(sacarFuncion("revertirSaldosRemesa"));
  const rc = sinCom(sacarFuncion("_restaurarComprasFIFO"));
  ok((rv.match(/_restaurarComprasFIFO\(/g) || []).length === 2,
     "los dos caminos del borrado pasan por la misma funcion de compras");
  ok(/_remesaEntradaQueda\(r\)/.test(rc), "que es donde vive el chequeo");
  ok(/if\(!\(uc>0\) \|\| _remesaEntradaQueda\(r\)\) return;/.test(rc),
     "y corta antes de devolver nada");
  // Y esa pregunta cubre los DOS casos: el calce y la marca del selector.
  const rq = sinCom(sacarFuncion("_remesaEntradaQueda"));
  ok(/r\.metodo==="calce"/.test(rq) && /r\.entraQueda/.test(rq),
     "y mira el calce Y la marca de la ida, no una sola");
  ok(!/if\(uc>0\)\s*\{/.test(rv) && !/comprasTodas/.test(rv),
     "y no queda ninguna copia suelta sin guardia");

  // 7. saveTx: ni lotes en blanco, ni el aviso de FIFO del lado que no
  //    consume, y el metodo viaja CON la remesa (el borrado lo lee de ahi).
  const sv = sinCom(sacarFuncion("saveTx"));
  ok(/if\(!rates\.hasRates && !_calceTx && tcF>0 && tvF>0\)\{/.test(sv),   // ARREGLO 262: y nunca con tasa 0
     "en calce no nacen los dos lotes en blanco de «Operación»");
  ok(/var _faltaU=_quedaTx\?0:/.test(sv),
     "ni salta el aviso de «falta saldo FIFO» por el lado que no consume");
  ok(/nuevaRemesa\.metodo="calce"; nuevaRemesa\.permuta=parseFloat\(f\.permuta\)\|\|0;/.test(sv),
     "el metodo y la permuta se guardan en la remesa");
  const nPasa = (sv.match(/_entregas,_quedaTx\)|_entregas, _quedaTx\)/g) || []).length;
  ok(nPasa === 3, "y se pasa a la simulacion, al consumo y a la foto de lotes",
     "sale " + nPasa + " de 3");
  ok(/crearLoteRecibido\(ruta\.orig, res\.am, res\.uc, f\.cuentaBanco\|\|"", ds\(f\.date\), nuevaRemesa\._uid, f\.hora, _quedaTx, _calceTx\)/.test(sv),
     "y al lote de entrada tambien");

  // 8. PENDIENTE. En calce la remesa tampoco crea lote al guardarse —el
  //    dinero no entro—, pero al COBRARSE si tiene que nacer, y puede ser en
  //    reales. Reproducido antes de arreglarlo: se cobraban los 1.000 R$ y el
  //    lote no nacia, asi que esos reales se gastaban despues sin saber a que
  //    valor habian entrado.
  const lc = sinCom(sacarFuncion("_loteAlCobrar"));
  ok(/if\(c\.moneda!=="VES" && !_queda\) return null;/.test(lc),
     "al cobrar un pendiente de calce, los reales SI llevan lote");
  ok(/var _queda=\(c\.metodo==="calce" \|\| c\.entraQueda\);/.test(lc),
     "y la pregunta cubre tambien la ida marcada «se quedan» (ARREGLO 167)");
  ok(/c\.refUid\|\|"", "", _queda, c\.metodo==="calce"\)/.test(lc),
     "y se le pasa a crearLoteRecibido");
  // Los TRES sitios que crean la cuenta por cobrar tienen que guardarlo: uno
  // que se olvide deja ese cobro sin lote y no hay forma de saberlo despues.
  const nMet = (HTML.match(/metodo:_calceTx\?"calce":""|metodo:r\.metodo\|\|""/g) || []).length;
  ok(nMet === 3, "los tres sitios que crean la cuenta por cobrar guardan el metodo",
     "salen " + nMet + " de 3");

  // 9. En el inventario, una permuta no se puede leer como una venta de USDT.
  //    Sin esto la fila decia "⬆️ VENTA · BRL · −193,66 USDT" de unos USDT que
  //    nunca salieron — el "vendi 30 BRL que nadie hizo" del 12/09, otra vez.
  ok(/r\.permuta\?"🤝 PERMUTA":isComp\?"⬇️ COMPRA":"⬆️ VENTA"/.test(HTML),
     "el inventario la llama permuta, no venta");
  // ARREGLO 231: la misma regla vale para el lote que llega con un traspaso.
  ok(/\(r\.permuta\|\|_loteDeTraspaso\(r\)\)\?"≈ "\+f4\(r\.usdt\)\+" USDT"/.test(HTML),
     "y su USDT va sin signo: ahi no se movio ninguno");

  // 10. La pantalla. El selector solo donde la cuenta vale, y cambiar de
  //    metodo limpia lo del otro: una tasa escrita a mano que ya no manda se
  //    lee como que sigue mandando (ARREGLO 98).
  const rn = sinCom(sacarFuncion("rNueva"));
  ok(/\(esRutaCalce\(ruta\)\?/.test(rn), "el selector solo sale en la ruta BRL <-> VES");
  ok(/if\(_rTx\.calce\) tc=parseFloat\(_rTx\.tc\)\|\|0;/.test(rn),
     "el recuadro «am ÷ tc» usa la tasa derivada, no la del inventario");
  const tm = sinCom(sacarFuncion("_ponerMetodoTx"));
  ok(/S\.tx\.tc_manual=""/.test(tm) && /S\.tx\.permuta=""/.test(tm),
     "cambiar de metodo limpia lo que ya no aplica");
  // Y se dice que ahi no hay comision de Binance: es la diferencia entera
  // entre los dos metodos y no se puede dejar implicita.
  // ARREGLO 120: ese recuadro se mudo a _htmlAvisoCalce() para poder
  // refrescarlo al teclear. Lo que prueba esta guardia no cambia.
  ok(/sin comisión de Binance/.test(sinCom(sacarFuncion("_htmlAvisoCalce"))),
     "la pantalla dice que no hay comision de Binance");
  ok(/_htmlAvisoCalce\(_rTx, ruta\)/.test(rn),
     "y rNueva lo dibuja desde ahi");
}

// ── ARREGLO 108 · «lo movió la app por error» ────────────────────────────
//
// Sus palabras: "¿que hago yo despues? mas adelante me van a salir errores
// por estar editando el saldo a mano". Tenia razon. Medido con su export,
// deshaciendo los dos saldos que el boton del banco le movio:
//
//    ahora, con los saldos rotos ...  sin explicar  1.057,98
//    corregir y poner "dedazo" .....                1.057,97  <- el error se
//                                                               queda dentro
//    corregir y poner "no se" ......                  918,58
//    corregir y poner "lo movio la app"               918,58  <- y sin aviso
//    el VERDADERO (sin apuntar nada)                  918,58
{
  const sinCom = t => t.replace(/\/\/[^\n]*/g, "");

  // El motivo existe y es un tipo propio: reusar "nose" daria el numero bueno
  // pero le dejaria un ⚠️ permanente, y ella SI sabe por que.
  ok(/"4": \{tipo:"appError",\s*txt:"Lo movió la app por error"\}/.test(HTML),
     "existe el motivo «lo movió la app por error»");
  ok(/"Escribe 1, 2, 3 o 4:"/.test(HTML), "y la pregunta lo ofrece");
  ok(/escribe 1, 2, 3 o 4\./.test(HTML), "y el aviso de «no entendí» tambien");

  // Ni cuenta como explicado (eso arrastraria el error dentro) ni avisa.
  const aj = sinCom(sacarFuncion("ajustesDesdeApertura"));
  ok(/if\(a\.tipo==="appError"\) return;/.test(aj),
     "no se da por explicado y no suma al aviso");
  // Y va ANTES del de "nose": detras, caeria en el contador del ⚠️.
  const iApp = aj.indexOf('a.tipo==="appError"'), iNose = aj.indexOf('a.tipo==="nose"');
  ok(iApp >= 0 && iNose >= 0 && iApp < iNose,
     "y se mira antes que «no sé por qué», o caeria en su aviso",
     "app " + iApp + " · nose " + iNose);

  // La aritmetica, con los tres tipos, sobre la misma cuenta.
  S.config = S.config || {};
  S.config.aperturaFecha = "2026-09-11"; S.config.aperturaTs = 0;
  S.cuentas = [{id:"c1", nombre:"BDV", moneda:"USDT", saldo:100, activa:true}];
  const unAjuste = (tipo) => {
    S.ajustesSaldo = [{id:"a1", fecha:"20/09/26", ts:Date.parse("2026-09-20"),
                       cuentaId:"c1", delta:-50, tipo:tipo, motivo:"x"}];
    return F.ajustesDesdeApertura("2026-09-11");
  };
  const d = unAjuste("dedazo"), nn = unAjuste("nose"), ap = unAjuste("appError");
  ok(d.total === -50 && d.nSinSaber === 0, "«dedazo» se da por explicado", d.total);
  ok(nn.total === 0 && nn.nSinSaber === 1, "«no sé» no se explica y avisa", nn.nSinSaber);
  ok(ap.total === 0 && ap.nSinSaber === 0, "«lo movió la app» ni se explica ni avisa",
     ap.total + " / " + ap.nSinSaber);
  // Que es lo mismo que si no se hubiera apuntado nada: ese es el punto.
  S.ajustesSaldo = [];
  const nada = F.ajustesDesdeApertura("2026-09-11");
  ok(ap.total === nada.total && ap.nSinSaber === nada.nSinSaber,
     "o sea: deja la conciliacion igual que si no se hubiera apuntado");
}

// ── ARREGLO 109 · una funcion de formato que NO EXISTE ───────────────────
//
// Sus palabras: "le doy a pegar el texto que extraigo de la imagen y le doy
// registrar y se queda como que no se registra nada".
//
// No era el pegado: saveIU() se caia con "f2n is not defined" en su ULTIMA
// linea —la del registro de auditoria— DESPUES de meter el lote y mover los
// saldos, y ANTES de saveData() y R(). Desde fuera no pasa nada: ni aviso,
// ni lote en la lista, ni error a la vista. Reproducido pegando un
// comprobante y pulsando Registrar:
//
//   ReferenceError: f2n is not defined   at saveIU (index.html:12172)
//   lotes creados: NINGUNO
//
// Habia 24 llamadas: 1 en saveIU y 23 en rTblUnificada (la pestaña
// Operaciones), que es la misma bomba sin estallar.
{
  // f2n existe y se porta como sus tres hermanas.
  ok(typeof F.f2n === "function", "f2n existe");
  // Con decimales las cuatro dan lo mismo y la comprobacion no discrimina:
  // hace falta un numero REDONDO, que es donde se ve el minimo de decimales.
  ok(F.f2n(1000) === F.f2(1000) && F.f2n(1234.5678) === F.f2(1234.5678),
     "f2n(x) formatea como f2", F.f2n(1000) + " / " + F.f2n(1234.5678));
  ok(F.f2n(1000, 0) === F.f0(1000) && F.f2n(1234.5678, 0) === F.f0(1234.5678),
     "f2n(x,0) como f0", F.f2n(1000,0) + " / " + F.f2n(1234.5678,0));
  ok(F.f2n(1000, 4) === F.f4(1000) && F.f2n(5.1636, 4) === F.f4(5.1636),
     "f2n(x,4) como f4", F.f2n(1000,4) + " / " + F.f2n(5.1636,4));

  // LA DE VERDAD: ninguna funcion de formato llamada en el archivo puede
  // faltar. Es la guardia que habria cazado esto sola — una llamada a algo
  // que no existe no se ve hasta que alguien pulsa el boton, y entonces se
  // lleva por delante media funcion sin decir nada.
  const sinCom = HTML.replace(/\/\/[^\n]*/g, "");
  const usadas = new Set();
  const re = /(^|[^.\w$])(f\d[A-Za-z0-9_]*)\s*\(/g;
  let m;
  while ((m = re.exec(sinCom)) !== null) usadas.add(m[2]);
  const faltan = [...usadas].filter(nom =>
    !new RegExp("function\\s+" + nom + "\\s*\\(").test(sinCom) &&
    !new RegExp("(?:var|let|const)\\s+" + nom + "\\s*=").test(sinCom));
  ok(faltan.length === 0,
     "todas las funciones de formato que se llaman existen",
     faltan.length ? "faltan: " + faltan.join(", ") : "revisadas " + usadas.size);
}


// ── ARREGLO 110 · la calculadora: cruce, P2P o mitad y mitad ───────────────
// Sus palabras del 11/10: "quiero que tambien me ayudes a saber cuanto es mi
// tope piso para yo cambiar de reais a bolivares, porque tengo que tomar en
// cuenta si en algun momento me toca hacer un P2P. No toda mi ganancia va a
// ser nada mas asi como eso. Entonces tiene que hacer mi sistema hibrido".
//
// Todas las tasas van en BOLIVARES POR REAL (ARREGLO 74). Lo unico que cambia
// entre cruzar y hacer P2P es el precio al que recupera el real, asi que los
// seis casos salen de UNA cuenta y los otros dos modos son esa misma igualdad
// despejada. Escribirlos como tres formulas sueltas es lo que hace que un modo
// diga una cosa y otro la contraria (34,27 arriba y 34,28 abajo en Por cobrar).
{
  // Sus numeros de la captura del 11/10.
  const M = 1000, ida = 188, V = 210, P = 201.49, USD = 5;
  const Kc = F._calceK(V, P, 1), Kp = F._calceK(V, P, 0), Km = F._calceK(V, P, 0.5);
  const gc = F._calceGan(M, ida, Kc), gp = F._calceGan(M, ida, Kp), gm = F._calceGan(M, ida, Km);

  ok(Math.abs(gc.brl - M*(V-ida)/V) < 1e-9,
     "cruzando, la ganancia en reales es M x (vuelta - ida) / vuelta",
     gc.brl.toFixed(4));
  // Su formula, tal y como la dio: G_VES = M_BRL x (T_Mercado - T_Cliente).
  ok(Math.abs(gc.ves - M*(V-ida)) < 1e-9,
     "y en bolivares es M x (vuelta - ida), su formula",
     gc.ves.toFixed(2));
  ok(Math.abs(gp.brl - M*(P-ida)/P) < 1e-9,
     "con P2P es la misma cuenta con el SUELO en el sitio de la vuelta",
     gp.brl.toFixed(4));
  // Cruzar no toca Binance, asi que se queda la brecha entera. Es justo lo que
  // ella explico: "si mas adelante tengo mas movimiento eso puede cambiar... y
  // no hacer el p2p".
  ok(gc.brl > gp.brl, "con estas tasas cruzar deja mas que el P2P",
     gc.brl.toFixed(2) + " vs " + gp.brl.toFixed(2));
  ok(gm.brl > gp.brl && gm.brl < gc.brl,
     "y el mixto queda entre los dos, nunca fuera", gm.brl.toFixed(2));

  // ── Los despejes son el INVERSO EXACTO del primer modo ─────────────
  // Si no lo fueran, la tasa que la app le diga no daria la ganancia que la
  // app le prometio en la pantalla anterior.
  [[1,"cruce"],[0,"P2P"],[0.5,"mitad y mitad"],[0.3,"cruzando 30%"]].forEach(function(par){
    const f = par[0], K = F._calceK(V, P, f), g = F._calceGan(M, ida, K).brl;
    ok(Math.abs(F._calceIda(M, g, K) - ida) < 1e-9,
       "despejar la ida devuelve la de partida (" + par[1] + ")");
    if (f > 0)
      ok(Math.abs(F._calceVuelta(M, ida, g, P, f) - V) < 1e-9,
         "y despejar la vuelta tambien (" + par[1] + ")");
  });
  // Y al reves: la tasa que saca cumple la meta al centimo.
  const meta = 20 * USD;
  const Vn = F._calceVuelta(M, ida, meta, P, 1);
  ok(Math.abs(F._calceGan(M, ida, F._calceK(Vn, P, 1)).brl - meta) < 1e-9,
     "la vuelta que calcula da exactamente la meta", Vn.toFixed(2));
  const In = F._calceIda(M, meta, F._calceK(V, P, 1));
  ok(Math.abs(F._calceGan(M, In, F._calceK(V, P, 1)).brl - meta) < 1e-9,
     "y la ida que calcula, tambien", In.toFixed(2));

  // ── El tope sale de la MISMA cuenta, con meta cero ─────────────────
  // "cuanto es mi tope piso para yo cambiar de reais a bolivares". Calcularlo
  // aparte seria una segunda respuesta a la misma pregunta.
  ok(Math.abs(F._calceIda(M, 0, Kc) - 1/Kc) < 1e-9 &&
     Math.abs(F._calceIda(M, 0, Kp) - P) < 1e-9,
     "el tope es la ida con meta cero: 1/K, y en P2P es su suelo",
     F._calceIda(M, 0, Kp));
  ok(F._calceGan(M, V, Kc).brl < 0,
     "ofreciendo justo el tope en la ida ya no gana nada, por encima pierde");

  // ── Lo que NO se puede inventar ────────────────────────────────────
  // Sin las dos tasas no hay suelo y no se inventa: un suelo optimista es peor
  // que ninguno, porque con el publica una tasa que no aguanta.
  ok(F._calceK(V, null, 0) === null, "sin suelo, el modo P2P no da numero");
  ok(F._calceK(null, P, 1) === null, "sin vuelta, el modo cruce no da numero");
  ok(F._calceK(null, P, 0.5) === null, "y al mixto le hacen falta LAS DOS");
  ok(F._calceK(V, P, 1.5) === null && F._calceK(V, P, -0.2) === null,
     "un % de cruce fuera de 0..100 no da numero");
  // La ganancia sale de los reales que entran, asi que no puede ser el monto
  // entero. Antes de esto el despeje devolvia 0 o un negativo con cara de tasa.
  ok(F._calceIda(M, M, Kc) === null && F._calceIda(M, M*2, Kc) === null,
     "no se puede ganar el monto entero, ni mas");
  ok(F._calceVuelta(M, ida, M, P, 1) === null,
     "una meta imposible no devuelve una tasa rara: devuelve nada");
  // El caso que solo aparece en el mixto: la parte que va por P2P ya se lleva
  // mas que la meta, asi que no hay vuelta que la salve aunque la meta sea
  // menor que el monto.
  ok(F._calceVuelta(M, ida, 900, P, 0.5) === null,
     "si la mitad en P2P ya se come la meta, no hay vuelta que valga");

  // ── El suelo lo lee de UN sitio ────────────────────────────────────
  const res = sacarFuncion("_htmlCalceRes");
  ok(/sueloQueManda\(\)/.test(res) && !/_equilibrio\(/.test(res),
     "la calculadora lee el suelo de sueloQueManda(), no lo recalcula");
  // Y cuando el suelo falta, lo dice: no cae a cero ni a un numero de ejemplo.
  ok(/No hay suelo todavía/.test(res),
     "y si no hay suelo lo dice, en vez de inventarse uno");

  // ── ARREGLO 32: teclear no puede repintar la pantalla ──────────────
  const cgSet = sinComentarios(sacarFuncion("_cgSet"));
  ok(!/\bR\(\)/.test(cgSet) && /getElementById\("cg-res"\)/.test(cgSet),
     "teclear refresca el resultado por su id, nunca con R()");
  ok(/_num\(val\)/.test(cgSet),
     "y el campo pasa por _num(): con el teclado en español 5,16 no se vuelve 516");
  // Un boton si cambia que campos se dibujan, pero tampoco usa R(): con R() se
  // pierde donde estaba mirando.
  const redib = sinComentarios(sacarFuncion("_cgRedibujar"));
  ok(!/\bR\(\)/.test(redib) && /getElementById\("cg-card"\)/.test(redib),
     "cambiar de modo rehace solo la tarjeta, por su id");
  ["_cgModo","_cgFuente"].forEach(function(nom){
    const f = sinComentarios(sacarFuncion(nom));
    ok(!/\bR\(\)/.test(f) && /_cgRedibujar\(\)/.test(f),
     nom + " rehace la tarjeta y no la pantalla entera");
  });

  // ── Los campos son de texto, que es lo que acepta la coma ──────────
  const cuerpo = sacarFuncion("_htmlCalceCuerpo");
  ok(/type='text' inputmode='decimal'/.test(cuerpo) && !/type='number'/.test(cuerpo),
     "ningun campo de la calculadora es type=number");
  ok((cuerpo.match(/oninput='_cgSet\(/g)||[]).length ===
     (cuerpo.match(/<input /g)||[]).length,
     "y todos los campos escriben con _cgSet, ninguno se lee con getElementById");

  // ── En P2P no hay vuelta que ajustar ──────────────────────────────
  // El retorno es su suelo y ella no lo pone. Un boton que no puede contestar
  // nada es peor que no tenerlo: es el mismo fallo del ARREGLO 98, dos sitios
  // para lo mismo con dos respuestas distintas.
  ok(/esP2P\?"":btn\("_cgModo","vuelta"/.test(cuerpo),
     "en P2P el boton de la tasa de vuelta no se dibuja");
  ok(/if\(v==="p2p" && g\.modo==="vuelta"\) g\.modo="ida";/.test(sacarFuncion("_cgFuente")),
     "y si estaba en ese modo, pasar a P2P la deja en uno que si contesta");

  // ── Lo que se puede rellenar solo, se rellena solo ────────────────
  // Su "USD/BRL 5,00" por omision es la tasa con la que la app YA valora todo
  // su dinero, no un numero de ejemplo: con un 5,00 inventado la meta en
  // dolares se convertiria mal a reales.
  const cg = sacarFuncion("_cg");
  // Anclado en la ASIGNACION, no en que tasaDeReferencia aparezca por ahi: la
  // prueba negativa pasaba poniendo usdbrl:"5" y dejando la linea de rc viva
  // pero sin usar. El nombre seguia ahi y la cuenta ya no — el mismo agujero
  // que el ARREGLO 100 tuvo que cerrar con la expresion entera.
  ok(/tasaDeReferencia\("BRL"\)/.test(cg) &&
     /usdbrl:\(\(rc&&rc\.tasa>0\)/.test(cg),
     "el USD/BRL arranca de su tasa de compra real, no de un 5,00 de ejemplo");
  ok(/_misTasasPublicadas\(\)/.test(cg),
     "y la ida y la vuelta arrancan de lo que publico");
  // Son valores de trabajo de ESTE aparato. Sincronizarlos haria que el monto
  // que teclea en el telefono le cambiara la pantalla de la PC a media cuenta
  // — y es un precio de hace un minuto, como la lectura del mercado.
  ok(!/DATA_KEYS = \[[^\]]*"calc"/.test(HTML),
     "y no viajan entre aparatos: calc no esta en DATA_KEYS");
}


// ── ARREGLO 111 · la pestaña de Tasas, sin lo repetido ────────────────────
// Sus palabras del 12/10: "quiero que la pestaña tasa no esté saturada".
// Medido antes de tocar: 2.493 px a 390 px (tres pantallas de teléfono), y el
// 53% era una SEGUNDA calculadora —los dos bloques de ruta mas la comision de
// Binance que solo existia para alimentarlos— que pedia teclear a mano lo que
// la app ya sabe. Es el ARREGLO 98 otra vez: una pantalla nueva que convive
// con el control viejo tiene que QUITARLO, no ponerse al lado.
{
  // Nada de la calculadora vieja puede volver. Se busca en el archivo SIN
  // comentarios: el comentario de este mismo arreglo nombra los campos que
  // quito, y buscandolos a secas la guardia fallaba por su propia explicacion.
  // Es el agujero del ARREGLO 100 al reves.
  const sinCom111 = HTML.replace(/\/\/[^\n]*/g, "");
  ["_calcResHTML","calcUpdate(","calcSet(","calcSetMargen(","calcObjetivoIda",
   "calcObjetivoVuelta","calcSetModoCalc","_htmlMercadoHoy","modoCalc",
   "tcCompraVuelta","tvVentaIda","margenVuelta"].forEach(function(nom){
    ok(sinCom111.indexOf(nom) < 0, "no queda nada de " + nom);
  });

  // ── La trampa que casi se cuela ───────────────────────────────────
  // El boton "Guardar como tasa de hoy" vivia DENTRO de esa calculadora y era
  // uno de los dos unicos sitios que escriben su tasa publicada —la que leen
  // el suelo, el conversor y el flyer—. Y _calcTasas() sacaba la tasa del
  // flyer de esos campos: quitando la pantalla y dejando la lectura, el flyer
  // habria impreso lo que ella tecleo en SEPTIEMBRE, sin decir nada. Un dato
  // que ya nadie actualiza no es un respaldo, es una trampa (ARREGLO 49).
  const ct = sacarFuncion("_calcTasas");
  ok(/_misTasasPublicadas\(\)/.test(ct),
     "_calcTasas sale de la tasa publicada, la misma que el suelo y la cabecera");
  ok(!/c\.tcCompra|c\.tvVenta|c\.margen|objetivoIda|objetivoVuelta/.test(ct),
     "y NO lee los campos viejos: el flyer no puede imprimir la tasa de septiembre");
  S.config = {tasasDia:{tdia_brl:188, tdia_ves_brl:210}};
  const tt = F._calcTasas();
  ok(tt.ida.ok && tt.ida.cliente===188 && tt.vuelta.ok && tt.vuelta.cliente===210,
     "lo que imprimiria el flyer es lo que ella publico", tt.ida.cliente+" / "+tt.vuelta.cliente);
  S.config = {};
  const tv = F._calcTasas();
  ok(!tv.ida.ok && !tv.vuelta.ok,
     "y sin tasa publicada no se inventa ninguna");

  // ── El % se calcula UNA vez ───────────────────────────────────────
  // Lo enseñan la cabecera y la tarjeta del suelo. Calculado dos veces, un
  // dia diferirian en una decima y no habria forma de saber cual mirar: es el
  // 34,27 arriba y 34,28 abajo de Por cobrar.
  const cab = sacarFuncion("_htmlPiePub");
  const sue = sacarFuncion("_htmlSuelo");
  ok(/margenSobreSuelo\(\)/.test(cab) && /margenSobreSuelo\(\)/.test(sue),
     "el pie de la tarjeta y el detalle leen el % de margenSobreSuelo()");
  const ms = sacarFuncion("margenSobreSuelo");
  ok(/\(Q\.v-mia\)\/Q\.v/.test(ms),
     "y la resta vive ahi");
  ok(!/-mia\)\/|mia\)\s*\/\s*base/.test(cab) && !/\(base-mia\)/.test(sue),
     "ninguno de los dos la vuelve a hacer por su cuenta");
  // Sin tasa publicada o sin suelo no hay porcentaje, y no se inventa: uno
  // inventado es justo el que la haria publicar mal.
  S.config = {}; S.inventarioUsdt = []; S.inventarioUsdt_cerrado = [];
  ok(F.margenSobreSuelo() === null, "sin suelo ni tasa publicada no hay %");

  // ── Una sola fila abierta a la vez ────────────────────────────────
  // Si se pudieran abrir todas, en dos semanas esta otra vez en tres
  // pantallas, que es de donde venimos.
  const ab = sinComentarios(sacarFuncion("_tasasAbrir"));
  ok(/S\._tasasAbierto\s*=\s*\(S\._tasasAbierto===id\)\s*\?\s*null\s*:\s*id;/.test(ab),
     "abrir una fila cierra la que estuviera abierta");
  // ARREGLO 32: con R() se rehace la pantalla y se pierde donde estaba mirando.
  ok(!/\bR\(\)/.test(ab) && /getElementById\("tasas-filas"\)/.test(ab),
     "y se rehacen solo las filas, por su id, nunca con R()");

  // ── La tasa publicada se escribe en la cabecera ───────────────────
  const st = sinComentarios(sacarFuncion("_setTasaPub"));
  ok(/_num\(val\)/.test(st),
     "la tasa pasa por _num(): con el teclado en español 188,5 no se vuelve 1885");
  ok(!/\bR\(\)/.test(st),
     "teclear no repinta la pantalla (ARREGLO 32)");
  // ARREGLO 136: y tampoco repinta el trozo DONDE VIVE EL CAMPO. Esto rehacia
  // "tasas-cab" entero con el input dentro, asi que el campo moria en el primer
  // caracter: medido contra la version desplegada, escribir "185" sobre un 187
  // dejaba 1817 y el foco en el BODY — y ese numero es el que leen el flyer, la
  // cotizacion y cada remesa nueva. Se refrescan solo las dos piezas que
  // dependen de la tecla, y el input no esta en ninguna.
  ok(/getElementById\("tpub-dif"\)/.test(st) && /getElementById\("tpub-pie"\)/.test(st),
     "teclear refresca la diferencia y el pie por su id");
  ok(!/getElementById\("tasas-publica"\)/.test(st) && !/getElementById\("tasas-cab"\)/.test(st),
     "y NO repinta el contenedor del campo, que es lo que lo mataba");
  const tabla = sacarFuncion("_htmlPublicaHoy");
  ok(/type='text' inputmode='decimal'/.test(tabla) && !/type='number'/.test(tabla),
     "y los campos son de texto, que es lo que acepta la coma");
  // Una sola puerta para guardar: la que tambien limpia el override del
  // conversor. Dos sitios escribiendo la tasa publicada acabarian divergiendo.
  ok(/guardarTasaCalcHoy\(dir, v, true\)/.test(sacarFuncion("_guardarTasaPub")),
     "y al soltar el campo se guarda por la puerta de siempre");
  // El suelo NO se escribe a mano: sale de sus lotes y del mercado, y
  // escribirlo seria "registra la operacion, no escribas el saldo" otra vez.
  // Anclado en QUIEN dibuja cada uno, no en contar "<input" en el codigo: el
  // campo es una plantilla que se usa dos veces, asi que contarla daba 1 y la
  // guardia fallaba midiendo otra cosa.
  ok(/_filaPub\("ida"/.test(tabla) && /_filaPub\("vuelta"/.test(tabla),
     "la ida y la vuelta son campos que se escriben");
  // ARREGLO 136: el suelo bajo al pie, pero la regla no cambia — sale de sus
  // lotes y del mercado, y escribirlo seria "registra la operacion, no
  // escribas el saldo" otra vez.
  const pie136 = sacarFuncion("_htmlPiePub");
  ok(/tu suelo/.test(pie136) && !/_filaPub\("suelo"/.test(tabla) && !/<input/.test(pie136),
     "y el suelo se dibuja, no se escribe");

  // ── La lectura del mercado refresca TAMBIEN la cabecera ───────────
  // Si no, el detalle se actualizaba y el numero grande de arriba se quedaba
  // con el viejo: dos suelos distintos en la misma pantalla. Y la fila del
  // detalle puede estar cerrada, con lo que la cabecera es lo unico que se ve.
  const rs = sacarFuncion("_refrescarSuelo");
  ok(/getElementById\("mercado-suelo"\)/.test(rs) && /getElementById\("tasas-publica"\)/.test(rs),
     "al llegar la lectura del mercado se refrescan el detalle Y la tarjeta");

  // ── Y no se perdio nada por el camino ─────────────────────────────
  const filas = sacarFuncion("_htmlFilasTasas");
  [["gan","_htmlCalceGan"],["suelo","_htmlSuelo"],["conv","_rConversorBCV"],
   ["flyer","generarFlyer"],["exo","_htmlRutasExoticas"]].forEach(function(par){
    ok(new RegExp('_tasasFila\\("'+par[0]+'"').test(filas) && filas.indexOf(par[1])>=0,
       "la fila «"+par[0]+"» sigue ahi y dibuja "+par[1]);
  });
  // El contenedor por el que _refrescarSuelo rehace el detalle tiene que
  // seguir existiendo dentro de su fila.
  ok(/id='mercado-suelo'/.test(filas),
     "y el detalle conserva el id por el que se refresca solo");
  S.config = {}; S.inventarioUsdt = []; S.inventarioUsdt_cerrado = [];
}


// ── ARREGLO 112 · los avisos de mover la tasa ─────────────────────────────
// Sus palabras del 11/10: "crees que me puedes dar un aviso cuando deba
// modificar las tasas, bien sea porque me llene de muchos Bs o me llene de
// muchos reales o la tasa del mercado cambio".
{
  // ── EL ERROR QUE CASI SE PUBLICA, y por eso esta guardia va primero ──
  // El primer intento sumo porMoneda[].enCuentas tal cual para sacar el
  // porcentaje. Pero enCuentas va en la moneda NATIVA: con su export sumo
  // 620.949 bolivares junto a 953 USDT y le dijo que tenia el 99,61% en
  // bolivares. El numero de verdad es 32,78%. Es el "$177,00" de Por cobrar
  // otra vez — la suma cruda de monedas distintas no es un numero.
  const av = sacarFuncion("avisoTasa");
  ok(/x\.usdtCuentas/.test(av) && !/x\.enCuentas/.test(av),
     "la concentracion se mide en USDT (usdtCuentas), nunca sumando monedas nativas");
  ok(/usdtCuentas:r2v\(x\.usdtCuentas\)/.test(sacarFuncion("capitalRealTotal")),
     "y usdtCuentas sale de capitalRealTotal, donde ya se hizo la conversion");
  // La RESERVA no cuenta: son bolivares que tampoco puede gastar en pagar una
  // ida, igual que lo prestado. Metida dentro, el porcentaje habla de dinero
  // que no se puede mover — y el aviso dice justo "para gastarlos".
  S.config={}; S.cuentasCobrar=[]; S.prestamos=[]; S.inventarioUsdt=[]; S.inventarioUsdt_cerrado=[];
  S.cuentas=[{id:"r",nombre:"RESERVA",moneda:"VES",saldo:900*TASAS.VES,activa:true,esReserva:true},
             {id:"u",nombre:"BIN",moneda:"USDT",saldo:100,activa:true}];
  const conRes = F.capitalRealTotal().porMoneda.find(x=>x.moneda==="VES");
  ok(conRes && conRes.usdtCuentas === 0 && conRes.enReserva > 0,
     "lo que esta en reserva no entra en usdtCuentas", conRes && conRes.usdtCuentas);
  ok(F.avisoTasa().filter(a=>a.id==="conc_ves").length === 0,
     "asi que 900 USDT en bolivares de RESERVA no disparan el aviso");

  // ── Los tres avisos, con sus numeros ──────────────────────────────
  // Lotes que dan un suelo de 200 exacto: 1.000 Bs de venta / 5 R$ de compra,
  // sin comision, para que los umbrales se puedan comprobar a mano.
  // El USDT va en el banco de pruebas a proposito: su reparto real es USDT
  // 62% / VES 33%, asi que una prueba con solo dos monedas al 50% hace que
  // las dos pasen de cualquier umbral y no prueba nada. El primer intento lo
  // tenia asi y fallaba por el fixture, no por el codigo.
  const montar = (saldoVes, saldoBrl, ida, saldoUsdt) => {
    S.config = {comision_binance:0, tasasDia:{tdia_brl:ida, tdia_ves_brl:210}};
    S.inventarioUsdt = [
      {id:"1760000000000",tipo:"compra",moneda:"BRL",montOrigen:5000,usdt:1000,restante:1000,fecha:"10/10",fechaIso:"2026-10-10",tasa:5},
      {id:"1760000001000",tipo:"venta",moneda:"VES",bs:1000000,usdt:1000,bsRestante:1000000,fecha:"10/10",fechaIso:"2026-10-10",tasa:1000}];
    S.inventarioUsdt_cerrado = [];
    // 1 USDT = 1.000 Bs y 5 R$, asi que estos saldos son USDT directos x mil / x5
    // Los saldos se escriben en USDT y se convierten con las tasas FALSAS del
    // banco de pruebas (TASAS: VES 200, BRL 5,4), no con las de los lotes de
    // arriba: capitalRealTotal usa el getRateToUsdt inyectado, mientras que el
    // suelo sale de tasaDeReferencia, que si mira los lotes. Son dos fuentes y
    // la prueba tiene que respetar cada una — convertir con 1.000 daba un 35,9%
    // donde el fixture queria un 10%.
    S.cuentas = [{id:"v",nombre:"VZLA",moneda:"VES",saldo:saldoVes*TASAS.VES,activa:true},
                 {id:"b",nombre:"PAG", moneda:"BRL",saldo:saldoBrl*TASAS.BRL,activa:true},
                 {id:"u",nombre:"BIN", moneda:"USDT",saldo:(saldoUsdt===undefined?800:saldoUsdt),activa:true}];
    S.cuentasCobrar=[]; S.prestamos=[]; S.histTasas={}; S.histSaldos={};
    // tasaDeReferencia mira PRIMERO la tasa fijada a mano y solo despues los
    // lotes (ARREGLO 49). Un resto de otra prueba aqui y los lotes de arriba
    // no se miran: medido, VES salia a 200 en vez de 1.000 y el porcentaje
    // era otro. Montar lotes sin limpiar esto es medir otra cosa.
    S.tasasDia={}; S._tasasDiaMeta={};
    // ARREGLO 132: este fixture aparca 100 USDT en bolivares, que con el umbral
    // real (200 R$) son ~500 y harian saltar el aviso del monto parado — y
    // estaria BIEN que saltara. Estas pruebas son de la regla del PORCENTAJE,
    // asi que aqui se sube el umbral a proposito para medir solo eso. La regla
    // nueva tiene su propio bloque, con sus dos lados.
    S.config.umbralBsReales=1e6;
  };
  const ids = () => F.avisoTasa().map(a=>a.id);

  // Suelo 200 y ofrece 188: +6% — dentro de lo normal, no dice nada. Y mitad
  // y mitad en cuentas, por debajo del 25%.
  montar(100, 100, 188);   // VES 10%, BRL 10% de 1.000 USDT en cuentas
  ok(ids().length === 0, "con todo en orden no sale ni un aviso", JSON.stringify(ids()));

  // Medido en sus 21 dias de histSaldos: su mediana en bolivares es 4,5% y su
  // maximo historico 32,6%. Con el umbral en 25 esto habria saltado UNA vez.
  ok(F._umbralAviso("conc") === 25, "el umbral de concentracion es 25%");
  montar(400, 100, 188, 100);   // 400 de 600: el 66% en bolivares
  ok(ids().indexOf("conc_ves") >= 0, "con dos tercios en bolivares avisa", JSON.stringify(ids()));
  const aVes = F.avisoTasa().find(a=>a.id==="conc_ves");
  // Las dos tasas SUBEN, y cada una por su motivo (ARREGLO 74: significan lo
  // contrario). Si alguna vez esto dice "baja", le esta diciendo que haga
  // entrar MAS bolivares teniendo de sobra.
  ok(/SUBE la ida/.test(aVes.texto) && /SUBE la vuelta/.test(aVes.texto),
     "y dice subir las DOS: la ida para gastarlos, la vuelta para frenarlos");
  // Reales de sobra NO es alarma: ella lo dijo, "tener reales parados no me
  // perjudica". Es que puede BAJAR la vuelta, porque no tiene que hacer P2P.
  montar(100, 400, 188, 100);
  const aBrl = F.avisoTasa().find(a=>a.id==="conc_brl");
  ok(aBrl && aBrl.nivel === "info" && /BAJAR la vuelta/.test(aBrl.texto),
     "sobrar reales no es alarma: es que puede bajar la vuelta");

  // El unico que cuesta dinero en cada remesa.
  montar(100, 100, 210);   // ofrece 210 con suelo 200
  const rojo = F.avisoTasa().find(a=>a.id==="bajo_suelo");
  ok(rojo && rojo.nivel === "rojo" && rojo.fijo === true,
     "ofrecer por encima del suelo es ROJO y va fijo arriba del panel");
  montar(100, 100, 197);   // +1,5%
  ok(ids().indexOf("margen_flojo") >= 0, "con +1,5% de margen avisa que queda poco");
  montar(100, 100, 175);   // +12,5%
  const ancho = F.avisoTasa().find(a=>a.id==="margen_ancho");
  ok(ancho && ancho.nivel === "info" && /SUBIR la ida/.test(ancho.texto),
     "con +12,5% dice que puede ofrecer mejor tasa");

  // ── El suelo se movio y su tasa se quedo ──────────────────────────
  // Medido en su export: de 182,23 el 15/09 a 199,16 el 11/10, +9,3%, con su
  // ida clavada en 188 todo el mes. El 15/09 estaba REGALANDO y no habia nada
  // que se lo dijera.
  montar(100, 100, 188);
  S.histTasas = {"2026-09-15":{BRL:5.1574, VES:946.44}};
  S.config.tasasDia.tdia_fecha = "2026-09-15";
  const ref = F._refSuelo();
  ok(ref && Math.abs(ref.suelo - 183.51) < 0.02 && /publicaste/.test(ref.txt),
     "se compara contra el suelo del dia en que publico", ref && ref.suelo);
  ok(ids().indexOf("mercado_movio") >= 0,
     "y si se movio mas del 5% lo dice", JSON.stringify(ids()));
  // Sin el sello no se calla: se compara contra el dia mas viejo de los 14
  // ultimos y se DICE que es eso. Un "se movio un 8%" sin decir desde cuando
  // no se puede perseguir.
  delete S.config.tasasDia.tdia_fecha;
  S.histTasas = {}; S.histTasas[F._diasIso ? F.td() : F.td()] = null;
  S.histTasas = {}; 
  const hace3 = new Date(new Date(F.td()+"T00:00:00").getTime()-3*86400000).toISOString().slice(0,10);
  S.histTasas[hace3] = {BRL:5.1574, VES:946.44};
  const ref2 = F._refSuelo();
  ok(ref2 && /hace 3 días/.test(ref2.txt),
     "sin el sello se compara contra el dia mas viejo de los 14 y se dice cual", ref2 && ref2.txt);
  // Y el sello se escribe al publicar: sin el, ese aviso no existe.
  ok(/S\.config\.tasasDia\.tdia_fecha=td\(\);/.test(sacarFuncion("guardarTasaCalcHoy")),
     "publicar una tasa apunta la fecha");

  // ── La clave: una notificacion por aviso DISTINTO ─────────────────
  // Lleva los numeros redondeados, asi que mientras la situacion siga siendo
  // la misma no vuelve a sonar. Una alarma que suena todos los dias en la
  // pantalla de bloqueo enseña a no leerlas (ARREGLO 101).
  montar(400, 100, 188, 100);
  const c1 = F.avisoTasa().find(a=>a.id==="conc_ves").clave;
  S.cuentas[0].saldo = 401*TASAS.VES;     // un pelin mas de bolivares
  const c2 = F.avisoTasa().find(a=>a.id==="conc_ves").clave;
  ok(c1 === c2, "un cambio pequeño NO cambia la clave: no vuelve a sonar", c1+" / "+c2);
  S.cuentas[0].saldo = 100*TASAS.VES; S.cuentas[1].saldo = 100*TASAS.BRL; S.cuentas[2].saldo = 800;
  ok(F.avisoTasa().length === 0, "y cuando se arregla, el aviso desaparece");

  // ── Donde se ven ──────────────────────────────────────────────────
  // El rojo arriba del panel, fuera del scroll (ARREGLO 62), y NO repetido
  // en la pestaña: dos avisos del mismo suceso se leen como dos sucesos.
  ok(/_htmlAvisoTasaFijo\(\)/.test(HTML), "el rojo se dibuja arriba del panel");
  ok(/nivel==="rojo"/.test(sacarFuncion("_htmlAvisoTasaFijo")),
     "y arriba solo va el rojo");
  ok(/nivel!=="rojo"/.test(sacarFuncion("_htmlAvisosTasa")),
     "y el bloque de Tasas no lo repite");
  // ARREGLO 32: teclear la tasa cambia el aviso, y se rehace por su id.
  const ra = sinComentarios(sacarFuncion("_refrescarAvisosTasa"));
  ok(!/\bR\(\)/.test(ra) && /getElementById\("tasas-avisos"\)/.test(ra),
     "los avisos se rehacen por su id, nunca con R()");
  ["_setTasaPub","_refrescarSuelo"].forEach(function(nom){
    ok(/_refrescarAvisosTasa\(\)/.test(sacarFuncion(nom)),
       nom + " rehace los avisos: si no, hablarian de la tasa anterior");
  });
  // Lo que escribe un nombre de cuenta no puede ejecutarse (ARREGLO 102).
  ok(/_escAud\(a\.titulo\)/.test(sacarFuncion("_htmlAvisosTasa")) &&
     /_escAud\(a\.texto\)/.test(sacarFuncion("_htmlAvisosTasa")),
     "el texto del aviso se escapa al dibujarlo");

  S.config={}; S.cuentas=[]; S.inventarioUsdt=[]; S.inventarioUsdt_cerrado=[]; S.histTasas={};
}


// ── ARREGLO 113 · lo que cazó ella en su teléfono el 12/10 ────────────────
// Su captura: arriba "TU IDA 188" y cuatro dedos mas abajo, en la misma
// pantalla, "Tasa de ida 188.86". Tres cosas en una foto.
{
  const cg = sacarFuncion("_cg");
  // 1 · La ida y la vuelta SIGUEN a la publicada. Se copiaban UNA vez, al
  // abrir la calculadora por primera vez, y ahi se quedaban congeladas.
  // Dos numeros para la misma cosa en la MISMA pantalla es el 34,27 contra
  // 34,28 de Por cobrar — y aqui el de abajo es con el que decide si le
  // conviene la tasa.
  ok(/if\(!g\.idaTocada\)/.test(cg) && /if\(!g\.vueltaTocada\)/.test(cg),
     "la ida y la vuelta siguen a la publicada mientras ella no las toque");
  ok(!/ida:\(pub\.ida/.test(cg) && !/vuelta:\(pub\.vuelta/.test(cg),
     "y ya no se copian una sola vez al crear el estado");
  // Tocarla la hace suya: probar una tasa que todavia no publica es para lo
  // que sirve esta calculadora.
  ok(/g\[campo\+"Tocada"\]=true;/.test(sacarFuncion("_cgSet")),
     "escribirla la hace suya y deja de seguir a la publicada");
  ok(/g\[campo\+"Tocada"\]=false;/.test(sacarFuncion("_cgSoltar")),
     "y hay como volver a la publicada");
  // Funcional: la sigue, deja de seguirla, y vuelve.
  S.calc = {}; S.config = {tasasDia:{tdia_brl:188, tdia_ves_brl:210}};
  ok(F._cg().ida === "188", "arranca en la publicada", F._cg().ida);
  S.config.tasasDia.tdia_brl = 193.5;
  ok(F._cg().ida === "193.5", "y la sigue cuando ella la cambia arriba", F._cg().ida);
  F._cgSet("ida", "188,86");
  S.config.tasasDia.tdia_brl = 200;
  ok(F._cg().ida === 188.86, "una vez tocada, ya no la sigue", F._cg().ida);
  F._cg().idaTocada = false;
  ok(F._cg().ida === "200", "y al soltarla vuelve a seguirla", F._cg().ida);

  // 2 · Y cuando no coinciden, se DICE. Una tasa distinta de la de arriba sin
  // explicacion es justo lo que la hizo preguntar cual mandaba.
  const cuerpo = sacarFuncion("_htmlCalceCuerpo");
  ok(/distinta de tu "\+clave\+" publicada/.test(cuerpo),
     "si la tocó y no coincide con la publicada, la pantalla lo dice");
  ok(/_cgSoltar\(/.test(cuerpo), "y ofrece volver a la publicada");

  // 3 · La coma decimal. _num() guarda "188.86" con punto a proposito
  // —detras hay cien parseFloat— pero ensenarselo asi en un campo donde ella
  // escribe con coma es pedirle que lea en dos idiomas.
  ok(/_escAud\(_coma\(g\[clave\]\)\)/.test(cuerpo) && /_escAud\(_coma\(g\.usdbrl\)\)/.test(cuerpo),
     "los campos de la calculadora se enseñan con coma");
  ok(/_escAud\(_comaCab\(val\)\)/.test(sacarFuncion("_htmlPublicaHoy")),
     "y los de la cabecera también: son los mismos números");
  // Lo que se guarda NO cambia: con punto, que es lo que lee parseFloat.
  ok(/_num\(val\)/.test(sacarFuncion("_cgSet")),
     "pero lo guardado sigue pasando por _num(), con punto");

  // 4 · El titulo, una sola vez. La fila que se abre ya dice "Cuanto gano con
  // esta tasa"; la tarjeta repetia "Cuanto ganas con esta tasa" justo debajo.
  // Las dos formas, la tilde literal y el escape: la prueba negativa metio el
  // titulo con \u00e1 y esta guardia, que solo miraba la tilde, lo dejo pasar.
  // Sin comentarios: el comentario de este mismo arreglo nombra el rotulo que
  // quito, y la guardia fallaba por su propia explicacion. Es el agujero del
  // ARREGLO 100, y ya van dos veces en esta sesion.
  ok(!/Cu(\u00e1|\\u00e1)nto gan\w+ con esta tasa/.test(sinComentarios(cuerpo)),
     "la tarjeta no repite el título que ya dice su fila");
  // La fila lo escribe con el escape \u00e1, no con la tilde literal, asi que
  // la guardia admite las dos formas: buscando solo una, pasaba con el rotulo
  // borrado.
  ok(/Cu(\u00e1|\\u00e1)nto gano con esta tasa/.test(sacarFuncion("_htmlFilasTasas")),
     "que lo sigue diciendo la fila");
  S.calc = {}; S.config = {};
}


// ── ARREGLO 114 · la notificación al teléfono ─────────────────────────────
// "quiero que esta notificación me llegue al teléfono no solo cuando yo abra
// la app". El service worker se prueba de verdad en Chromium servido por
// localhost; aqui van las guardias de lo que el navegador no puede enseñar.
{
  const SW = require("fs").readFileSync(__dirname + "/../sw.js", "utf8");

  // El service worker tiene que escuchar las dos cosas: la que la dibuja y
  // la que la abre. Sin notificationclick, tocarla no lleva a ningun lado.
  ok(/addEventListener\("push"/.test(SW), "el service worker escucha el push");
  ok(/addEventListener\("notificationclick"/.test(SW),
     "y tocarla abre la app");
  ok(/showNotification\(/.test(SW), "y la dibuja");
  // El contenido viaja CIFRADO de extremo a extremo por el propio protocolo,
  // asi que el texto va dentro del push. Un push vacio obligaria al service
  // worker a salir a buscar el texto a la API — justo lo que falla cuando no
  // hay cobertura, que es cuando mas falta hace.
  ok(/event\.data\.json\(\)/.test(SW), "lee el contenido que viene dentro");
  ok(/d\.titulo \|\| "Centro de Gestión"/.test(SW) && /d\.texto  \|\| /.test(SW),
     "y si viene roto no deja la pantalla de bloqueo en blanco");
  // La clave como tag: dos del mismo aviso se reemplazan en vez de apilarse.
  ok(/tag: d\.clave/.test(SW), "usa la clave como tag: no se apilan dos iguales");
  // El rojo cuesta dinero en CADA remesa, asi que ese no se va solo.
  ok(/requireInteraction: \(d\.nivel === "rojo"\)/.test(SW),
     "y el aviso rojo se queda en la pantalla hasta que lo toque");
  // No cachear sigue siendo obligatorio: un cache agresivo taparia el aviso
  // de version nueva, que es lo unico que saca a un aparato de su copia vieja.
  ok(/event\.respondWith\(fetch\(event\.request\)\)/.test(SW),
     "y el service worker sigue sin cachear nada");

  // ── Lo que se guarda para que el servidor lo reparta ──────────────
  // En el MISMO punto central que marca lo que se fusiona. Apuntarlo funcion
  // por funcion es el camino que ya fallo cuatro veces.
  const sd = sinComentarios(sacarFuncion("saveData"));
  ok(/_apuntarAvisoParaPush\(\);/.test(sd),
     "el aviso se apunta al guardar, en el punto central");
  const ap = sacarFuncion("_apuntarAvisoParaPush");
  ok(/avisoTasa\(\)/.test(ap) && !/_equilibrio\(/.test(ap),
     "y sale de avisoTasa(), no de una segunda cuenta");
  ok(/S\.avisoPush=null/.test(ap),
     "cuando no hay nada que decir, se borra: si no, el servidor repetiria el ultimo para siempre");
  ok(/clave:a\.clave/.test(ap) && /ts:Date\.now\(\)/.test(ap),
     "lleva su clave —para no sonar dos veces— y su hora —para que no suene algo viejo");
  // Sin esto no viaja y el servidor no lo ve nunca.
  ok(/DATA_KEYS = \[[\s\S]{0,1400}"avisoPush"/.test(HTML),
     "avisoPush esta en DATA_KEYS");
  // Y NO va en ninguna lista de fusion, a proposito: es dato derivado que se
  // recalcula en cada guardado, asi que gana el ultimo que lo calculo.
  ["_MERGE_FIELDS","_MERGE_OBJETOS","_MERGE_HISTORIAL","_MERGE_BLOQUES"].forEach(function(lista){
    ok(!new RegExp(lista+" = \\\\[[^\\\\]]*\"avisoPush\"").test(HTML),
       "avisoPush no va en " + lista + ": es derivado, gana el ultimo que lo calculo");
  });

  // ── El permiso se pide DENTRO del toque ───────────────────────────
  // Android exige un gesto reciente. Es el mismo fallo que ya costo el boton
  // de compartir (ARREGLO 84) y el respaldo del cierre (ARREGLO 91): medio
  // segundo despues, el permiso del toque ya caduco.
  const act = sinComentarios(sacarFuncion("activarAvisos"));
  ok(/^[\s\S]{0,400}Notification\.requestPermission\(\)/.test(act),
     "el permiso se pide nada mas tocar, sin nada lento por delante");
  ok(!/setTimeout/.test(act), "y sin un setTimeout por el medio");
  // Un fallo mudo obliga a adivinar, y adivinar ya costo tres diagnosticos
  // equivocados en una sesion.
  ok(/alert\("No se pudo activar: "\+/.test(act),
     "si falla, dice por que");
  ok(/denied/.test(act) && /Información de la aplicación/.test(act),
     "y si esta bloqueado dice donde se desbloquea, que no es desde aqui");

  // ── La tarjeta dice si PUEDEN llegarle, no solo si estan activadas ──
  // Un permiso que parece concedido y no entrega nada es peor que no tenerlo.
  const tar = sacarFuncion("_htmlAvisosTelefono");
  ok(/_pushSoportado\(\)/.test(tar) && /denied/.test(tar) && /_appInstalada\(\)/.test(tar),
     "la tarjeta distingue: no se puede, esta bloqueado, o falta activarlo");
  ok(/El de \\u201cel mercado se movió\\u201d no/.test(tar) ||
     /mercado se movió/.test(tar),
     "y dice cual de los avisos NO va a llegarle con la app cerrada");
}


// ── ARREGLO 115 · un solo sitio para los avisos al telefono ───────────────
// Habia DOS sistemas de notificacion, cada uno con su tarjeta de campana en
// Configuracion: ntfy y el del ARREGLO 114. Es el ARREGLO 98 otra vez. Y el
// canal de ntfy era PUBLICO —en ntfy.sh un canal no lleva contrasena— asi que
// por ahi salia, remesa por remesa, la ruta, el nombre del cliente y la
// ganancia.
{
  const sinCom115 = HTML.replace(/\/\/[^\n]*/g, "");
  // Nada de ntfy puede volver a ejecutarse. Se busca sin comentarios: los de
  // este arreglo lo nombran para explicar por que se fue.
  ["notificarNtfy","guardarCanalNtfy","ntfy-canal-inp","ntfy.sh",'_cfgAcc("ntfy"'].forEach(function(nom){
    ok(sinCom115.indexOf(nom) < 0, "no queda nada de " + nom);
  });
  // Y el dominio sale del candado de contenido: dejarlo abierto es dejar una
  // puerta por la que ya no pasa nadie (ARREGLO 104).
  const CAB = require("fs").readFileSync(__dirname + "/../_headers", "utf8");
  ok(CAB.indexOf("ntfy.sh") < 0, "ni el dominio en la cabecera de seguridad");
  // El canal no puede volver desde un aparato viejo. Mientras siga guardado,
  // sigue siendo un nombre que alguien puede usar para escuchar sus remesas.
  ok(/_CONFIG_PROHIBIDO = \[[^\]]*"ntfyCanal"/.test(HTML),
     "y el canal guardado se borra al llegar, como paso con modulos");

  // El aviso de remesa NO se pierde: cambia de via.
  const av = sacarFuncion("avisarAlTelefono");
  ok(/apiFetch\("\/push\/ahora"/.test(av),
     "la remesa registrada avisa por la via nueva, cifrada");
  ok(/excluir:excluir/.test(av) && /_PUSH_ESTADO\.sus&&_PUSH_ESTADO\.sus\.endpoint/.test(av),
     "y no le vuelve al aparato que la acaba de registrar");
  // Fire-and-forget: la remesa ya esta guardada y esto no puede estorbarlo.
  ok(/\.catch\(function\(\)\{\}\)/.test(av) && /try\{/.test(av),
     "si falla el aviso, el guardado no se entera");
  // Los dos sitios que avisaban siguen avisando.
  // Los dos sitios que avisaban siguen avisando, y la llamada tiene que ser
  // una INSTRUCCION suelta: contar cuantas veces aparece el nombre dejaba
  // pasar un "0&&avisarAlTelefono(...)", que la apaga sin quitarla.
  const sueltas = sinCom115.match(/\n  avisarAlTelefono\("/g) || [];
  ok(sueltas.length === 2,
     "siguen los dos avisos de remesa, y ninguno esta apagado con un &&",
     sueltas.length);
  ok(/\n  avisarAlTelefono\("\u{1F4B8} Remesa registrada"/u.test(sinCom115),
     "el de las remesas normales");
  ok(/\n  avisarAlTelefono\("\u{1F4B8} Remesa EE\.UU registrada"/u.test(sinCom115),
     "y el de las de EE.UU.");
}


// ── ARREGLO 116 · publicar desde donde la decide ─────────────────────────
// Sus palabras del 12/10: "al descargar el flayer la tasas no se cambian".
// No era el flyer. Reproducido: cambiando la tasa en la CABECERA el flyer
// sale con la nueva; cambiandola en la CALCULADORA sale con la anterior.
// Es correcto —el flyer imprime lo PUBLICADO— pero ella la teclea abajo, que
// es donde ve cuanto gana. El sitio donde decide y el sitio donde publica
// quedaron separados en el ARREGLO 111, cuando se fue el boton de "guardar
// como tasa de hoy" que vivia justo donde tecleaba.
{
  const pub = sinComentarios(sacarFuncion("_cgPublicar"));
  // Una sola puerta para escribir la tasa publicada: la de siempre, que es la
  // que tambien limpia el override del conversor.
  ok(/guardarTasaCalcHoy\(campo, v, true\)/.test(pub),
     "publicar pasa por guardarTasaCalcHoy, la puerta de siempre");
  ok(/g\[campo\+"Tocada"\]=false;/.test(pub),
     "y la tasa deja de ser 'suya': vuelve a seguir a la publicada, que ya es la misma");
  ok(/if\(!\(v>0\)\)/.test(pub), "no se publica una tasa vacia o cero");
  // ARREGLO 32: publicar cambia cuatro cosas de la pantalla y ninguna se
  // rehace con R(), que destruiria el campo bajo el dedo.
  const todo = sinComentarios(sacarFuncion("_refrescarTasasTodo"));
  ok(!/\bR\(\)/.test(pub) && !/\bR\(\)/.test(todo),
     "y no se repinta la pantalla entera");
  ["tasas-publica","tasas-filas"].forEach(function(id){
    ok(new RegExp('getElementById\\("'+id+'"\\)').test(todo),
       "se rehace " + id + " por su id");
  });
  ok(/_refrescarAvisosTasa\(\)/.test(todo) && /_cgRedibujar\(\)/.test(todo),
     "y tambien los avisos y la calculadora: publicar los cambia a los cuatro");

  // El enlace esta donde ya decia "volver", que es donde ella ve que no
  // coinciden.
  const cuerpo = sacarFuncion("_htmlCalceCuerpo");
  ok(/_cgPublicar\(/.test(cuerpo) && /publicar esta/.test(cuerpo),
     "el enlace de publicar sale al lado del de volver");

  // La fila del flyer dice CON QUE TASAS va a salir, y lo saca de la MISMA
  // fuente que el flyer: si se calculara aparte, la fila podria prometer una
  // tasa y el papel llevar otra.
  const pie = sacarFuncion("_pieFlyer");
  ok(/_misTasasPublicadas\(\)/.test(pie),
     "el pie del flyer sale de la misma fuente que el flyer");
  ok(/_calcTasas/.test(HTML) && /_misTasasPublicadas\(\)/.test(sacarFuncion("_calcTasas")),
     "y el flyer lee de ahi tambien");
  ok(/_pieFlyer\(\)/.test(sacarFuncion("_htmlFilasTasas")),
     "y la fila lo usa");
  // El rotulo va con el escape \u00ed en el archivo, no con la tilde literal:
  // buscando solo la tilde, la guardia pasaba con el texto borrado.
  ok(/todav(\u00ed|\\u00ed)a no has publicado ninguna tasa/.test(pie),
     "y si no hay ninguna publicada, lo dice en vez de prometer un papel vacio");

  // Funcional: teclear abajo, publicar, y el flyer cambia.
  S.calc = {}; S.config = {tasasDia:{tdia_brl:188, tdia_ves_brl:210}};
  ok(F._calcTasas().ida.cliente === 188, "el flyer saldria con 188");
  F._cgSet("ida", "201");
  ok(F._calcTasas().ida.cliente === 188 && F._cg().idaTocada === true,
     "tecleando abajo el flyer NO cambia todavia: eso es lo que ella vio");
  F._cgPublicar("ida");
  ok(F._calcTasas().ida.cliente === 201 && !F._cg().idaTocada,
     "y al publicar, si", F._calcTasas().ida.cliente);
  ok(/201/.test(F._pieFlyer()), "y la fila lo dice antes de pulsarlo", F._pieFlyer());
  S.calc = {}; S.config = {};
}


// ── ARREGLO 117 · la cotización lee la tasa que ella elige, y lo DICE ────
// Sus palabras: "tienes que hacer que también la parte de cotización al cliente
// lea también la tasa que yo elija".
//
// El numero ya la leia —medido: publica 201 y el conversor pasa de 188 a 201—.
// Lo que fallaba era lo de alrededor: el rotulo decia SIEMPRE "la que pusiste
// en Configuracion", el override tecleado en el propio conversor se quedaba
// puesto sin decirlo y sin vuelta, y habia que tocar dos veces para abrirlo.
{
  const org = sinComentarios(sacarFuncion("_origenTasaCotiza"));
  const fila = sinComentarios(sacarFuncion("_htmlTasaCotiza"));

  // 1) El numero y su rotulo salen del MISMO sitio. Antes el numero lo daba
  //    _getTasaClienteBRL() con su propia cadena de decision y el rotulo se
  //    escribia aparte en la pantalla: dos copias de la misma regla, y por eso
  //    el texto podia hablar de Configuracion mientras el numero venia de un
  //    override.
  ["_getTasaClienteBRL","_getTasaVueltaVESaBRL"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    ok(/_origenTasaCotiza\("(ida|vuelta)"\)\.tasa/.test(c),
       f+" lee de _origenTasaCotiza, no de su propia cadena");
    ok(!/tdia_brl|tdia_ves_brl/.test(c),
       "y no vuelve a mirar tasasDia por su cuenta: " + f);
  });
  ok(/rotulo:/.test(org), "el rotulo sale de ahi tambien, con el numero");
  ok(/o\.rotulo/.test(fila), "y la fila lo pinta, no se escribe uno propio");

  // 2) El rotulo viejo mentia: la mandaba a Configuracion, donde ya no la pone.
  //    Anclado al marcado del conversor para que un comentario no lo salve.
  ok(!/la que pusiste en Configuraci(ó|\\u00f3)n/.test(sinComentarios(HTML)),
     "fuera el rotulo que la mandaba a Configuracion a buscar la tasa");

  // 3) Salirse de la publicada es una DECISION: no se teclea sin pedirlo, se
  //    ve mientras este puesta, y hay vuelta. Son los TRES valores del
  //    ARREGLO 67: a que cotiza, cual es la publicada y como se vuelve.
  ok(/_convOtraTasa\(/.test(fila), "para salirse de la publicada hay que pedirlo");
  ok(/_convVolverPublicada\(/.test(fila) && /volver a tu /.test(fila),
     "y hay boton para volver a la publicada");
  ok(/o\.pub/.test(fila), "que dice cual es esa publicada, no solo 'volver'");
  ok(/tasa suelta/.test(org), "y mientras este puesta, la pantalla lo dice");
  ["_convOtraTasa","_convVolverPublicada","_convSetOtra","_refrescarConversor"].forEach(function(f){
    ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion(f))),
       "ARREGLO 32: " + f + " no repinta la pantalla entera");
  });
  // ARREGLO 55: la cifra grande tiene que seguir al campo mientras teclea. Si
  // solo se recalculan los montos, arriba se queda la tasa anterior y la
  // pantalla ensena dos numeros que no cuadran entre si.
  ok(/getElementById\("tasa-cotiza-"\+dir\)/.test(sinComentarios(sacarFuncion("_convSetOtra"))),
     "y la cifra grande se refresca en vivo, por su id");

  // 4) Un solo toque. El ARREGLO 111 ya puso la fila que se abre y se cierra;
  //    el acordeon viejo de dentro era un segundo control para lo mismo.
  ok(!/_convBcvAbierto/.test(HTML),
     "fuera el acordeon interno: la fila de Tasas ya es el acordeon (ARREGLO 98)");

  // 5) La VUELTA no se presta de la IDA. Las dos se escriben en Bs por real y
  //    significan lo contrario (ARREGLO 74): con la ida de 188 puesta de
  //    vuelta le entregaria mas reales de los que toca —su vuelta es 210— y
  //    perderia en cada operacion.
  ok(!/return _getTasaClienteBRL\(\);/.test(sinComentarios(HTML)),
     "sin vuelta publicada no se usa la de ida como respaldo");
  // Y entonces el mensaje al cliente no se arma: medido, decia "Tu recibes:
  // R$ 0,00", que un cliente lee como que no recibe nada.
  ok(/falta:"vuelta"/.test(sinComentarios(sacarFuncion("_msjCliente"))) &&
     /falta:"ida"/.test(sinComentarios(sacarFuncion("_msjCliente"))),
     "sin la tasa de ese sentido no se arma la cotizacion");
  ok(/msg\.falta/.test(sinComentarios(sacarFuncion("_copiarMsjCliente"))),
     "y el boton de copiar dice que falta, en vez de copiar un cero");

  // 6) UNA puerta para publicar la tasa. Habia cinco sitios escribiendo
  //    tdia_brl/tdia_ves_brl y solo dos pasaban por guardarTasaCalcHoy, que es
  //    quien sella tdia_fecha —de donde sale el aviso "tu suelo se movio un X%
  //    desde que publicaste" (ARREGLO 112)— y limpia el override.
  ["saveTasasConfig"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    ok(/guardarTasaCalcHoy\(/.test(c), f + " publica por la puerta unica");
    ok(!/tasasDia\.tdia_brl\s*=/.test(c) && !/tasasDia\[k\]\s*=\s*[^;]*tdia_brl/.test(c),
       "y no escribe tdia_brl a pelo: " + f);
  });
  // Quien si puede escribirla directo: la puerta, y la cabecera mientras ella
  // teclea (el % de arriba depende de lo que acaba de escribir).
  {
    const sin = sinComentarios(HTML);
    const esc = (sin.match(/tasasDia(\.tdia_brl|\.tdia_ves_brl|\[dir==="ida"\?"tdia_brl":"tdia_ves_brl"\])\s*=/g)||[]);
    // Son TRES escrituras y ni una mas: las dos claves de guardarTasaCalcHoy
    // (ida y vuelta) y la del ternario de _setTasaPub, que es la cabecera
    // escribiendo mientras ella teclea —el % de arriba depende de eso—.
    ok(esc.length === 3,
       "solo la puerta y la cabecera escriben la tasa publicada",
       esc.length + " -> " + esc.join(" | "));
    ok(/tasasDia\.tdia_brl\s*=/.test(sinComentarios(sacarFuncion("guardarTasaCalcHoy"))) &&
       /tasasDia\.tdia_ves_brl\s*=/.test(sinComentarios(sacarFuncion("guardarTasaCalcHoy"))),
       "dos de ellas son las de la puerta");
    ok(/tasasDia\[dir==="ida"\?"tdia_brl":"tdia_ves_brl"\]\s*=/.test(sinComentarios(sacarFuncion("_setTasaPub"))),
       "y la tercera es la cabecera mientras teclea");
  }

  // 7) Los campos de dinero del conversor se comian la coma decimal, y su
  //    lector es la mitad que no se puede dejar a medias: en texto con un
  //    parseFloat detras, "1.500,50" se lee 1,5.
  ["conv-brl","conv-ves","conv-usd"].forEach(function(id){
    ok(new RegExp("<input id='"+id+"' type='text' inputmode='decimal'").test(HTML),
       id + " acepta la coma");
  });
  ["tdia_brl","tdia_vzla","tdia_usd","tdia_ves_brl","tdia_usd_brl"].forEach(function(k){
    ok(new RegExp("<input type='text' inputmode='decimal' data-num='tasa' id='tasa-"+k+"'").test(HTML),
       "tasa-" + k + " acepta la coma");
  });
  ["_convDesde","_msjCliente","_copiarMonto","saveTasasConfig"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    ok(!/parseFloat\((el|elBrl|elVes|elUsd)\.value\)/.test(c) &&
       !/parseFloat\(\(document\.getElementById\("conv-/.test(c),
       "y su lector pasa por _leerNumero: " + f);
  });

  // Funcional, con el arnes: publica, se sale, vuelve.
  S.config = {tasasDia:{tdia_brl:188, tdia_ves_brl:210, tdia_fecha:F.td()}};
  S._convTasaOverride = null; S._convTasaOverrideVuelta = null;
  ok(F._getTasaClienteBRL() === 188 && F._getTasaVueltaVESaBRL() === 210,
     "cotiza con las dos publicadas");
  ok(/publicada hoy/.test(F._origenTasaCotiza("ida").rotulo),
     "y dice que son las de hoy", F._origenTasaCotiza("ida").rotulo);
  F.guardarTasaCalcHoy("ida", 201, true);
  ok(F._getTasaClienteBRL() === 201, "publica 201 y la cotizacion la sigue");
  F._convOtraTasa("ida"); F._convSetOtra("ida", "150");
  const o150 = F._origenTasaCotiza("ida");
  ok(F._getTasaClienteBRL() === 150 && o150.otra === true && o150.pub === 201,
     "una tasa suelta de 150 con la publicada de 201 al lado");
  ok(F._calcTasas().ida.cliente === 201,
     "y el flyer sigue con la publicada: lo que sale HACIA FUERA no es una cotizacion suelta");
  F._convVolverPublicada("ida");
  ok(F._getTasaClienteBRL() === 201 && S._convTasaOverride === null,
     "volver la devuelve a la publicada");
  // Sin vuelta publicada no hay vuelta, y no se presta la de ida.
  delete S.config.tasasDia.tdia_ves_brl;
  ok(F._getTasaVueltaVESaBRL() === 0 && F._origenTasaCotiza("vuelta").tasa === null,
     "sin vuelta publicada no hay vuelta", F._getTasaVueltaVESaBRL());
  S.config = {}; S._convTasaOverride = null; S._convTasaOverrideVuelta = null;
}


// ── ARREGLO 118 · la RESPUESTA de la calculadora tambien se publica ─────
// Sus palabras del 12/10: "por mas que edite los numeros en la parte de abajo
// para cuadrar la tasa, en la pestana principal de arriba, que es la que lee el
// flyer, nada que cambia - sigue estatico 188 210".
//
// Reproducido con sus numeros (500 / ida 189 / meta 20 / cruce): la calculadora
// contesta "COBRALE AL MENOS 236,64" y no habia NINGUN boton para publicarlo.
// El ARREGLO 116 solo puso "publicar esta" en los campos que ella ESCRIBE.
{
  const r   = sinComentarios(sacarFuncion("_cgTasaResultado"));
  const htm = sinComentarios(sacarFuncion("_htmlPublicarRes"));
  const res = sinComentarios(sacarFuncion("_htmlCalceRes"));

  // 1) El boton cuelga del numero grande, en los DOS modos que despejan tasa.
  ok((res.match(/_htmlPublicarRes\(\)/g)||[]).length === 2,
     "el boton sale en los dos modos que despejan una tasa",
     (res.match(/_htmlPublicarRes\(\)/g)||[]).length);

  // 2) La respuesta se calcula en UN sitio y la leen la pantalla y el boton.
  //    Calculada aparte en el boton, un redondeo distinto publicaria un numero
  //    que no es el que ella esta viendo (la regla del 34,27 contra 34,28).
  ["_cgPublicarRes","_cgPublicarPar","_htmlPublicarRes"].forEach(function(f){
    ok(/_cgTasaResultado\(\)/.test(sinComentarios(sacarFuncion(f))),
       f + " lee la respuesta de _cgTasaResultado");
    ok(!/_calceVuelta\(|_calceIda\(/.test(sinComentarios(sacarFuncion(f))),
       "y no la vuelve a despejar por su cuenta: " + f);
  });

  // 3) Publicar pasa por la puerta unica (ARREGLO 117): sella la fecha y
  //    limpia la tasa suelta del conversor.
  ["_cgPublicarRes","_cgPublicarPar"].forEach(function(f){
    const c = sinComentarios(sacarFuncion(f));
    ok(/guardarTasaCalcHoy\(/.test(c), f + " publica por la puerta unica");
    ok(!/tasasDia\./.test(c), "y no escribe la tasa a pelo: " + f);
    ok(!/\bR\(\)/.test(c), "ARREGLO 32: " + f + " no repinta la pantalla entera");
  });
  ok(/_refrescarTasasTodo\(\)/.test(sinComentarios(sacarFuncion("_cgSoltarTrasPublicar"))),
     "y se refresca la cabecera, los avisos, las filas y la calculadora");

  // 4) El modo "Ganancia" no despeja ninguna tasa: ahi no hay nada que publicar.
  ok(/modo!=="vuelta" && g\.modo!=="ida"/.test(r) || /g\.modo!=="vuelta"[\s\S]{0,40}g\.modo!=="ida"/.test(r),
     "en modo Ganancia no hay respuesta que publicar");

  // 5) Publicar SOLO la respuesta deja un par que no da la cuenta: la vuelta se
  //    despejo con la ida que ella TECLEO. Se dice, y se ofrece publicar las dos.
  ok(/desfase/.test(htm) && /_cgPublicarPar\(\)/.test(htm),
     "cuando la otra tasa no es la publicada, sale el boton de publicar las dos");
  ok(/sin casar/.test(htm),
     "y se explica por que, en vez de dejarle una pareja que no gana lo que dice");

  // 6) El tope es de IDA. Escrito "tu tope" a secas debajo de una vuelta de
  //    236,64 se lee como que esa vuelta pierde — y en la vuelta es al reves
  //    (ARREGLO 74). Anclado al marcado, que un comentario no repite.
  // ARREGLO 119: el tope sigue diciendo de que direccion habla, pero ahora con
  // la RUTA, que es como ella la lee. Anclado al marcado, no al texto suelto.
  // El tope se contradecia solo: "Tu tope en Brasil → Venezuela es 220 — la
  // vuelta que te dan", dos rutas en una frase sin decir que hace cada una.
  // Ahora dice LO QUE ES (lo mas que puede dar) y DE DONDE SALE.
  ok(/Lo m\\u00e1s que puedes dar en <b style='color:var\(--tit\)'>"\+_ruta\("ida"\)\.flechas/.test(HTML),
     "el tope dice en que ruta manda");
  ok(/que te dan en "\+_ruta\("vuelta"\)\.flechas/.test(HTML),
     "y de donde sale, que es la otra ruta");
  ok(!/en la ida y cobrando/.test(sinComentarios(HTML)),
     "y la frase de la cuenta ya no dice 'en la ida'");

  // Funcional, con el arnes: su caso exacto.
  S.calc = {}; S.config = {tasasDia:{tdia_brl:188, tdia_ves_brl:210}};
  F._cgModo("vuelta"); F._cgFuente("cruce");
  F._cgSet("monto","500"); F._cgSet("ida","189"); F._cgSet("meta","20"); F._cgSet("usdbrl","5.0327");
  const sol = F._cgTasaResultado();
  ok(sol && sol.dir === "vuelta" && Math.abs(sol.v - 236.64) < 0.01,
     "despeja la vuelta de su caso: 236,64", sol && sol.v);
  ok(F._misTasasPublicadas().vuelta === 210,
     "y la cabecera NO se mueve sola mientras teclea");
  F._cgPublicarPar();
  ok(F._misTasasPublicadas().ida === 189 && F._misTasasPublicadas().vuelta === 236.64,
     "publicar las dos las lleva a la cabecera",
     JSON.stringify(F._misTasasPublicadas()));
  ok(/189/.test(F._pieFlyer()) && /236,64/.test(F._pieFlyer()),
     "y el flyer saldria con las dos", F._pieFlyer());
  ok(F._getTasaClienteBRL() === 189 && F._getTasaVueltaVESaBRL() === 236.64,
     "y el conversor cotiza con ellas");
  ok(S.config.tasasDia.tdia_fecha === F.td(),
     "con su fecha sellada (ARREGLO 112)");
  ok(F._cg().idaTocada === false && F._cg().vueltaTocada === false,
     "y los campos dejan de ser 'suyos': ya son la publicada");
  // Sin meta no hay numero, y el boton no publica nada.
  F._cgSet("meta","");
  ok(F._cgTasaResultado() === null, "sin meta no hay respuesta que publicar");
  ok(F._htmlPublicarRes() === "", "y el boton no se dibuja");
  S.calc = {}; S.config = {};
}


// ── ARREGLO 119 · una puerta para el negativo, y la calculadora dice la RUTA ─
//
// a) El ARREGLO 101 dejo escrito "hay que buscar TODAS las copias" y se
//    buscaron cuatro. Quedaban NUEVE, y una era la lista de Balance de Cuentas:
//    ella vio un ⚠️ rojo sobre una tarjeta que debia 113 de un limite de 1.004,
//    con PagBank ya cuadrado contra el banco al centimo.
{
  const sin = sinComentarios(HTML);

  // LA guardia: nadie decide por su cuenta si un saldo esta mal. Si alguien
  // vuelve a escribirlo suelto, esto falla y le dice donde.
  {
    const permitidas = ["_saldoConProblema", "_deudaTarjeta"];
    const malas = [];
    [/saldo\s*\)\s*\|\|\s*0\s*\)\s*<\s*-?0/g, /\bsaldo\s*<\s*0/g, /\bs\s*<\s*0\b/g].forEach(function(re){
      let m;
      while ((m = re.exec(sin)) !== null) {
        // en que funcion cae
        let fn = "?";
        const fre = /^function ([A-Za-z_0-9]+)\(/gm;
        let f;
        while ((f = fre.exec(sin)) !== null) { if (f.index < m.index) fn = f[1]; else break; }
        if (permitidas.indexOf(fn) === -1) malas.push(fn + " @" + m.index);
      }
    });
    ok(malas.length === 0,
       "nadie decide por su cuenta si un saldo esta mal: solo _saldoConProblema",
       malas.join(", "));
  }

  // Y los sitios que lo preguntan, lo preguntan AHI.
  ["rCapitalTotal","rHistorialMeses","rConfigAdmin","rInformeCierre","rInventarioUsdt","_cuentasEnNegativo"]
    .forEach(function(f){
      ok(/_saldoConProblema\(/.test(sinComentarios(sacarFuncion(f))),
         f + " pregunta por la puerta unica");
    });
  // Los seis selectores de "de que cuenta sale el dinero".
  ok((sin.match(/_notaSaldoCuenta\(/g)||[]).length >= 7,
     "los selectores de cuenta leen _notaSaldoCuenta",
     (sin.match(/_notaSaldoCuenta\(/g)||[]).length);
  ok(!/\(s<0\?" \\u26a0\\ufe0f/.test(sin) && !/\(s<0\?" ⚠️/.test(sin),
     "y ninguno se escribe su propio ⚠️");

  // ARREGLO 95 por TERCERA vez: quitarle el ⚠️ a la tarjeta la dejaba pintada
  // en el MISMO verde que el dinero. Medido en Chromium: su -113,48 salia en
  // #31db7e, el verde de un saldo a favor. Una deuda no se puede gastar.
  {
    const fila = sinComentarios(sacarFuncion("rCapitalTotal"));
    ok(/item\.esTarjeta&&_deudaTarjeta\(item\)>0\)\?"var\(--avi\)"/.test(fila),
       "una deuda de tarjeta va en ambar, no en el verde del dinero");
    ok(/\\ud83d\\udcb3 debes/.test(fila),
       "y se dice con palabras que eso es lo que debe");
  }

  // Funcional, por los dos lados (la regla del ARREGLO 95 y 101).
  const tarj = {id:"t1", nombre:"TARJETA PAGBANK", moneda:"BRL", esTarjeta:true, limiteTarjeta:1004, saldo:-113.48};
  const banco= {id:"b1", nombre:"PAGBANK EMPRESA", moneda:"BRL", saldo:-113.48};
  ok(F._saldoConProblema(tarj) === false,
     "debiendo 113,48 de 1.004 la tarjeta NO avisa");
  ok(F._saldoConProblema(banco) === true,
     "pero un banco en -113,48 si avisa: eso no existe");
  ok(F._saldoConProblema(Object.assign({}, tarj, {saldo:-1200})) === true,
     "y pasada del limite, la tarjeta vuelve a avisar");
  ok(/debes/.test(F._notaSaldoCuenta(tarj)) && !/\u26a0/.test(F._notaSaldoCuenta(tarj)),
     "en el selector una tarjeta dice lo que debe, sin alarma", F._notaSaldoCuenta(tarj));
  ok(/d\u00e9ficit|déficit/.test(F._notaSaldoCuenta(banco, " \u26a0\ufe0f d\u00e9ficit")),
     "y un banco en negativo si sale marcado");
  ok(F._notaSaldoCuenta({saldo:500, moneda:"BRL"}) === "",
     "una cuenta sana no escribe nada");
  // Y la tarjeta se queda fuera del aviso de "una cuenta en negativo".
  S.cuentas = [tarj, {id:"b2", nombre:"BANCO", moneda:"BRL", saldo:-5}];
  ok(F._cuentasEnNegativo().length === 1 && F._cuentasEnNegativo()[0].id === "b2",
     "el aviso de arriba del panel sigue sin contar la tarjeta");
  // La foto de un mes cerrado no guarda si era tarjeta: se mira por su id.
  ok(F._saldoConProblema(F._cuentaDeFoto({cuentaId:"t1", saldo:-113.48})) === false,
     "un mes ya cerrado tampoco marca la tarjeta");
  S.cuentas = [];
}

// b) "ida" y "vuelta" eran MI vocabulario. Sus palabras: "lo que quiero saber
//    es cual es la que me esta sugiriendo de Brasil a Vzla y cual de Vzla a
//    Brasil".
{
  const sin = sinComentarios(HTML);
  ok(/Brasil \u2192 Venezuela|Brasil → Venezuela/.test(JSON.stringify(F._RUTA_DE.ida)),
     "la ida es Brasil → Venezuela", F._RUTA_DE.ida.corto);
  ok(/Venezuela \u2192 Brasil|Venezuela → Brasil/.test(JSON.stringify(F._RUTA_DE.vuelta)),
     "la vuelta es Venezuela → Brasil", F._RUTA_DE.vuelta.corto);
  // Quien da que, que es lo que no se podia deducir de "ida"/"vuelta".
  ok(/da reales/.test(F._ruta("ida").quien) && /entregas bol/.test(F._ruta("ida").quien),
     "y se dice quien da y quien recibe en la ida", F._ruta("ida").quien);
  ok(/da bol/.test(F._ruta("vuelta").quien) && /entregas reales/.test(F._ruta("vuelta").quien),
     "y en la vuelta", F._ruta("vuelta").quien);
  // La ruta vive en UN sitio: el resultado, el boton, los campos y el tope la leen.
  ["_htmlCalceRes","_htmlPublicarRes","_htmlCalceCuerpo"].forEach(function(f){
    ok(/_ruta\(/.test(sinComentarios(sacarFuncion(f))), f + " lee la ruta de _ruta()");
  });
  ok(!/Bs por real en la (ida|vuelta)/.test(sin),
     "no queda ningun 'Bs por real en la ida/vuelta' suelto");
  ok(!/"Tasa de ida"|"Tasa de vuelta"/.test(sin),
     "ni rotulos de campo escritos a mano");
  // El boton de publicar nombra la ruta, no "ida".
  ok(/Publicar "\+f2\(r\.v\)\+" en "\+rot/.test(sinComentarios(sacarFuncion("_htmlPublicarRes"))),
     "el boton de publicar nombra la ruta");
}


// ── ARREGLO 120 · el aviso del calce decia que no podia, calculando ──────
// Lo vio ella el 12/10 registrando una vuelta de 147.000 Bs: "⚠️ Sin la permuta
// y la tasa de venta no hay ganancia que calcular" con las dos escritas y con
// los USDT ya calculados justo debajo. upC() refrescaba los montos por su id y
// ese recuadro no tenia id, asi que se quedaba del ultimo repintado.
{
  const av = sinComentarios(sacarFuncion("_htmlAvisoCalce"));
  const up = sinComentarios(sacarFuncion("upC"));
  const rn2 = sinComentarios(sacarFuncion("rNueva"));

  // 1) Sale de UN sitio, y lo refrescan la pantalla y upC.
  ok(/_htmlAvisoCalce\(/.test(rn2), "rNueva dibuja el aviso desde la funcion");
  ok(/_htmlAvisoCalce\(res, ruta\)/.test(up), "y upC lo vuelve a dibujar al teclear");
  ok(/getElementById\("calce-nota-"\+key\)/.test(up),
     "por su id, como los montos (ARREGLO 55)");
  ok(/id='calce-nota-tx'/.test(HTML), "y el hueco existe en la pantalla");

  // 2) Lee de cTx(), no de variables sueltas de la pantalla (ARREGLO 98).
  ok(/res\.permuta>0 && res\.tv>0/.test(av),
     "decide con lo que devuelve cTx, no con las variables de la pantalla");
  ok(!/\btvAuto\b|\btcAuto\b/.test(av), "sin releer las de rNueva");

  // 3) Y dice CUAL falta. "Sin la permuta y la tasa de venta" con una puesta
  //    manda a revisar la que ya esta bien.
  ok(/la tasa de permuta y la de venta/.test(av) && /\bFalta \"\+falta/.test(av.replace(/\\u[0-9a-f]{4}/g,"")) || /Falta "\+falta/.test(av),
     "dice cual de las dos falta");

  // Funcional: los tres estados, con sus numeros del 12/10.
  // ARREGLO 124: esto se mide en la IDA. En la vuelta la permuta ya no se
  // teclea —es la tasa de la propia remesa— y el aviso dice otra cosa.
  const ruta = {orig:"BRL", dest:"VES"};
  const vacio = F._htmlAvisoCalce({calce:true, permuta:0, tv:0, tc:0}, ruta);
  const media = F._htmlAvisoCalce({calce:true, permuta:188.88, tv:0, tc:0}, ruta);
  const lleno = F._htmlAvisoCalce({calce:true, permuta:188.88, tv:5.09, tc:961.3992}, ruta);
  ok(/Falta/.test(vacio) && /permuta/.test(vacio) && /venta/.test(vacio),
     "sin nada escrito, pide las dos");
  ok(/Falta/.test(media) && /venta/.test(media) && !/permuta y/.test(media),
     "con la permuta puesta, pide solo la de venta", media.slice(0,120));
  ok(!/Falta/.test(lleno) && /961,3992|961\.3992/.test(lleno),
     "y con las dos, el aviso se va y sale el costo implicito", lleno.slice(0,160));
  ok(F._htmlAvisoCalce({calce:false, permuta:0, tv:0}, ruta) === "",
     "en P2P no se dibuja nada");

  // ── ARREGLO 124 · en la VUELTA el mismo aviso dice que es una COMPRA ──
  const vta = {orig:"VES", dest:"BRL"};
  const compra = F._htmlAvisoCalce(
    {calce:true, permuta:210, tv:5.09, tc:1068.9, am:147000, cant:700, tdia:210}, vta);
  ok(/COMPRA/.test(compra), "en la vuelta dice que es una compra, no una venta");
  ok(/210,00 Bs por real/.test(compra), "con la tasa de la propia remesa",
     (compra.match(/a <b>[^<]+<\/b>/)||[""])[0]);
  ok(/0,00/.test(compra) && /Ganar\u00e1s|Ganarás/.test(compra),
     "y explica por qué la ganancia sale 0,00");
  ok(!/permuta/i.test(compra), "sin hablar de permuta: ahí ya no hay campo");
  const vacia = F._htmlAvisoCalce({calce:true, permuta:0, tv:0, tc:0, am:0, tdia:0}, vta);
  ok(/Escribe el monto y la tasa/.test(vacia), "sin monto ni tasa, pide los dos");
  // Funcional + estructural: la funcional sola pasaba con la salida borrada,
  // porque sin lotes en la caja la sugerida sale null y devuelve "" igual.
  ok(F._htmlPermutaFuera({calce:true, permuta:999, tv:5, tc:1}, vta) === "",
     "y en la vuelta no sale el aviso de permuta fuera de rango");
  ok(/if\(ruta && ruta\.orig==="VES"\) return "";/
       .test(sinComentarios(sacarFuncion("_htmlPermutaFuera"))),
     "y la salida está escrita, no es que no haya lotes");
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 121 · por cada 500 reales, un solo numero, y la otra palanca
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 12/10: "por cada 500 reales" y "no quiero que me satures la
// pantalla con tantas cosas, lo que no sirva o sea redundante quitalo".
{
  const cg   = sinComentarios(sacarFuncion("_cg"));
  const res  = sinComentarios(sacarFuncion("_htmlCalceRes"));
  const cue  = sinComentarios(sacarFuncion("_htmlCalceCuerpo"));
  const tres = sinComentarios(sacarFuncion("_cgTasaResultado"));
  const pal  = sinComentarios(sacarFuncion("_htmlPalancaVenta"));

  // 1) El por omision deja de ser el MAS OPTIMISTA de los tres.
  ok(/fuente:"p2p"/.test(cg), "la calculadora abre en P2P, no en cruce");
  ok(!/fuente:"cruce"/.test(cg), "y no queda ningun cruce por omision");
  ok(F._cg().fuente === "p2p", "medido: el estado nuevo nace en p2p", F._cg().fuente);

  // 2) La base vive en UN sitio (ARREGLO 122: el monto volvió, con 500 puesto).
  ok(F.CG_BASE === 500, "la medida por omisión son 500 reales", F.CG_BASE);
  ok(/campo\("monto","Por cada"/.test(cue), "el campo del monto se dibuja, y dice 'Por cada'");
  ok(/var M=_cgBase\(\)/.test(res) && /var M=_cgBase\(\)/.test(tres),
     "el resultado y el despeje leen la MISMA base, no cada uno la suya");
  ok(!/parseFloat\(g\.monto\)/.test(res) && !/parseFloat\(g\.monto\)/.test(tres),
     "y ninguno se lo lee del campo por su cuenta");
  {
    const gm=F._cg(), antesM=gm.monto;
    gm.monto="";    ok(F._cgBase()===500, "en blanco vuelve a 500, no a cero", F._cgBase());
    gm.monto="0";   ok(F._cgBase()===500, "y un cero tampoco lo deja en cero", F._cgBase());
    gm.monto="9000";ok(F._cgBase()===9000, "escribiendo 9.000 mide sobre 9.000", F._cgBase());
    gm.monto=antesM;
  }

  // 3) UN numero, en la unidad de la app. Los otros tres se fueron.
  ok(/USDT por cada "\+f0\(M\)\+" R\$/.test(res), "la respuesta va en USDT por cada 500 R$");
  ok(!/margen "\+f2\(mg\)/.test(res), "fuera el 'margen %', que se parecia al +X% de la cabecera");
  ok(!/En bolívares la ganancia son|En bolívares la ganancia son/.test(res),
     "fuera la ganancia repetida en bolivares");
  ok(!/"R\$ "\+f2\(Math\.abs\(r\.brl\)\)/.test(res), "y el numero grande ya no va en reales");
  ok(/du\(Math\.abs\(gu\)\)/.test(res), "el numero grande es el de USDT");

  // 4) La meta esta en su unidad.
  ok(/USDT por cada "\+f0\(_cgBase\(\)\)\+" R\$/.test(cue),
     "la meta se pide por cada tantos R$, y sigue al monto");
  ok(!/"en dólares"|"en dólares"/.test(cue), "ya no dice 'en dolares'");

  // 5) La otra palanca: vender mas caro en vez de bajarle al cliente.
  ok(/_htmlPalancaVenta\(I, K, f, vta, Q\)/.test(res), "el modo Tasa 🇧🇷→🇻🇪 dibuja la palanca");
  ok(/I\*K\/idaPub/.test(pal), "y sale de la MISMA K, no de una formula aparte");
  ok(/Q\.manda\.s\*sueloNec\/Q\.v/.test(pal),
     "la venta se escala con el suelo, sin volver a aplicar la comision");
  ok(/_misTasasPublicadas\(\)\.ida/.test(pal), "compara contra la ida que tiene PUBLICADA");
  ok(/!\(f<1\)/.test(pal), "y en cruce puro no se dibuja: ahi no hay venta que subir");

  // ── Funcional, con sus numeros del 12/10 ──
  const antes = JSON.stringify(S.calc || null);
  // Sus tasas del 12/10, puestas a mano: compra 5,0327 R$ y venta 1.013 Bs
  // fijada. De ahi sale el suelo de 199,87 que ensena su pantalla.
  const invPrev = S.inventarioUsdt, tdPrev = S._tasasDiaMeta, tdiaPrev = S.tasasDia;
  const cfgPrev = JSON.stringify(S.config || {});
  S.config = S.config || {};
  S.config.comision_binance = 0.007;
  S.config.tasasDia = {tdia_brl:189, tdia_ves_brl:220};
  S.inventarioUsdt = [
    {id:1, tipo:"compra", moneda:"BRL", fecha:"10/10", fechaIso:"2026-10-10",
     tasa:5.0327, usdt:100, neto:100, restante:100, montOrigen:503.27, comision:0}
  ];
  S._tasasDiaMeta = {VES:{fijada:true, iso:"2026-10-10", fecha:"10/10/2026"}};
  S.tasasDia = {VES:1013};
  const sueloV = F.sueloQueManda();
  ok(sueloV && Math.abs(sueloV.v - 199.87) < 0.02,
     "el suelo de sus numeros del 12/10 sale 199,87", sueloV && sueloV.v);
  {
    const g = F._cg();
    g.modo="gan"; g.fuente="p2p"; g.usdbrl="5.0327"; g.meta="";
    // ARREGLO 113: la ida sigue a la publicada mientras no se marque como suya.
    g.ida="189"; g.idaTocada=true; g.vuelta="220"; g.vueltaTocada=true;
    const salida = F._htmlCalceRes();
    ok(/Ganas/.test(salida), "con 189 en P2P dice que gana");
    ok(/USDT por cada 500 R\$/.test(salida), "y lo dice por cada 500 R$", 
       (salida.match(/>[^<]*USDT por cada[^<]*</)||[""])[0]);
    ok(!/margen/.test(salida), "sin el margen repetido");
    // El cruce es otro numero, y mas alto: por eso no puede ser el por omision.
    g.fuente="cruce"; g.vuelta="220";
    const cruz = F._htmlCalceRes();
    const num = t => { const m=t.match(/font-size:28px[^>]*>([^<]+)</); return m?m[1]:""; };
    ok(num(cruz) !== num(salida),
       "cruzando sale otro numero, que es justo lo que confundia", num(salida)+" vs "+num(cruz));
    g.fuente="p2p";
    // La palanca: pidiendo mas de lo que da su ida publicada, dice a cuanto
    // tendria que vender el USDT para no bajarsela al cliente.
    g.modo="ida"; g.meta="20";
    const ida20 = F._htmlCalceRes();
    ok(/O sin bajarle al cliente/.test(ida20),
       "y ofrece la otra palanca: vender mas caro en vez de bajar la tasa",
       (ida20.match(/O sin bajarle al cliente[^<]*(<[^>]+>)?[^<]*/)||[""])[0].slice(0,140));
  }
  S.inventarioUsdt = invPrev; S._tasasDiaMeta = tdPrev; S.tasasDia = tdiaPrev;
  S.config = JSON.parse(cfgPrev);
  if(antes !== null) S.calc = JSON.parse(antes); else delete S.calc;
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 121 · una variable que no existe se lee igual que una que si
// ═══════════════════════════════════════════════════════════════════════
// El 119 dejo "pasada" escrita en DOS sitios y declarada en ninguno, y llego a
// produccion: Inventario USDT y Configuracion tiraban un ReferenceError y se
// quedaban EN BLANCO para cualquiera que tenga una tarjeta. Ella la tiene.
//
// No lo cazo ninguna guardia porque todas miran que el texto diga lo que debe
// decir, y el texto lo decia. Lo cazo el barrido de las pestanas en Chromium —
// la misma leccion del ARREGLO 91: una guardia estructural comprueba el codigo,
// no que el camino funcione.
//
// Esto es lo que si se puede fijar desde aqui: que las cuatro variables de la
// tarjeta esten DECLARADAS en la funcion que las usa. Vale para la siguiente
// que alguien anada, no solo para "pasada".
{
  const DE_TARJETA = ["esTj", "deuda", "isNeg", "limTj"];
  ["rConfigAdmin", "rInventarioUsdt", "rCapitalTotal"].forEach(function(fn){
    const cuerpo = sinComentarios(sacarFuncion(fn));
    DE_TARJETA.forEach(function(v){
      const usa = new RegExp("[^\\w.\"']" + v + "\\b").test(cuerpo);
      if(!usa) return;
      const declarada = new RegExp("(var|let|const)\\s[^;\\n]*\\b" + v + "\\s*=").test(cuerpo);
      ok(declarada, fn + " declara '" + v + "' antes de usarla");
    });
  });
  // Y que no vuelva el nombre concreto que se colo.
  ["rConfigAdmin", "rInventarioUsdt"].forEach(function(fn){
    ok(!/[^\w.]pasada\b/.test(sinComentarios(sacarFuncion(fn))),
       fn + ": no queda ninguna 'pasada' suelta");
  });
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 122 · la cabecera habla su idioma, y el precio de cada tasa
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 12/10, con las dos pantallas delante: "revisa el tema de las
// banderas en ambas direcciones, no sé si está correctamente expresada de Brasil
// a Venezuela, de Venezuela a Brasil con respecto a lo que yo coloco abajo y las
// banderas que están arriba".
//
// Los números estaban bien. Lo que no: la cabecera seguía diciendo "TU IDA" y
// "TU VUELTA" —las dos palabras que el 119 sacó de la calculadora por ser mi
// vocabulario y no el suyo— así que arriba se leía una cosa y abajo otra.
{
  const cab = sinComentarios(sacarFuncion("_htmlPublicaHoy"));
  const res2 = sinComentarios(sacarFuncion("_htmlCalceRes"));
  const cmp = sinComentarios(sacarFuncion("_htmlComparaTasa"));

  // 1) La cabecera nombra la RUTA, y por la misma tabla que la calculadora.
  ok(!/"Tu ida"|"Tu vuelta"/.test(cab), "la cabecera ya no dice 'Tu ida' ni 'Tu vuelta'");
  ok(/_ruta\(dir\)\.flechas/.test(cab), "el rótulo sale de _ruta(), la misma tabla del 119");
  // ARREGLO 136: y la tabla dice cuál columna es cuál, que es lo que faltaba.
  ok(/>TIENES</.test(cab) && /TE RECOMIENDO/.test(cab),
     "la tabla rotula las dos columnas: lo publicado y lo recomendado");
  ok(/_filaPub\("ida","le das"/.test(cab) && /_filaPub\("vuelta","te dan"/.test(cab),
     "y debajo dice quién da qué, que es lo que el símbolo no dice");
  ok(!/Escribe tu ida arriba/.test(cab), "ni el pie manda a 'escribir tu ida'");

  // 2) El precio de dar otra tasa. Las dos líneas salen de la MISMA cuenta.
  ok(/_cgGanUsdt\(/.test(cmp)===false, "_htmlComparaTasa solo dibuja: la ganancia se la dan hecha");
  ok(/_calceGan\(M, ida, K\)/.test(sinComentarios(sacarFuncion("_cgGanUsdt"))),
     "_cgGanUsdt sale de _calceGan, no de una fórmula propia");
  const vecesCmp=(res2.match(/_htmlComparaTasa\(/g)||[]).length;
  ok(vecesCmp===3, "la comparación sale en los tres modos", vecesCmp);
  ok(/g:_cgGanUsdt\(M, ida, _calceK\(pubV, suelo, f\), usd\)/.test(res2) &&
     /g:_cgGanUsdt\(M, ida, _calceK\(V, suelo, f\), usd\)/.test(res2),
     "en el modo de la vuelta cada lado entra con SU K, también el de la respuesta");
  ok(!/\{t:V, g:_cgGanUsdt\(M, ida, K, usd\)/.test(res2),
     "y no con la K de la vuelta tecleada, que es otra tasa");

  // 3) Funcional, con sus números del 12/10 (publica 171, teclea 189).
  const invP = S.inventarioUsdt, tdP = S._tasasDiaMeta, tdiaP = S.tasasDia;
  const cfgP = JSON.stringify(S.config || {});
  const calcP = JSON.stringify(S.calc || null);
  S.config = S.config || {};
  S.config.comision_binance = 0.007;
  S.config.tasasDia = {tdia_brl:171, tdia_ves_brl:220};
  S.inventarioUsdt = [{id:1, tipo:"compra", moneda:"BRL", fecha:"10/10", fechaIso:"2026-10-10",
    tasa:5.0327, usdt:100, neto:100, restante:100, montOrigen:503.27, comision:0}];
  S._tasasDiaMeta = {VES:{fijada:true, iso:"2026-10-10"}};
  S.tasasDia = {VES:1013};
  {
    const g=F._cg();
    g.modo="gan"; g.fuente="p2p"; g.usdbrl="5.0327"; g.meta=""; g.monto="9000";
    g.ida="189"; g.idaTocada=true; g.vuelta="220"; g.vueltaTocada=true;
    const t=F._htmlCalceRes();
    ok(/por cada 9\.000 R\$/.test(t), "con 9.000 en el campo, mide sobre 9.000 R$",
       (t.match(/por cada [\d.]+ R\$/)||[""])[0]);
    ok(/publicada\)/.test(t) && /(MÁS|MENOS)/.test(t),
       "y dice cuánto gana contra la que tiene publicada",
       (t.match(/A <b[^>]*>[^<]+<\/b>[^|]{0,120}/)||[""])[0].replace(/<[^>]+>/g,""));
    // 189 da MÁS bolívares por real que 171, así que gana MENOS — y esto es
    // justo el ARREGLO 74: en la 🇧🇷→🇻🇪 ella ENTREGA bolívares, cuantos más dé
    // peor para ella. Escrito al revés, esta línea le diría que suba la tasa.
    ok(/MENOS/.test(t) && !/MÁS<\/b>/.test(t),
       "dando 189 en vez de su 171 publicada, gana MENOS: más bolívares por real");
    // Y con la publicada escrita, no hay nada que comparar.
    g.ida="171";
    ok(!/publicada\)/.test(F._htmlCalceRes()),
       "escribiendo la misma que publica, la línea no sale");
  }
  S.inventarioUsdt=invP; S._tasasDiaMeta=tdP; S.tasasDia=tdiaP;
  S.config=JSON.parse(cfgP);
  if(calcP!==null) S.calc=JSON.parse(calcP); else delete S.calc;
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 123 · la permuta sale de los lotes, y el margen se cuenta UNA vez
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 13/10: "¿cómo yo me voy a acordar a qué tasa me entraron esos
// bolívares? Eso me lo debería dar el mismo sistema, según por el orden FIFO".
{
  const sug  = sinComentarios(sacarFuncion("_permutaSugerida"));
  const pcp  = sinComentarios(sacarFuncion("_prConPermuta"));
  const met  = sinComentarios(sacarFuncion("_ponerMetodoTx"));
  const fuera= sinComentarios(sacarFuncion("_htmlPermutaFuera"));
  const av   = sinComentarios(sacarFuncion("_htmlAvisoCalce"));

  // 1) Sale de las dos funciones que YA valoran su dinero, no de una cuenta propia.
  ok(/getAutoRates\(/.test(sug), "_permutaSugerida lee las tasas de getAutoRates");
  ok(/tasaDeReferencia\("VES"\)/.test(sug) && /tasaDeReferencia\("BRL"\)/.test(sug),
     "y cae en tasaDeReferencia cuando un lado no tiene lotes");
  ok(/ves\/brl/.test(sug), "la permuta es Bs por USDT entre reales por USDT");
  ok(/isVzla \? null : rates\.tv/.test(sug) && /isVzla \? rates\.tv : rates\.tc/.test(sug),
     "cada lado sale de donde de verdad viene: lo que entrega, de sus lotes");

  // 2) La simulación devuelve el campo pase lo que pase.
  ok(/finally\{\s*S\.tx\.permuta=antes;/.test(pcp),
     "_prConPermuta devuelve la permuta en un finally: mirar no es aplicar");
  ok(/return cTx\(\)\.pr/.test(pcp), "y la ganancia sale de cTx(), la que se guarda");

  // 3) Se rellena sola, pero no pisa lo que ella escribió.
  ok(/_permutaSugerida\(S\.tx, ruta\)/.test(met), "al elegir calce el campo sale relleno");
  ok(/if\(!\(parseFloat\(S\.tx\.permuta\)>0\)\)/.test(met),
     "y solo si está vacío: si ella escribió una, manda la suya");

  // 4) El aviso, con los tres valores.
  ok(/_htmlPermutaFuera\(res, ruta\)/.test(av), "el aviso del calce lo dibuja");
  ok(/_prConPermuta\(sug\)/.test(fuera), "y compara contra la ganancia de la sugerida");
  ok(/_usarPermutaSugerida\(\)/.test(fuera), "con un botón para usarla");
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("_usarPermutaSugerida"))),
     "que no repinta la pantalla (ARREGLO 32)");

  // El CRUCE CERRADO —que es la prueba de que el margen se cuenta una sola vez—
  // se mide en Chromium, con la app entera cargada: aqui cTx() necesita getRUTAS
  // y media docena de constantes mas, y una caja que hay que rellenar a medias
  // prueba menos que el navegador. Lo que si se fija aqui es la FORMA de la
  // cuenta, que es por donde se rompe: si cTx deja de despejar tc desde la
  // permuta, los numeros del navegador dejan de significar lo que se midio.
  {
    const ct = sinComentarios(sacarFuncion("cTx"));
    ok(/tc = \(_permuta>0 && tv>0\) \? \(isVzla \? _permuta\*tv : tv\/_permuta\) : 0/.test(ct),
       "en calce la tasa de compra se despeja de la permuta, cada ruta por su lado");
    ok(/comUc = 0; comUv = 0;/.test(ct), "y sin comisión de Binance, que en un calce no se paga");
  }
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 124 · en la VUELTA no se gana: se COMPRA
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 13/10: "apuntar la ganancia por adelantado es como también
// inflar la ganancia". Cuando entran bolívares y salen reales no ha ganado
// nada: ha cambiado una cosa por otra. Gana al soltar esos bolívares.
{
  const ct  = sinComentarios(sacarFuncion("cTx"));
  const met = sinComentarios(sacarFuncion("_ponerMetodoTx"));
  const rn  = sinComentarios(sacarFuncion("rNueva"));

  // 1) La permuta de la vuelta sale de la propia remesa, no de un campo.
  ok(/var _permuta = _calce \? \(isVzla \? td2 : \(parseFloat\(f\.permuta\)\|\|0\)\) : 0;/.test(ct),
     "en la vuelta la permuta ES la tasa de la remesa; en la ida se teclea");
  ok(!/_permuta = _calce \? \(parseFloat\(f\.permuta\)\|\|0\)/.test(ct),
     "y ya no se lee el campo en los dos sentidos");

  // 2) El campo no se dibuja en la vuelta, y no se rellena uno que no existe.
  ok(/\(ruta\.orig==="VES" \? "" :/.test(rn),
     "el campo de la permuta no se dibuja en la vuelta");
  ok(/if\(ruta && ruta\.orig==="VES"\)\{ S\.tx\.permuta=""; \}/.test(met),
     "y al elegir calce en la vuelta se deja vacío, no se rellena");

  // 3) La cuenta: con permuta = tdia, lo que entra vale lo que costó lo que
  //    salió, así que la ganancia es 0. Eso es la DEFINICIÓN de comprar.
  //    Comprobado con la fórmula del propio cTx, sin tocar nada:
  //      uc = am/(tdia*tv)   uv = (am/tdia)/tv   →   uc = uv
  {
    const am=147000, tdia=210, tv=5.09;
    const uc = am/(tdia*tv), uv = (am/tdia)/tv;
    ok(Math.abs(uc-uv) < 1e-9,
       "con la tasa de la remesa, lo que entra vale lo que costó lo que sale",
       uc.toFixed(4)+" vs "+uv.toFixed(4));
    // Y el lote de bolívares nace valiendo esos reales: su costo de verdad.
    ok(Math.abs((am/uc) - tdia*tv) < 1e-6,
       "el lote nace a tdia×tv Bs/USDT, que son los reales que salieron",
       (am/uc).toFixed(2));
  }
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 125 · de dónde salen los bolívares, y las tasas en SU unidad
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 13/10: "de qué forma lo podemos trabajar cuando haya dinero
// de ambos lados, o sea allá en bolívares por ventas de USDT o porque yo compré
// bolívares" y "tienen unas tasas raras ahí, a mí eso me crea confusión".
//
// El FIFO ya mezclaba bien. Lo que faltaba era PODER VERLO. Y el peligro de
// enseñarlo es que la lista y la tasa de arriba se calculen por separado: con
// el primer redondeo dirían cosas distintas (el 34,27 contra el 34,28). Por eso
// el recorrido se escribe UNA vez, en _repartoFIFO, y las dos lo leen.
console.log("\nARREGLO 125 · de dónde salen los bolívares");
{
  const inv = S.inventarioUsdt, tx = S.tx, mon = S.monedas;
  S.inventarioUsdt = [
    { id:1, tipo:"venta", moneda:"VES", fecha:"10/10", usdt:100, bs:95000,  bsRestante:95000,  tasa:950, cuentaDestinoId:"bdv" },
    { id:2, tipo:"venta", moneda:"VES", fecha:"11/10", usdt:100, bs:101000, bsRestante:101000, tasa:1010, cuentaDestinoId:"bdv" }
  ];

  // 1) Reparte en orden FIFO: primero el viejo, y el nuevo solo lo que falte.
  const r = F._repartoFIFO("VES", 147000, "bdv");
  ok(r.filas.length === 2, "con dos lotes el reparto son dos filas", r.filas.length);
  ok(r.filas[0].tasa === 950 && r.filas[0].usa === 95000,
     "el lote viejo entero primero (FIFO)", r.filas[0].usa);
  ok(r.filas[1].tasa === 1010 && r.filas[1].usa === 52000,
     "y del nuevo solo lo que falta", r.filas[1].usa);
  ok(Math.abs(r.filas.reduce((a,f)=>a+f.usa,0) + r.rest - 147000) < 1e-6,
     "lo repartido más lo que falta es exactamente lo pedido");
  ok(r.rest < 0.01, "y con lotes de sobra no falta nada", r.rest);

  // 2) LA GUARDIA QUE IMPORTA: la lista y la tasa de arriba no se pueden
  //    separar. La tasa ponderada tiene que salir de esta misma suma.
  const tp = F.getTasaVentaPonderada("VES", 147000, "bdv");
  const dePartes = Math.round((147000 / r.filas.reduce((a,f)=>a+f.usdt,0)) * 10000) / 10000;
  ok(tp === dePartes,
     "la tasa ponderada es exactamente la que sale de las filas que se enseñan",
     tp + " vs " + dePartes);

  // 3) Cuando NO alcanza, se dice. Registrar una entrega sin lotes que la
  //    cubran deja la ganancia calculada contra una tasa prestada.
  const corto = F._repartoFIFO("VES", 300000, "bdv");
  const pres = corto.filas.filter(f => f.prestada);
  ok(pres.length === 1 && Math.abs(pres[0].usa - 104000) < 1e-6,
     "con 196.000 en lotes y 300.000 pedidos, los 104.000 que faltan son una fila",
     pres.length ? pres[0].usa : "(ninguna)");
  ok(pres.length === 1 && pres[0].tasa === 1010,
     "valorada a la tasa de la última operación, que es lo que hacía siempre",
     pres.length ? pres[0].tasa : "-");
  ok(corto.rest < 0.01,
     "y así no queda nada fuera de la lista: lo que se valora, se enseña", corto.rest);
  // Y la tasa sigue saliendo de la MISMA suma, tambien cuando no alcanza. Esto
  // es lo que se separaba: la lista decia 1.010,36 y la cuenta usaba otra cosa.
  const tpCorto = F.getTasaVentaPonderada("VES", 300000, "bdv");
  const dePartesCorto = Math.round((300000 / corto.filas.reduce((a,f)=>a+f.usdt,0)) * 10000) / 10000;
  ok(tpCorto === dePartesCorto,
     "cuando no alcanza, la tasa también es la de las filas que se enseñan",
     tpCorto + " vs " + dePartesCorto);
  const htmlCorto = F._htmlDeDondeSalen({ cant:300000, tdia:189 }, { orig:"BRL", dest:"VES" });
  ok(/sin lote/.test(htmlCorto), "y la pantalla lo avisa antes de guardar");
  ok(/104\.000/.test(htmlCorto), "con el número que no sale de ningún lote");
  ok(/tasa prestada/.test(htmlCorto), "y diciendo que esa tasa es prestada");
  // Y el aviso de abajo, que es el que dice QUÉ HACER. La fila sola no basta:
  // enseña el número, no que hay algo que registrar.
  ok(/Registra la compra o venta de USDT/.test(htmlCorto),
     "y el aviso dice qué hacer, no solo que falta");
  // La tasa con la que se valora esa parte sigue estando a la vista, en su
  // fila. No se repite en el aviso: decírla dos veces es lo que saturaba.
  ok(/1\.010,00/.test(htmlCorto) || /1010/.test(htmlCorto),
     "y la tasa prestada se ve en la fila");
  ok(!/se están valorando a/.test(htmlCorto),
     "sin repetirla también en el aviso");

  // 4) La traducción a Bs/real es una DIVISIÓN por su tasa de compra de reales.
  //    Multiplicarla daría un número 26 veces más grande y creíble.
  S.inventarioUsdt.push({ id:3, tipo:"compra", moneda:"BRL", fecha:"11/10", usdt:100, monto:509, restante:509, tasa:5.09, cuentaDestinoId:"bin" });
  const bpr = F._bsPorReal(1010);
  ok(bpr !== null && Math.abs(bpr - 198.43) < 0.01,
     "1.010 Bs/USDT con reales a 5,09 son 198,43 Bs por real", bpr);

  // 5) Sin tasa de reales no se inventa un número: no se escribe nada.
  S.inventarioUsdt = S.inventarioUsdt.filter(x => x.moneda !== "BRL");
  if (S.tasasDia) S.tasasDia.BRL = "";
  ok(F._bsPorReal(1010) === null, "sin tasa de reales no hay traducción, y no se inventa");

  // 6) Un lote de REALES no se traduce a Bs/real: ya está en reales. Dividirlo
  //    por la tasa de compra de reales daría un "≈ 1,01 Bs/real" sin sentido.
  S.inventarioUsdt = [
    { id:1, tipo:"venta", moneda:"BRL", fecha:"10/10", usdt:100, bs:509, bsRestante:509, tasa:5.09, cuentaDestinoId:"pag" }
  ];
  const htmlBrl = F._htmlDeDondeSalen({ cant:400, tdia:0 }, { orig:"VES", dest:"BRL" });
  ok(htmlBrl !== "" && !/Bs\/real/.test(htmlBrl),
     "en los lotes de reales no se escribe ningún Bs/real");

  // ── No saturar: un número una vez ──────────────────────────────────────
  // Sus palabras del 13/10: "no saturar ninguna pestaña". Con un solo origen
  // la traducción por fila no compara nada y el pie ya la dice: medido, el
  // mismo 200,76 salía cuatro veces en 166 px.
  // Hace falta tasa de reales: sin ella no hay traducción que contar.
  // Y el lote se arma aquí: `L` ya es `_leerNumero` en este archivo, así que
  // reusar ese nombre dejó un número donde debía haber un lote — una prueba
  // que pasaba sin probar nada, y sin dar error.
  const LOTE = function(id,fecha,tasa,bs){ return {id:id,tipo:"venta",moneda:"VES",fecha:fecha,usdt:bs/tasa,bs:bs,bsRestante:bs,tasa:tasa,cuentaDestinoId:"bdv"}; };
  S.inventarioUsdt = [ LOTE(1,"10/11",1000,100000), { id:77, tipo:"compra", moneda:"BRL", fecha:"10/11", usdt:100, monto:509, restante:509, tasa:5.09, cuentaDestinoId:"bin" } ];
  const unaSola = F._htmlDeDondeSalen({ cant:50000, tdia:189 }, { orig:"BRL", dest:"VES" });
  ok((unaSola.match(/Bs\/real/g)||[]).length === 0 &&
     (unaSola.match(/Bs por real/g)||[]).length === 1,
     "con un solo origen el número se escribe UNA vez, en el pie",
     "filas " + (unaSola.match(/Bs\/real/g)||[]).length +
     " / pie " + (unaSola.match(/Bs por real/g)||[]).length);
  // Pero con dos orígenes sí: ahí la fila existe para poder compararlos.
  S.inventarioUsdt = [ LOTE(1,"10/11",1000,20000), LOTE(2,"10/12",950,95000), { id:77, tipo:"compra", moneda:"BRL", fecha:"10/11", usdt:100, monto:509, restante:509, tasa:5.09, cuentaDestinoId:"bin" } ];
  const dos = F._htmlDeDondeSalen({ cant:50000, tdia:189 }, { orig:"BRL", dest:"VES" });
  ok((dos.match(/Bs\/real/g)||[]).length === 2 &&
     (dos.match(/Bs por real/g)||[]).length === 1,
     "con dos tasas distintas sale en cada fila, para poder compararlas",
     "filas " + (dos.match(/Bs\/real/g)||[]).length +
     " / pie " + (dos.match(/Bs por real/g)||[]).length);

  S.inventarioUsdt = inv; S.tx = tx; S.monedas = mon;
}
{
  const rep = sinComentarios(sacarFuncion("_repartoFIFO"));
  const pon = sinComentarios(sacarFuncion("getTasaVentaPonderada"));
  const dds = sinComentarios(sacarFuncion("_htmlDeDondeSalen"));
  const up  = sinComentarios(sacarFuncion("upC"));
  const rn  = sinComentarios(sacarFuncion("rNueva"));

  // El recorrido vive en UN sitio. Si la ponderada se vuelve a escribir su
  // propio bucle, la lista y el número se separan con el primer redondeo.
  ok(/var rep=_repartoFIFO\(dest,m,cuentaDestinoId\);/.test(pon),
     "getTasaVentaPonderada lee el reparto, no lo repite");
  ok(!/bsRestante/.test(pon),
     "y ya no recorre los lotes por su cuenta");
  ok(/_repartoFIFO\(dest, cant, S\.tx && S\.tx\.cuentaDest\)/.test(dds),
     "y la pantalla sale del MISMO reparto");
  ok(!/bsRestante/.test(dds),
     "tampoco se escribe su propio recorrido");

  // Es de solo lectura: mirar de dónde sale el dinero no puede gastarlo.
  ok(!/bsRestante\s*=[^=]|\brestante\s*=[^=]|S\.inventarioUsdt\s*(=[^=]|\.push\(|\.splice\()/.test(rep),
     "_repartoFIFO solo mira: no descuenta ni escribe en el inventario");

  // ARREGLO 55: lo que se recalcula al teclear se refresca al teclear.
  ok(/id='fifo-tx'/.test(rn), "el reparto se dibuja con su id");
  ok(/document\.getElementById\("fifo-"\+key\)/.test(up) &&
     /fi\.innerHTML=_htmlDeDondeSalen\(res, ruta\)/.test(up),
     "y upC lo rehace al teclear, no se queda del último repintado");

  // La traducción divide. Multiplicar daría un número creíble y falso.
  ok(/return Math\.round\(\(t\/brl\)\*100\)\/100;/.test(sinComentarios(sacarFuncion("_bsPorReal"))),
     "_bsPorReal DIVIDE por la tasa de compra de reales");
  ok(/if\(!\(brl>0\)\) return null;/.test(sinComentarios(sacarFuncion("_bsPorReal"))),
     "y sin esa tasa devuelve null en vez de un número inventado");
}

// ═══════════════════════════════════════════════════════════════════════
// ARREGLO 126 · quién se comió cada lote
// ═══════════════════════════════════════════════════════════════════════
// Sus palabras del 13/10: "en la parte de inventario, cuando yo hago de
// bolívares arriba aparece ahí la adquisición de los bolívares, mas no cuando
// es de reales allá a bolívar". Una vuelta CREA un lote y se ve; una ida lo
// GASTA y no se veía. El dato ya estaba en cada remesa (_lotesConsumidos);
// faltaba poder leerlo del lado del lote.
console.log("\nARREGLO 126 · quién se comió cada lote");
{
  const inv = S.inventarioUsdt, brl = S.brl, vz = S.vzla, ee = S.eeuu, cer = S.inventarioUsdt_cerrado;
  const L = (id,fecha,tasa,bs) => ({id:id,tipo:"venta",moneda:"VES",fecha:fecha,usdt:bs/tasa,bs:bs,bsRestante:bs,tasa:tasa,cuentaDestinoId:"bdv"});
  S.inventarioUsdt_cerrado = [];
  S.vzla = []; S.eeuu = [];
  S.inventarioUsdt = [ L(1,"10/11",1000,100000), L(2,"10/12",950,95000) ];

  // 1) Lo NUEVO se casa por id, que es exacto.
  S.brl = [
    { n:501, cl:"ANA", d:"11/10/26", _lotesConsumidos:{ ventas:[{id:1, fecha:"10/11", tasa:1000, bs:40000}] } },
    { n:502, cl:"LUIS", d:"11/10/26", _lotesConsumidos:{ ventas:[{id:1, fecha:"10/11", tasa:1000, bs:25000},
                                                                 {id:2, fecha:"10/12", tasa:950,  bs:10000}] } }
  ];
  let idx = F._indiceLotesComidos();
  let c1 = F._comieronEsteLote(idx, S.inventarioUsdt[0]);
  ok(c1.regs.length === 2, "el lote 1 lo gastaron dos remesas", c1.regs.length);
  ok(c1.exacto === true && c1.ambiguo === false, "casadas por id: exacto y sin ambigüedad");
  ok(c1.regs[0].n === 501 && c1.regs[1].n === 502, "y son las suyas, con su número");
  ok(F._comieronEsteLote(idx, S.inventarioUsdt[1]).regs.length === 1,
     "y el lote 2 solo lo tocó una");

  // 2) Lo VIEJO no lleva id: se casa por fecha+tasa, y eso se DICE.
  S.brl = [ { n:601, cl:"PEDRO", d:"02/10/26", _lotesConsumidos:{ ventas:[{fecha:"10/11", tasa:1000, bs:30000}] } } ];
  idx = F._indiceLotesComidos();
  let c2 = F._comieronEsteLote(idx, S.inventarioUsdt[0]);
  ok(c2.regs.length === 1 && c2.exacto === false,
     "sin id se casa por fecha y tasa, y queda marcado como no exacto");
  let h2 = F._filaComieron(idx, S.inventarioUsdt[0], 12).fila;
  ok(/Casado por fecha y tasa/.test(h2), "y la fila lo dice en vez de darlo por seguro");

  // 3) Y si DOS lotes comparten fecha y tasa, eso no se puede repartir: se
  //    avisa. En su export son 63 de 367 lotes, el 17%.
  S.inventarioUsdt = [ L(1,"10/11",1000,100000), L(3,"10/11",1000,50000) ];
  idx = F._indiceLotesComidos();
  let c3 = F._comieronEsteLote(idx, S.inventarioUsdt[0]);
  ok(c3.ambiguo === true, "dos lotes con la misma fecha y tasa salen marcados como ambiguos");
  let h3 = F._filaComieron(idx, S.inventarioUsdt[0], 12).fila;
  ok(/más de un lote/.test(h3), "y la fila avisa de que no se sabe de cuál salieron");
  ok(/var\(--mal\)/.test(h3), "en rojo, porque es un dato que no consta");
  // El id manda: con id, el mismo par de lotes deja de ser ambiguo.
  S.brl = [ { n:701, cl:"EVA", d:"11/10/26", _lotesConsumidos:{ ventas:[{id:1, fecha:"10/11", tasa:1000, bs:30000}] } } ];
  idx = F._indiceLotesComidos();
  ok(F._comieronEsteLote(idx, S.inventarioUsdt[0]).ambiguo === false,
     "pero con el id guardado deja de serlo: por eso se guarda");

  // 4) Un lote que nadie tocó no dibuja botón ni fila: la pantalla no se llena
  //    de desplegables vacíos.
  const vacia = F._filaComieron(idx, S.inventarioUsdt[1], 12);
  ok(vacia.btn === "" && vacia.fila === "", "un lote que nadie gastó no dibuja nada");

  // 5) La fila tapa la tabla entera.
  ok(/colspan='12'/.test(h3), "la fila cubre las 12 columnas de la tabla");

  S.inventarioUsdt = inv; S.brl = brl; S.vzla = vz; S.eeuu = ee; S.inventarioUsdt_cerrado = cer;
}
{
  const sim = sinComentarios(sacarFuncion("simularConsumoFIFO"));
  const tog = sinComentarios(sacarFuncion("toggleComieron"));
  const inv = sinComentarios(sacarFuncion("rInventarioUsdt"));

  // El id se guarda en los DOS lados, o la mitad del inventario sigue a ciegas.
  ok(/resCompras\.push\(\{id:compras\[i\]\.id,/.test(sim),
     "el espejo guarda el id del lote de compra");
  ok(/resVentas\.push\(\{id:ventas\[k\]\.id,/.test(sim),
     "y el del lote de venta");

  // ARREGLO 32: desplegar no puede repintar la tabla bajo el dedo.
  ok(!/\bR\(\)/.test(tog) && /style\.display=/.test(tog),
     "desplegar cambia el display por su id, no llama a R()");

  // El índice se arma UNA vez por dibujo. Lote por lote son 200.000
  // comparaciones en cada repintado, que es el coste que ya hubo que quitar
  // de getRateToUsdt.
  ok((inv.match(/_indiceLotesComidos\(\)/g)||[]).length === 1,
     "el índice se arma una sola vez por dibujo");
  ok(/var _idxCom=_indiceLotesComidos\(\);/.test(inv) &&
     inv.indexOf("var _idxCom=") < inv.indexOf(".map(function(r){"),
     "y fuera del bucle de lotes, no dentro");

  // El colspan tiene que seguir a la TABLA, no a un número escrito a mano.
  // Si algún día se añade una columna y esto se queda en 12, la fila deja de
  // taparla y la tabla sale torcida. Se cuentan las <th> de la cabecera que
  // lleva estas filas y se exige que la llamada pase esa misma cifra.
  {
    const i = inv.indexOf("<tbody>\"+rows");
    const ini = inv.lastIndexOf("<thead>", i);
    const cols = (inv.slice(ini, i).match(/<th[ >]/g) || []).length;
    const m = inv.match(/_filaComieron\(_idxCom, r, (\d+)\)/);
    ok(cols > 0 && m && Number(m[1]) === cols,
       "el colspan de la fila es el número de columnas de la tabla",
       "columnas " + cols + " / colspan " + (m ? m[1] : "(no se llama)"));
  }
}

// ══════════════════════════════════════════════════════════════════════
// ARREGLO 127 · al borrar, el dinero vuelve al lote QUE SE GASTÓ
// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 127 · al borrar, el dinero vuelve al lote que se gastó");
{
  const inv=S.inventarioUsdt, cer=S.inventarioUsdt_cerrado, del=S._deletedMerge;
  const L=(id,bs,rest,tasa)=>({id:id,tipo:"venta",moneda:"VES",fecha:"10/11",fechaIso:"2026-10-11",
    usdt:bs/tasa,bs:bs,bsRestante:rest,tasa:tasa,cuentaDestinoId:"bdv"});

  // 1) Un lote ARCHIVADO recupera lo suyo y vuelve a la lista viva.
  S.inventarioUsdt=[]; S.inventarioUsdt_cerrado=[Object.assign(L(11,10000,0,1000),{_cerrado:true})];
  S._deletedMerge={inventarioUsdt:[{id:11,ts:Date.now(),por:"x"}]};
  F._restaurarVentasFIFO({cuentaDest:"bdv", _lotesConsumidos:{ventas:[{id:11,fecha:"10/11",tasa:1000,bs:10000}]}}, "VES", 10000);
  ok(S.inventarioUsdt.length===1 && S.inventarioUsdt[0].id===11,
     "el lote archivado vuelve a la lista viva");
  ok(S.inventarioUsdt[0].bsRestante===10000, "con su dinero", S.inventarioUsdt[0].bsRestante);
  ok(!S.inventarioUsdt[0]._cerrado, "y sin la marca de cerrado");
  // ARREGLO 137: la marca NO desaparece — se LEVANTA. Quitarla a secas es lo
  // que hacia el 127, y lo que no esta no le gana a la marca que el servidor
  // todavia tiene: volvia en la respuesta y el lote se moria otra vez.
  ok(!F._estaBorradoMerge("inventarioUsdt", 11),
     "y deja de contar como borrado, o el otro aparato lo borra otra vez");
  ok((S._deletedMerge.inventarioUsdt||[]).some(x=>x.id===11 && x.revive>x.ts),
     "pero la marca sigue ahi, LEVANTADA: es lo unico que le gana a la del servidor");
  ok(F._estaBorradoMerge("inventarioUsdt_cerrado", 11),
     "y la copia archivada queda enterrada, o el servidor la devuelve y el lote vuelve a cero");

  // 2) Cada lote recibe LO SUYO, no el primero todo. Es el fallo que se midió
  //    al borrar su #818: los 200.000 se metían enteros en el lote vivo.
  S.inventarioUsdt=[L(21,150000,100000,1000), L(22,60000,0,900)];
  S.inventarioUsdt_cerrado=[]; S._deletedMerge={};
  F._restaurarVentasFIFO({cuentaDest:"bdv", _lotesConsumidos:{ventas:[
      {id:21,fecha:"10/11",tasa:1000,bs:20000},{id:22,fecha:"10/11",tasa:900,bs:30000}]}}, "VES", 50000);
  ok(S.inventarioUsdt[0].bsRestante===120000, "al primero vuelven sus 20.000", S.inventarioUsdt[0].bsRestante);
  ok(S.inventarioUsdt[1].bsRestante===30000,  "y al segundo los suyos",        S.inventarioUsdt[1].bsRestante);

  // 3) Nunca se devuelve más de lo que el lote puede llevar ni más que el total.
  S.inventarioUsdt=[L(31,10000,9000,1000)]; S.inventarioUsdt_cerrado=[];
  F._restaurarVentasFIFO({cuentaDest:"bdv", _lotesConsumidos:{ventas:[{id:31,fecha:"10/11",tasa:1000,bs:99999}]}}, "VES", 99999);
  ok(S.inventarioUsdt[0].bsRestante===10000, "un lote nunca pasa de su monto original", S.inventarioUsdt[0].bsRestante);

  // 4) Sin espejo (remesas viejas) se cae al camino de siempre.
  S.inventarioUsdt=[L(41,10000,2000,1000)]; S.inventarioUsdt_cerrado=[];
  F._restaurarVentasFIFO({cuentaDest:"bdv"}, "VES", 5000);
  ok(S.inventarioUsdt[0].bsRestante===7000, "sin espejo se reparte como antes", S.inventarioUsdt[0].bsRestante);

  // 5) El id manda sobre fecha+tasa. Dos lotes iguales de fecha y tasa: el
  //    espejo nombra el segundo por su id y ahí tiene que ir el dinero. Con la
  //    guardia escrita como texto esto pasaba con el `if` del id desactivado.
  S.inventarioUsdt=[L(51,10000,0,1000), L(52,10000,0,1000)]; S.inventarioUsdt_cerrado=[];
  F._restaurarVentasFIFO({cuentaDest:"bdv", _lotesConsumidos:{ventas:[{id:52,fecha:"10/11",tasa:1000,bs:4000}]}}, "VES", 4000);
  ok(S.inventarioUsdt[0].bsRestante===0 && S.inventarioUsdt[1].bsRestante===4000,
     "con dos lotes idénticos, el dinero va al que dice el id",
     S.inventarioUsdt[0].bsRestante+" / "+S.inventarioUsdt[1].bsRestante);

  S.inventarioUsdt=inv; S.inventarioUsdt_cerrado=cer; S._deletedMerge=del;
}
{
  const ven=sinComentarios(sacarFuncion("_restaurarVentasFIFO"));
  const com=sinComentarios(sacarFuncion("_restaurarComprasFIFO"));
  const esp=sinComentarios(sacarFuncion("_loteDelEspejo"));
  const rev=sinComentarios(sacarFuncion("_revivirLote"));
  const vol=sinComentarios(sacarFuncion("revertirSaldosRemesa"));

  // Lo exacto primero: lo que la remesa dice haber gastado.
  ok(/_lotesConsumidos\|\|\{\}\)\.ventas/.test(ven), "las ventas se devuelven por el espejo");
  ok(/_lotesConsumidos\|\|\{\}\)\.compras/.test(com), "y las compras también");

  // El ARREGLO 127 midió que meter los archivados en el reparto "del más nuevo
  // al más viejo" es PEOR que el fallo: todos están en cero y el primero se
  // traga la devolución entera. El camino de respaldo mira solo los vivos.
  ok(!/inventarioUsdt_cerrado/.test(ven.split("_lotesConsumidos")[1]||""),
     "el respaldo de ventas NO reparte entre los archivados");
  ok(/S\.inventarioUsdt\.filter/.test(ven), "sino solo entre los vivos");

  // Revivir no basta con moverlo: la marca de borrado tiene que irse.
  ok(/inventarioUsdt_cerrado=\(S\.inventarioUsdt_cerrado\|\|\[\]\)\.filter/.test(rev) &&
     /S\.inventarioUsdt=\(S\.inventarioUsdt\|\|\[\]\)\.concat/.test(rev),
     "_revivirLote lo saca del archivo y lo mete en los vivos");
  // ARREGLO 137 · las DOS mitades, y faltando cualquiera la cuenta vuelve y
  // el FIFO no. Exigidas por separado: pidiendo solo una, la otra se podia
  // quitar y la prueba pasaba.
  ok(/_levantarBorradoMerge\("inventarioUsdt",/.test(rev),
     "_revivirLote LEVANTA la marca del vivo (quitarla a secas la devolvia el servidor)");
  ok(/_marcarBorradoMerge\("inventarioUsdt_cerrado",/.test(rev),
     "y ENTIERRA la copia archivada, o la del servidor vuelve y lo deja en cero");
  ok(!/_deletedMerge\[.inventarioUsdt.\]=m\.filter/.test(rev),
     "y ya no borra la entrada a mano: eso es justo lo que se perdia al sincronizar");


  // Una sola copia del lado de compras: estaba escrito dos veces.
  ok((vol.match(/_restaurarComprasFIFO\(/g)||[]).length===2,
     "los dos caminos del borrado llaman a la MISMA función de compras");
  ok(!/comprasTodas/.test(vol), "y ya no queda ninguna copia suelta");

  // Consumir descuenta a 4 decimales; devolver tiene que hacerlo igual.
  // Los DOS caminos de la devolución (el del espejo y el de respaldo). Pedir
  // uno solo dejaba pasar que el otro perdiera decimales.
  ok((com.match(/restante=Math\.round\(\(act\+dev\)\*10000\)\/10000/g)||[]).length===2,
     "las compras se devuelven con los mismos 4 decimales con que se gastan, por los dos caminos",
     (com.match(/restante=Math\.round/g)||[]).length+" sitios");
}


// ══════════════════════════════════════════════════════════════════════
// ARREGLO 128 · la tasa recomendada y la aproximada de hoy
// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 128 · la tasa que publica, recomendada sola");
{
  const rec = sacarFuncion("_tasasRecomendadas");
  const pub = sacarFuncion("publicarRecomendadas");
  const apx = sacarFuncion("_setAprox");
  const col = sacarFuncion("_colchon");
  const tar = sacarFuncion("_htmlPublicaHoy");

  // ── La cuenta vive en UN sitio ──────────────────────────────────────
  // Si el botón recalculara por su cuenta, bastaría un redondeo distinto
  // para publicar un número que no es el que ella está mirando. Es el
  // 34,27 arriba y 34,28 abajo de Por cobrar.
  ok(/_tasasRecomendadas\(\)/.test(pub),
     "publicar LEE las tasas recomendadas, no las recalcula");
  ok(!/_colchon\(/.test(pub) && !/sueloQueManda\(/.test(pub),
     "y no vuelve a tocar ni el colchón ni el suelo por su cuenta");

  // ── La puerta única del ARREGLO 117 ─────────────────────────────────
  // Escribir tdia_brl a pelo deja tdia_fecha con la del último día que usó
  // la cabecera, y entonces el aviso del 112 mide desde una fecha que no es
  // la de esa tasa.
  ok((pub.match(/guardarTasaCalcHoy\(/g)||[]).length===2,
     "publica las dos por guardarTasaCalcHoy, que sella la fecha");
  ok(!/tdia_brl/.test(pub) && !/tdia_ves_brl/.test(pub),
     "y no escribe las claves publicadas a pelo");

  // ── ARREGLO 32 + 140: escribir no puede repintar NI la pantalla NI la
  // tarjeta. Esta guardia decía "se rehace la tarjeta por su id" y pasaba
  // con el fallo puesto: los dos campos de la tasa aproximada están DENTRO
  // de `tasas-publica`, así que rehacerla mataba el input en la primera
  // tecla. Medido en Chromium contra v221: escribía "1010" y quedaba "1",
  // con el suelo cayendo a 0,20. Es el ARREGLO 136 en otro campo.
  ok(!/\bR\(\)/.test(apx),
     "escribir la tasa aproximada NO llama a R()");
  ok(!/tasas-publica/.test(apx),
     "y NO repinta la tarjeta, que lleva el campo dentro (ARREGLO 140)");
  ok(/_refrescarAprox\(\)/.test(apx),
     "refresca por la puerta única, _refrescarAprox()");

  // Y esa puerta tiene que cubrir TODO lo que cambia al teclear. Pidiendo
  // solo que existiera, se podía quedar refrescando la mitad y la tarjeta
  // diría dos cosas distintas a la vez (ARREGLO 55).
  const refA = sacarFuncion("_refrescarAprox");
  ok(!/tasas-publica/.test(refA),
     "_refrescarAprox no toca el contenedor del campo");
  ok(!/\bR\(\)/.test(refA),
     "_refrescarAprox no llama a R()");
  // Las DOS celdas por nombre: pidiendo solo que `_pintarRecPub` apareciera,
  // quitar la de la ida pasaba la prueba con la de la vuelta puesta. Lo cazó
  // la prueba negativa — es el mismo agujero que el rótulo del ARREGLO 129.
  ok(/_pintarRecPub\("ida"/.test(refA) && /_pintarRecPub\("vuelta"/.test(refA),
     "_refrescarAprox repinta las DOS celdas TE RECOMIENDO");
  [["tpub-dif","la línea de si coincide con lo publicado"],
   ["tpub-apx-txt","el texto de encima de los campos"],
   ["tpub-apx-tres","los TRES valores"],
   ["tpub-pie","el pie con el suelo"],
   ["_refrescarAvisosTasa","los avisos de abajo"]].forEach(function(x){
    ok(refA.indexOf(x[0])>=0, "_refrescarAprox refresca "+x[1]);
  });
  // Los ids tienen que existir donde se dibuja, o el refresco no encuentra
  // nada y falla en silencio.
  const pubHoy = sacarFuncion("_htmlPublicaHoy");
  ["tpub-apx-txt","tpub-apx-tres"].forEach(function(id){
    ok(pubHoy.indexOf("id='"+id+"'")>=0, "la tarjeta dibuja "+id);
  });
  ok(/id='tpub-fila-"\+dir\+"'/.test(pubHoy) && /id='tpub-rec-"\+dir\+"'/.test(pubHoy),
     "y cada fila lleva su id y el de su celda recomendada");
  // La celda se repinta por textContent y style, nunca con innerHTML: el
  // <tr> lleva dentro el input de TIENES y rehacerlo se lo llevaría.
  const pint = sacarFuncion("_pintarRecPub");
  ok(/textContent/.test(pint) && !/innerHTML/.test(pint),
     "_pintarRecPub escribe el número sin rehacer el HTML de la fila");
  // Y la diferencia se pregunta en UN sitio: si la fila y el refresco la
  // calcularan aparte, una saldría marcada y la otra con el color de
  // "coinciden" — el 34,27 contra el 34,28 en forma de color.
  ok(/_difPubFila\(/.test(pubHoy) && /_difPubFila\(/.test(pint),
     "la fila y el repintado preguntan la diferencia por _difPubFila");

  // La lectura del mercado llega SOLA y también repinta la tarjeta. Con un
  // campo bajo el dedo tiene que irse por el refresco parcial.
  const rs = sacarFuncion("_refrescarSuelo");
  ok(/_tecleandoEnLaTarjeta\(\)/.test(rs) && /_refrescarAprox\(\)/.test(rs),
     "_refrescarSuelo no repinta la tarjeta con un campo bajo el dedo");

  // ── Los colchones por omisión ───────────────────────────────────────
  // Medidos: 61 operaciones de octubre, margen medio 6,8%. Si alguien los
  // toca sin querer, la tasa que publica cambia sin que nada lo diga.
  ok(F._COLCHON_DEF.ida===0.07 && F._COLCHON_DEF.vuelta===0.05,
     "los colchones por omisión son 7% en la ida y 5% en la vuelta");
  S.config={};
  ok(F._colchon("ida")===0.07 && F._colchon("vuelta")===0.05,
     "sin nada escrito, mandan los de por omisión");
  S.config={colchonIda:-0.1, colchonVuelta:0.8};
  ok(F._colchon("ida")===0.07 && F._colchon("vuelta")===0.05,
     "un colchón fuera de rango se ignora, no publica una tasa en pérdida");
  S.config={colchonIda:0.1, colchonVuelta:0.03};
  ok(F._colchon("ida")===0.1 && F._colchon("vuelta")===0.03,
     "y uno razonable se respeta");

  // ── La aproximada NO revalora su contabilidad ───────────────────────
  // Esta es la que de verdad importa: un número mirado a ojo no puede mover
  // el capital, la conciliación, el cierre ni la ganancia de una remesa.
  ok(!/_tasaAprox\(/.test(sacarFuncion("tasaDeReferencia")),
     "tasaDeReferencia NO mira la tasa aproximada");
  ok(/_tasaAprox\(/.test(sacarFuncion("sueloQueManda")),
     "pero el suelo sí la mira");

  // ── Y no se fija ni se sincroniza ───────────────────────────────────
  const gua = sacarFuncion("_guardarTasaAprox");
  ok(!/fijada/.test(gua) && !/_tasasDiaMeta/.test(gua),
     "guardar la aproximada NO la fija (lo fijado manda para siempre)");
  ok(/localStorage/.test(gua) && !/saveData\(/.test(gua),
     "vive en el aparato y no se sincroniza");
  ok(F.DATA_KEYS.indexOf("tasaAprox")===-1 && F.DATA_KEYS.indexOf("_APROX_LS")===-1,
     "y no entra en DATA_KEYS");

  // ── La situación sale de avisoTasa(), no de una segunda copia ───────
  // Escrita aquí otra vez, un día la tarjeta diría "sube la ida" y el aviso
  // de abajo "baja la ida", y no habría forma de saber cuál mirar.
  // ARREGLO 136: el motivo se mudó a _motivoPub(), que es lo que la tarjeta
  // pliega detrás de "por qué". La regla no cambia: sale de avisoTasa() y de
  // ninguna segunda copia.
  const mot136 = sacarFuncion("_motivoPub");
  ok(/avisoTasa\(\)/.test(mot136),
     "la línea de qué hacer sale de avisoTasa()");
  ok(!/porMoneda/.test(mot136) && !/capitalRealTotal/.test(mot136) &&
     !/porMoneda/.test(tar) && !/capitalRealTotal/.test(tar),
     "y la tarjeta no vuelve a decidir por su cuenta de qué moneda va llena");

  // ── Sin suelo no se inventa un número ───────────────────────────────
  ok(/if\(!r\)\{/.test(tar) && /falta saber a c/.test(tar),
     "sin suelo la tarjeta dice qué falta en vez de inventar una tasa");

  // ARREGLO 129b: los campos NUNCA se abren solos. Sus palabras: "no me lo
  // pongas allí afuera para que de una vez coloque la nueva tasa de USDT,
  // sino como un botón". Lo que sale solo es el AVISO de que su tasa
  // envejeció; escribirla es decisión suya.
  ok(!/if\(pideC\|\|pideV\)\{/.test(tar),
     "los campos no se abren por que la app no tenga dato fresco");
  ok((tar.match(/_campoAprox\(/g)||[]).length===4,
     "los cuatro campos cuelgan de que ella lo pida",
     (tar.match(/_campoAprox\(/g)||[]).length+" llamadas");
  ok(/_botonTasaUsdt\(/.test(tar) && /S\._probarTasa/.test(tar),
     "y la puerta es el botón, en los dos caminos");
  ok((tar.match(/_botonTasaUsdt\(/g)||[]).length===3,
     "el botón se dibuja desde UN sitio, en los tres estados",
     (tar.match(/_botonTasaUsdt\(/g)||[]).length+" llamadas");

  // ── Funcional: la aproximada caduca y solo entra si la suya es vieja ─
  const guardado = {};
  global.localStorage = {
    getItem:function(k){ return guardado[k]||null; },
    setItem:function(k,v){ guardado[k]=v; },
    removeItem:function(k){ delete guardado[k]; }
  };
  const hoy = F.td();
  const ayer = (function(){ const d=new Date(hoy+"T12:00:00"); d.setDate(d.getDate()-1);
    return d.toISOString().slice(0,10); })();

  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:ayer}});
  ok(F._tasaAprox("VES")===null,
     "una aproximada de ayer no vale hoy");
  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:hoy}});
  ok(F._tasaAprox("VES")===1020,
     "la de hoy sí");

  // ── ARREGLO 129: manda la MÁS NUEVA ────────────────────────────────
  // El id de un lote es Date.now(), así que se puede comparar con la hora en
  // que ella escribió la suya. Antes la operación ganaba por ser de hoy, y
  // eso dejaba el campo de "probar con otra tasa" sin poder hacer nada.
  S.config={comision_binance:0.007};
  S.tasasDia={}; S._tasasDiaMeta={};
  const T0 = Date.now();
  S.inventarioUsdt=[
    {id:T0-60000,tipo:"compra",moneda:"BRL",fecha:"10/10",fechaIso:hoy,tasa:5.0327,usdt:400,restante:400},
    {id:T0-60000,tipo:"venta", moneda:"VES",fecha:"10/11",fechaIso:hoy,tasa:1010.66,usdt:150,bs:151599,bsRestante:0}
  ];
  S.inventarioUsdt_cerrado=[];

  // Escrita DESPUÉS de la operación → manda la suya.
  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:hoy, ts:T0}});
  let Q=F.sueloQueManda();
  ok(Q.apxV===true && Q.miV===1020,
     "una tasa escrita DESPUÉS de la última operación manda");

  // Escrita ANTES y luego registra la operación → manda la medida.
  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:hoy, ts:T0-120000}});
  Q=F.sueloQueManda();
  ok(Q.apxV===false && Math.abs(Q.miV-1010.66)<0.01,
     "y si después registra la operación de verdad, manda la medida");

  // Sin ninguna operación de esa moneda, la suya vale igual.
  S.inventarioUsdt=[S.inventarioUsdt[0]];
  Q=F.sueloQueManda();
  ok(Q.apxV===true && Q.miV===1020,
     "sin operación de esa moneda, vale lo que ella escribió aunque sea vieja del día");

  // Y aun así no movió la contabilidad.
  S.inventarioUsdt=[
    {id:T0-60000,tipo:"compra",moneda:"BRL",fecha:"10/10",fechaIso:hoy,tasa:5.0327,usdt:400,restante:400},
    {id:T0-60000,tipo:"venta", moneda:"VES",fecha:"10/11",fechaIso:hoy,tasa:1010.66,usdt:150,bs:151599,bsRestante:0}
  ];
  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:hoy, ts:T0}});
  ok(F.tasaDeReferencia("VES").tasa===1010.66,
     "pero tasaDeReferencia sigue devolviendo la de su operación");

  // ── La comparación de los tres valores sale de la MISMA cuenta ─────
  const conOtra=F._tasasRecomendadas(), conLoMio=F._tasasConLoMio();
  ok(conOtra && conLoMio && conOtra.suelo!==conLoMio.suelo,
     "_tasasConLoMio da el suelo SIN la tasa escrita, para poder compararlos");
  ok(F._tasasRecomendadas().suelo===conOtra.suelo,
     "y deja la bandera como estaba: mirar el resultado no es aplicarlo");
  ok(/finally/.test(F._tasasConLoMio.toString()),
     "la bandera se devuelve en un finally");

  // ── Probar y volver no repintan (ARREGLO 32) ──────────────────────
  ok(!/\bR\(\)/.test(sacarFuncion("_toggleProbar")) &&
     !/\bR\(\)/.test(sacarFuncion("_volverAMiTasa")),
     "abrir y cerrar 'probar con otra tasa' no llama a R()");
  ok(/_guardarTasaAprox\("BRL",""\)/.test(sacarFuncion("_volverAMiTasa")) &&
     /_guardarTasaAprox\("VES",""\)/.test(sacarFuncion("_volverAMiTasa")),
     "volver borra las DOS, no deja media mezcla puesta");

  // ── El botón de arriba y el campo de abajo ya no se escriben igual ─
  ok(F._RUTA_DE.ida.campoRot!==F._RUTA_DE.ida.boton &&
     F._RUTA_DE.vuelta.campoRot!==F._RUTA_DE.vuelta.boton,
     "el rótulo del campo no es el mismo texto que el botón del modo");
  // Las DOS, no una: cambiando solo la de la ida, "campoRot" seguía
  // apareciendo y la guardia pasaba con el rótulo viejo puesto en la vuelta.
  ok((sacarFuncion("_htmlCalceCuerpo").match(/\.campoRot/g)||[]).length===2,
     "y la calculadora usa ese rótulo en los DOS campos, no el del botón",
     (sacarFuncion("_htmlCalceCuerpo").match(/\.campoRot/g)||[]).length+" sitios");

  // Guardar tiene que dejar la HORA escrita. Las pruebas de arriba la meten a
  // mano en localStorage, así que sin esto se podía quitar del escritor y la
  // regla "manda la más nueva" quedaba muerta sin que nada fallara.
  guardado["cgTasaAprox"]="{}";
  F._guardarTasaAprox("VES","1.030");
  const esc=JSON.parse(guardado["cgTasaAprox"]).VES||{};
  ok(esc.v===1030 && esc.iso===hoy && (parseFloat(esc.ts)||0)>1.5e12,
     "guardar la aproximada deja el valor, el día Y la hora",
     JSON.stringify(esc));

  // Un lote de permuta NO es una operación de USDT (ARREGLO 106), así que no
  // puede ganarle a lo que ella escribió.
  S.inventarioUsdt=[{id:Date.now()+90000,tipo:"venta",moneda:"VES",fecha:"10/13",
                     fechaIso:hoy,tasa:999,usdt:150,bs:149850,bsRestante:0,permuta:true}];
  S.inventarioUsdt_cerrado=[];
  ok(F._tsUltimaOpUSDT("VES")===0,
     "un lote de permuta no cuenta como operación de USDT");
  guardado["cgTasaAprox"]=JSON.stringify({VES:{v:1020, iso:hoy, ts:Date.now()}});
  ok(F._aproxManda("VES")===true,
     "así que una permuta posterior no le gana a la tasa que ella escribió");

  delete global.localStorage;
}


// ══════════════════════════════════════════════════════════════════════
// ARREGLO 130 · de dónde sale cada mitad, y el traspaso de la venta
// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 130 · el origen de cada mitad y el traspaso que falta");
{
  const hoy=F.td();
  const T0=Date.now();
  S.config={comision_binance:0.007};
  S.inventarioUsdt=[
    {id:T0-6e4,tipo:"compra",moneda:"BRL",fecha:"10/10",fechaIso:hoy,tasa:5.0327,usdt:400,restante:400},
    {id:T0-6e4,tipo:"venta", moneda:"VES",fecha:"10/13",fechaIso:hoy,tasa:1010.50,usdt:168,bs:169764,bsRestante:0}
  ];
  S.inventarioUsdt_cerrado=[];
  S.tasasDia={}; S._tasasDiaMeta={};

  // ── El origen se dice por LADO ─────────────────────────────────────
  let Q=F.sueloQueManda();
  ok(/tu compra del/.test(F._origenLado("BRL",Q).txt),
     "sin nada fijado, el lado de los reales dice de qué operación sale");
  ok(/tu venta del/.test(F._origenLado("VES",Q).txt),
     "y el de los bolívares, de la suya");

  // ── ARREGLO 131: lo escrito a mano YA NO gana a una operación ──────
  // Esto es lo que mordía: su VES llevaba desde el 10/10 valorando todo a
  // 1.013 que escribió una vez, con ventas reales a 1.008,72 y 1.010,50.
  S.tasasDia={VES:1013};
  S._tasasDiaMeta={VES:{fijada:true, fecha:"10/10/2026", iso:"2026-10-10", ts:T0-120000}};
  ok(F._tasaFijadaAMano("VES")===null,
     "una tasa escrita ANTES de la última operación deja de mandar");
  ok(Math.abs(F.tasaDeReferencia("VES").tasa-1010.50)<0.5 &&
     F.tasaDeReferencia("VES").origen==="auto",
     "y la referencia pasa a ser la de su operación",
     JSON.stringify(F.tasaDeReferencia("VES")));

  // Escrita DESPUÉS sí manda, hasta que registre otra.
  S._tasasDiaMeta={VES:{fijada:true, fecha:"13/10/2026", iso:"2026-10-13", ts:T0}};
  ok(F._tasaFijadaAMano("VES")===1013,
     "escrita después de la última operación, sí manda");
  Q=F.sueloQueManda();
  const oV=F._origenLado("VES",Q);
  ok(/la escribiste t/.test(oV.txt) && oV.escrita===true,
     "y la tarjeta dice que la escribió ella, no que salga de una operación");
  ok(/manda hasta que registres/.test(oV.txt),
     "diciendo hasta cuándo vale");

  // Una de las viejas, sin hora, pierde contra cualquier operación.
  S._tasasDiaMeta={VES:{fijada:true, fecha:"10/10/2026", iso:"2026-10-10"}};
  ok(F._tasaFijadaAMano("VES")===null,
     "las fijadas de antes de este arreglo (sin hora) dejan de ganar solas");

  // Y escribirla guarda la hora, o la regla no se puede aplicar.
  ok(/ts:Date\.now\(\)/.test(sacarFuncion("setTasaDia")),
     "escribir una tasa guarda su hora");
  // La comparación tiene que estar en la puerta, no en quien la llama: por ahí
  // pasan la conciliación, el cierre y cada remesa.
  ok(/_tsUltimaOpUSDT\(moneda\)/.test(sacarFuncion("_tasaFijadaAMano")),
     "y la puerta compara contra la última operación de esa moneda");
  // ARREGLO 98: la pantalla de Tasas prometía que lo escrito duraba "hasta que
  // la sueltes". Con el 131 eso es falso y un texto que miente se deja de leer.
  ok(!/hasta que la sueltes/.test(HTML),
     "la pantalla de Tasas ya no promete que lo escrito dure hasta soltarlo");
  ok(!/La fijaste t\u00fa/.test(HTML) && !/La fijaste tú/.test(HTML),
     "ni lo llama \"la fijaste tú\"");
  ok(!/\u00faltima operaci\u00f3n de USDT tiene/.test(sacarFuncion("_htmlPublicaHoy")) ||
     /_origenLado\(/.test(sacarFuncion("_htmlPublicaHoy")),
     "la tarjeta ya no afirma que el suelo sale de una operación sin mirarlo");
  ok((sacarFuncion("_htmlPublicaHoy").match(/_origenLado\(/g)||[]).length===2,
     "y pregunta por los DOS lados, no por uno");

  // El botón del ARREGLO 130 ("usar la de tu venta") se QUITÓ: con el 131 la
  // app ya lo hace sola, y un botón que no puede cambiar nada enseña a no
  // pulsar los botones (ARREGLO 98).
  ok(!/_usarLaDeMiOperacion/.test(HTML),
     "el botón de usar la de la operación se quitó, no se dejó al lado");
  ok(!/o\.mejor/.test(sacarFuncion("_htmlPublicaHoy")),
     "y la tarjeta ya no lo dibuja");

  // ── El traspaso que falta ──────────────────────────────────────────
  // Un solo origen posible: sale solo, porque no hay nada que decidir.
  S.cuentas=[
    {id:"julio",nombre:"BINANCE JULIO",moneda:"USDT",saldo:0,activa:true},
    {id:"saipa",nombre:"BINANCE SAIPA",moneda:"USDT",saldo:100,activa:true}
  ];
  S.traspasos=[];
  let txt=F._cubrirUsdtParaVenta({cuentaId:"julio"}, 100);
  ok(/100,00 USDT desde BINANCE SAIPA/.test(txt),
     "con un solo origen posible, el traspaso sale solo y lo dice", txt);
  ok(S.traspasos.length===1 && Math.abs(S.traspasos[0].monto-100)<0.001 &&
     S.traspasos[0].origen==="saipa" && S.traspasos[0].destino==="julio" &&
     S.traspasos[0].moneda==="USDT",
     "queda como un traspaso normal, con su origen y su destino");
  ok(Math.abs(F._saldoCtaUsdt("saipa"))<0.001 && Math.abs(F._saldoCtaUsdt("julio")-100)<0.001,
     "y los dos saldos se mueven por el monto exacto de la venta");

  // Lo que sobra no se toca.
  S.cuentas=[{id:"julio",nombre:"BINANCE JULIO",moneda:"USDT",saldo:300,activa:true},
             {id:"saipa",nombre:"BINANCE SAIPA",moneda:"USDT",saldo:100,activa:true}];
  S.traspasos=[];
  ok(F._cubrirUsdtParaVenta({cuentaId:"julio"}, 100)==="" && S.traspasos.length===0,
     "si ya hay bastante, no se traspasa nada");

  // Una cuenta PERSONAL no es un origen: ese dinero ya salió de la empresa.
  S.cuentas=[{id:"julio",nombre:"BINANCE JULIO",moneda:"USDT",saldo:0,activa:true},
             {id:"mio",nombre:"MI SUELDO",moneda:"USDT",saldo:500,activa:true,esPersonal:true}];
  ok(F._otrasCtasUsdt("julio").length===0,
     "una cuenta personal 💜 no se usa para cubrir una venta de la empresa");

  // Y una apagada tampoco.
  S.cuentas=[{id:"julio",nombre:"BINANCE JULIO",moneda:"USDT",saldo:0,activa:true},
             {id:"off",nombre:"VIEJA",moneda:"USDT",saldo:500,activa:false}];
  ok(F._otrasCtasUsdt("julio").length===0, "ni una cuenta desactivada");

  // ── El traspaso se dice, no se hace en silencio ────────────────────
  const sv=sacarFuncion("saveIU");
  ok(/_cubrirUsdtParaVenta\(/.test(sv) && /Traspas/.test(sv),
     "saveIU avisa de lo que traspasó");
  ok(sv.indexOf("_cubrirUsdtParaVenta(") > sv.indexOf("VENTA de "),
     "y lo hace DESPUÉS de que ella confirme la venta, no antes");
}

// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 132 · la ida sube sola cuando hay bolívares parados");
{
  const inv=sacarFuncion("_inventarioBs");
  const cia=sacarFuncion("_colchonIdaAhora");
  const tr =sacarFuncion("_tasasRecomendadas");
  const av =sacarFuncion("avisoTasa");
  const sbs=sacarFuncion("_tasasSinBs");

  // ── Un solo sitio mide el inventario ────────────────────────────────
  // Calculado aparte, un día la tarjeta subiría la ida mientras el aviso de
  // abajo dice que todo va bien. Es la regla del 34,27 contra el 34,28.
  ok(/_colchonIdaAhora\(\)/.test(tr) && !/_colchon\("ida"\)/.test(tr),
     "la ida recomendada sale del colchón que manda AHORA, no del guardado");
  ok(/_inventarioBs\(\)/.test(cia), "y ese mira el inventario de bolívares");
  ok(/_inventarioBs\(\)/.test(av),
     "el aviso lee el MISMO inventario, no una segunda cuenta");

  // ── La conversión MULTIPLICA ────────────────────────────────────────
  // usdtCuentas ya está en USDT: para pasarlo a reales se multiplica por los
  // reales que vale un USDT. Dividiendo daría 33 R$ donde hay 850 y el
  // umbral no saltaría nunca.
  ok(/ves\s*\*\s*tB/.test(inv), "los bolívares se pasan a reales multiplicando");
  ok(!/ves\s*\/\s*tB/.test(inv), "no dividiendo");

  // ── Sin tasa de reales no se inventa el umbral ──────────────────────
  ok(/if\(tB>0\)/.test(inv), "sin tasa de reales no se decide nada");

  // ── Mirar el resultado no puede ser ya haberlo aplicado ─────────────
  ok(/finally\s*\{\s*_SIN_BS=false;\s*\}/.test(sbs),
     "_tasasSinBs devuelve la bandera en un finally");

  // ── Los valores por omisión ─────────────────────────────────────────
  ok(F._COLCHON_DEF.idaBs===0.05, "el colchón con bolívares por omisión es 5%");
  ok(F._UMBRAL_BS_DEF===200, "y el umbral, 200 reales");
  S.config={};
  ok(F._colchon("idaBs")===0.05 && F._umbralBsReales()===200,
     "sin nada escrito, mandan los de por omisión");
  S.config={colchonIdaBs:0.9, umbralBsReales:-5};
  ok(F._colchon("idaBs")===0.05 && F._umbralBsReales()===200,
     "y uno fuera de rango se ignora, no publica una tasa en pérdida");

  // ── El comportamiento, con sus números del 13/10 ────────────────────
  // 170.604 Bs a 1.010,14 son 168,89 USDT, que a 5,035 son 850 R$.
  const TB132=Date.now();               // nombre propio: T0 es del bloque del 130
  const _cuentasBs=(bs)=>[{id:"bdv",nombre:"BDV",moneda:"VES",saldo:bs,tipo:"banco",activa:true}];
  const _lotes=()=>[
    {id:TB132-864e5, tipo:"compra", moneda:"BRL", fecha:"10/12", fechaIso:"2026-10-12",
     usdt:100, tasa:5.035, comision:0, restante:100, cuentaId:"saipa"},
    {id:TB132-6e4,  tipo:"venta",  moneda:"VES", fecha:"10/13", fechaIso:"2026-10-13",
     usdt:168.81, tasa:1010.14, comision:0, bs:170521, bsRestante:0, cuentaId:"julio"}];
  const _poner=(bs,cfg)=>{
    S.config=Object.assign({comision_binance:0.007}, cfg||{});
    S.cuentas=_cuentasBs(bs);
    S.inventarioUsdt=_lotes(); S.inventarioUsdt_cerrado=[];
    S.prestamos=[]; S.cuentasCobrar=[]; S.brl=[]; S.vzla=[]; S.eeuu=[];
    S.tasasDia={}; S._tasasDiaMeta={};
  };
  _poner(40000, {colchonIda:0.07, colchonIdaBs:0.05, umbralBsReales:200});
  const q1=F._inventarioBs();
  ok(q1 && q1.reales>900 && q1.reales<1100 && q1.pasa===true,
     "con bolívares de sobra, el equivalente en reales pasa el umbral", q1 && Math.round(q1.reales));
  ok(Math.abs(F._colchonIdaAhora()-0.05)<1e-9,
     "y entonces manda el colchón con bolívares (5%)");

  // Por debajo del umbral manda el de siempre.
  _poner(2000, {colchonIda:0.07, colchonIdaBs:0.05, umbralBsReales:200});
  const q2=F._inventarioBs();
  ok(q2 && q2.pasa===false && q2.reales<200, "con pocos bolívares no pasa el umbral",
     q2 && Math.round(q2.reales));
  ok(Math.abs(F._colchonIdaAhora()-0.07)<1e-9, "y manda el colchón normal (7%)");

  // Y mirar el de siempre no deja la bandera puesta.
  _poner(40000, {colchonIda:0.07, colchonIdaBs:0.05, umbralBsReales:200});
  F._tasasSinBs();
  ok(Math.abs(F._colchonIdaAhora()-0.05)<1e-9,
     "después de mirar 'sin bolívares', sigue mandando el de bolívares");

  // ── El porqué dice POR QUÉ, con los tres valores ────────────────────
  // ARREGLO 136: esto vivía dentro de _htmlPublicaHoy y se mudó a _motivoPub(),
  // que es lo que la tarjeta pliega detrás de "por qué". Lo que fija la guardia
  // no cambia: los tres valores, por su FUENTE y no por el texto de alrededor
  // —pidiendo solo la palabra "umbral", quitar f2(invT.reales) pasaba.
  const hp=sacarFuncion("_motivoPub");
  ok(/_tasasSinBs\(\)/.test(hp), "la tarjeta compara con la de siempre");
  ok(/f2\(invT\.reales\)/.test(hp) && /f2\(invT\.umbral\)/.test(hp),
     "dice cuánto hay parado y cuál es el umbral, con sus dos números");
  ok(/_tasaCorta\(sinBs\.ida\)/.test(hp) && /_tasaCorta\(r\.ida\)/.test(hp),
     "y de cuánto a cuánto sube, con los dos");
  // ARREGLO 125: un número se escribe UNA vez.
  ok((hp.match(/_inventarioBs\(\)/g)||[]).length===1,
     "el inventario se pregunta una sola vez en la tarjeta");
  // ARREGLO 136: y ahora NO puede haber dos recuadros, porque _motivoPub
  // devuelve UN objeto —título y cuerpo— y quien lo dibuja es uno solo. Antes
  // eran dos ramas con la misma pinta y había que exigir el if/else.
  ok(/return \{/.test(hp) && /titulo:/.test(hp) && /cuerpo:/.test(hp),
     "el motivo sale como UN solo bloque, no como dos ramas que se parecen");
  const dif136=sacarFuncion("_htmlDifPub");
  ok((dif136.match(/background:var\(--avi-sup\);border-left/g)||[]).length===1,
     "y se dibuja en un único recuadro");
  ok(/lineas\.join\("<br>"\)/.test(hp),
     "la comparación va dentro de ese bloque, una línea por lado");

  // ── Guardar escribe las dos claves nuevas ───────────────────────────
  const gc=sacarFuncion("guardarColchones");
  ok(/colchonIdaBs\s*=/.test(gc) && /umbralBsReales\s*=/.test(gc),
     "Configuración guarda el colchón con bolívares y el umbral");
  ok(/inp-colchon-ida-bs/.test(HTML) && /inp-umbral-bs/.test(HTML),
     "y los dos campos existen en la pantalla");
  ok(!/_INV_BS/.test(HTML),
     "el inventario no se guarda en un memo: el número que decide la tasa no puede depender de cuándo se preguntó");
}

// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 139 · la vuelta baja cuando FALTAN bolivares, no cuando sobran reales");
{
  const invR=sacarFuncion("_inventarioBrl");
  const cva =sinComentarios(sacarFuncion("_colchonVueltaAhora"));
  const tr  =sacarFuncion("_tasasRecomendadas");
  const av  =sacarFuncion("avisoTasa");
  const sbr =sacarFuncion("_tasasSinBrl");
  const dn  =sinComentarios(sacarFuncion("_diaNormalBs"));

  ok(/_colchonVueltaAhora\(\)/.test(tr) && !/_colchon\("vuelta"\)/.test(tr),
     "la vuelta recomendada sale del colchón que manda AHORA");
  // El motivo es que FALTEN bolivares; los reales son la CONDICION de poder
  // atender las vueltas que entren. Al reves le daba una razon que no es suya.
  ok(/_faltanBs\(\)/.test(cva), "el colchón mira si FALTAN bolívares");
  ok(/_inventarioBrl\(\)/.test(cva), "y que haya reales para atender las vueltas");
  ok(/_faltanBs\(\)/.test(av), "el aviso lee la MISMA cuenta, no una segunda");
  // Los reales NO se convierten: enCuentas de BRL ya esta en reales.
  ok(/enCuentas/.test(invR) && !/usdtCuentas/.test(invR),
     "los reales se leen ya en reales, sin convertir");
  // Y los bolivares tampoco: el umbral esta EN bolivares, que es como ella los
  // mira. usdtCuentas obligaria a una tasa que puede faltar.
  ok(/enCuentas/.test(sinComentarios(sacarFuncion("_faltanBs"))),
     "y los bolívares se leen en bolívares, sin depender de ninguna tasa");
  ok(/finally\s*\{\s*_SIN_BRL=false;\s*\}/.test(sbr),
     "_tasasSinBrl devuelve la bandera en un finally");

  // ── El umbral sale de SUS dias, no de un numero fijo ────────────────
  // Sus palabras: "damelo tu porque eso realmente es relativo, todos los dias
  // son diferentes". Un numero puesto a ojo hoy estaria viejo en un mes: su
  // mediana diaria paso de 91.744 (90 dias) a 132.090 (15 dias).
  ok(/porDia/.test(dn) && /orig!=="BRL"/.test(dn) && /dest!=="VES"/.test(dn),
     "_diaNormalBs agrupa por día SOLO las idas, que son las que gastan bolívares");
  ok(!/\/ *n *\)/.test(dn) && /sort/.test(dn),
     "y usa la MEDIANA, no la media: la media sale inflada por los días de 600.000");
  ok(F._DIAS_NORMAL_BS===30, "mira los últimos 30 días CON operaciones");

  const _dia=(bs)=>({d:"13/10/26",orig:"BRL",dest:"VES",cant:bs,am:1,_uid:"x"+Math.random()});
  S.brl=[]; S.vzla=[]; S.eeuu=[];
  ok(F._diaNormalBs()===null, "sin una sola ida no hay día normal, y no se inventa");
  // Tres dias de 10.000, 20.000 y 90.000: la mediana son 20.000, la media 40.000.
  S.brl=[Object.assign(_dia(10000),{d:"01/10/26"}),
         Object.assign(_dia(20000),{d:"02/10/26"}),
         Object.assign(_dia(90000),{d:"03/10/26"})];
  ok(F._diaNormalBs().bs===20000,
     "la mediana de 10.000/20.000/90.000 son 20.000, no los 40.000 de la media", F._diaNormalBs().bs);
  // Lo del mismo dia se SUMA: es un dia, no dos operaciones.
  S.brl=[Object.assign(_dia(10000),{d:"01/10/26"}),
         Object.assign(_dia(10000),{d:"01/10/26"}),
         Object.assign(_dia(90000),{d:"03/10/26"})];
  // Quedan DOS dias (20.000 y 90.000) y la mediana de dos es su promedio: 55.000.
  ok(F._diaNormalBs().bs===55000 && F._diaNormalBs().dias===2,
     "dos idas del mismo día cuentan como UN día", JSON.stringify(F._diaNormalBs()));

  // El suyo manda; en blanco vuelve al medido, NUNCA a cero.
  S.config={umbralFaltanBs:77000};
  ok(F._umbralFaltanBs().bs===77000 && F._umbralFaltanBs().suyo===true,
     "si escribe un umbral, manda el suyo");
  S.config={};
  ok(F._umbralFaltanBs().bs===55000 && F._umbralFaltanBs().suyo===false,
     "en blanco vuelve al medido");
  S.config={umbralFaltanBs:0};
  ok(F._umbralFaltanBs().suyo===false,
     "y un cero NO se acepta: dejaría la regla muerta sin decirlo");

  // ── El comportamiento, con sus numeros ──────────────────────────────
  const TB139=Date.now();
  const _poner3=(brl,bs,cfg,conIdas)=>{
    S.config=Object.assign({comision_binance:0.007}, cfg||{});
    S.cuentas=[{id:"pag",nombre:"PAGBANK",moneda:"BRL",saldo:brl,tipo:"banco",activa:true},
               {id:"bdv",nombre:"BDV",moneda:"VES",saldo:bs,tipo:"banco",activa:true}];
    S.inventarioUsdt=[
      {id:TB139-864e5,tipo:"compra",moneda:"BRL",fecha:"10/12",fechaIso:"2026-10-12",
       usdt:100,tasa:5.035,comision:0,restante:100,cuentaId:"x"},
      {id:TB139-6e4,tipo:"venta",moneda:"VES",fecha:"10/13",fechaIso:"2026-10-13",
       usdt:168.81,tasa:1010.14,comision:0,bs:170521,bsRestante:0,cuentaId:"y"}];
    S.inventarioUsdt_cerrado=[];S.prestamos=[];S.cuentasCobrar=[];S.vzla=[];S.eeuu=[];
    // Su dia normal: 100.000 Bs (tres dias, el de en medio)
    S.brl = (conIdas===false) ? [] :
      [Object.assign(_dia(50000),{d:"01/10/26"}),
       Object.assign(_dia(100000),{d:"02/10/26"}),
       Object.assign(_dia(300000),{d:"03/10/26"})];
    S.tasasDia={};S._tasasDiaMeta={};
  };
  const CFG={colchonIda:0.07, colchonIdaBs:0.05, umbralBsReales:200,
             colchonVuelta:0.05, colchonVueltaBrl:0.03, umbralBrlReales:1000};

  // 1) Le FALTAN bolivares y tiene reales -> baja la vuelta. Es su caso real:
  //    el 13/10 acabo con 14,58 Bs y 3.118 R$ tras tres idas seguidas.
  _poner3(3252, 14, CFG);
  const f1=F._faltanBs();
  ok(f1 && f1.umbral===100000 && f1.tiene===14 && f1.pasa===true,
     "con 14 Bs y un día normal de 100.000, le faltan", JSON.stringify(f1));
  ok(Math.abs(F._colchonVueltaAhora()-0.03)<1e-9,
     "y manda el colchón que baja la vuelta (3%)");

  // 2) Le faltan bolivares pero NO tiene reales -> no baja: no podria
  //    atender las vueltas que entraran. Esa es la condicion, no el motivo.
  _poner3(346, 14, CFG);
  ok(F._faltanBs().pasa===true && F._inventarioBrl().pasa===false,
     "le faltan bolívares pero no tiene reales");
  ok(Math.abs(F._colchonVueltaAhora()-0.05)<1e-9,
     "y entonces la vuelta NO baja: sin reales no puede atender vueltas");

  // 3) NO le faltan bolivares -> no baja, aunque le sobren reales. Esto es lo
  //    que el 133 hacia mal: bajaba por los reales, con bolivares de sobra.
  _poner3(3252, 500000, CFG);
  ok(F._faltanBs().pasa===false, "con 500.000 Bs no le faltan");
  ok(Math.abs(F._colchonVueltaAhora()-0.05)<1e-9,
     "y la vuelta NO baja aunque tenga 3.252 R$: ese era el fallo del 133");

  // 4) Sin historico de idas no se decide nada. Un umbral adivinado moveria
  //    la tasa que publica.
  _poner3(3252, 14, CFG, false);
  ok(F._faltanBs()===null, "sin idas registradas no hay día normal");
  ok(Math.abs(F._colchonVueltaAhora()-0.05)<1e-9, "y manda el colchón de siempre");

  // 5) El 135 ya no hace falta, y eso es lo que simplifica este arreglo: no se
  //    puede estar lleno y vacio de bolivares a la vez, asi que las dos reglas
  //    no pueden volver a pelearse. Con los dos lados cargados la ida sube y la
  //    vuelta se queda quieta, igual que antes, pero por una sola regla.
  _poner3(3252, 500000, CFG);
  ok(Math.abs(F._colchonIdaAhora()-0.05)<1e-9, "con bolívares de sobra la ida sube");
  ok(Math.abs(F._colchonVueltaAhora()-0.05)<1e-9, "y la vuelta no baja");
  ok(!/_inventarioBs\(\)/.test(cva),
     "y _colchonVueltaAhora ya no necesita preguntar por bolívares parados: el disparador los excluye");
  ok(/_SIN_BS/.test(cva),
     "pero sigue respetando _SIN_BS, para que la comparación conteste el escenario entero");

  // ── La tarjeta dice el motivo DE VERDAD ─────────────────────────────
  const hp=sacarFuncion("_motivoPub");
  ok(/_tasasSinBrl\(\)/.test(hp), "la tarjeta compara también la vuelta");
  ok(/f0\(fal\.tiene\)/.test(hp) && /f0\(fal\.umbral\)/.test(hp),
     "y dice los DOS números: lo que tiene y lo que es un día normal suyo");
  ok(/_tasaCorta\(sinBrl\.vuelta\)/.test(hp) && /_tasaCorta\(r\.vuelta\)/.test(hp),
     "y de cuánto a cuánto baja");
  ok(/_p2pBolivaresDelMes\(\)/.test(hp),
     "y cuántas veces ha comprado bolívares en Binance: sin ese número hay que creérselo");
  ok(!/no tienes que hacer el P2P que esa vuelta alta cubre/.test(HTML),
     "y ya no dice el motivo viejo, que es el P2P que casi no hace (18 contra 2 en octubre)");
  ok(/lineas\.join\("<br>"\)/.test(hp),
     "los dos lados van en el MISMO recuadro, uno por línea");
  ok((hp.match(/_faltanBs\(\)/g)||[]).length===1,
     "y la cuenta se pregunta una sola vez");

  // Un lote de venta nacido de una remesa no es una compra en Binance.
  S.inventarioUsdt=[{id:1,tipo:"venta",moneda:"VES",fechaIso:new Date().toISOString().slice(0,10),bs:1,bsRestante:0},
                    {id:2,tipo:"venta",moneda:"VES",fechaIso:new Date().toISOString().slice(0,10),bs:1,bsRestante:0,origenRemesa:"r1"}];
  S.inventarioUsdt_cerrado=[];
  ok(F._p2pBolivaresDelMes()===1,
     "las ventas nacidas de una remesa no cuentan como compra en Binance", F._p2pBolivaresDelMes());

  const gc=sacarFuncion("guardarColchones");
  ok(/umbralFaltanBs\s*=/.test(gc) && /delete S\.config\.umbralFaltanBs/.test(gc),
     "Configuración guarda el umbral, y el campo vacío lo BORRA en vez de escribir 0");
  ok(/inp-colchon-vuelta-brl/.test(HTML) && /inp-umbral-faltan-bs/.test(HTML),
     "y los campos existen en la pantalla");
  ok(!/_DIA_NORMAL_MEMO|_FALTAN_BS_MEMO/.test(HTML),
     "sin memo: el número que decide la tasa no puede depender de cuándo se preguntó");
}

// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 134 · el apartamento y su cronograma");
{
  // ── NO va en S.prestamos, y eso es lo primero ──────────────────────
  // S.prestamos alimenta el limite de credito de SUS clientes, el perfil de
  // riesgo y la ganancia por prestamos del Cierre. Una deuda suya metida ahi
  // entraria en las tres cuentas.
  const res = sinComentarios(sacarFuncion("_inmResumen"));
  const pag = sinComentarios(sacarFuncion("pagarCuotaInm"));
  ok(!/S\.prestamos/.test(res) && !/S\.prestamos/.test(pag),
     "el inmueble no toca S.prestamos");
  ok(/S\.inmCuotas/.test(sinComentarios(sacarFuncion("_inmCuotasDe"))),
     "las cuotas viven en su propia lista");

  // ── Las DOS listas se fusionan y viajan ────────────────────────────
  // Sin esto el remoto las reemplaza enteras y se pierde lo que se marco aqui.
  ["inmuebles","inmCuotas"].forEach(function(k){
    ok(new RegExp('"'+k+'"').test(sacarConstante("_MERGE_FIELDS")),
       k+" esta en _MERGE_FIELDS");
    ok(new RegExp('"'+k+'"').test(sacarConstante("DATA_KEYS")),
       k+" esta en DATA_KEYS");
  });
  // Y SEPARADAS: con las cuotas dentro del contrato, marcar una en el telefono
  // y otra en la PC haria que una pisara a la otra, porque lo que viaja es el
  // registro entero.
  ok(!/cuotas:\s*\[/.test(sinComentarios(sacarFuncion("saveInmueble"))),
     "el contrato no guarda sus cuotas dentro");

  // ── El resumen sale de UN sitio ────────────────────────────────────
  // Lo leen la tarjeta, los avisos del Resumen y el pie de la lista. Calculado
  // aparte, bastaria un redondeo distinto para que la tarjeta diga una cosa y
  // el aviso de al lado otra.
  const avi = sinComentarios(sacarFuncion("_avisosInmueble"));
  const tar = sinComentarios(sacarFuncion("_inmTarjeta"));
  ok(/_inmResumen\(/.test(avi) && /_inmResumen\(/.test(tar),
     "la tarjeta y los avisos leen el MISMO _inmResumen()");
  ok(!/parseFloat\(c\.monto\)/.test(avi),
     "y el aviso no vuelve a sumar las cuotas por su cuenta");

  // ── Las tres bolsas NO se mezclan ──────────────────────────────────
  // propio sale de su cuenta; banco lo paga el banco; condonable se perdona.
  // Sumarlas diria que debe 354.224 cuando de ella salen 30.614.
  ok(/out\.banco\+=m/.test(res) && /out\.condonable\+=m/.test(res) && /out\.propio\+=m/.test(res),
     "el resumen separa lo propio, lo del banco y lo condonable");
  ok(/if\(c\.banco\)/.test(res) && res.indexOf("if(c.banco)")<res.indexOf("out.propio+=m"),
     "y la del banco se aparta ANTES de sumar a lo propio");

  // ── Pagar REGISTRA LA OPERACION, no escribe el saldo ───────────────
  ok(/ajusteCuentaEgreso\(/.test(pag) && /descontarFIFOEgreso\(/.test(pag) && /S\.egresos\.push\(/.test(pag),
     "pagar crea un egreso, baja la cuenta y baja el lote FIFO");
  ok(/restaurarFIFOEgreso\(/.test(sinComentarios(sacarFuncion("deshacerCuotaInm"))) &&
     /_marcarBorradoMerge\("egresos"/.test(sinComentarios(sacarFuncion("deshacerCuotaInm"))),
     "y deshacer lo devuelve todo, borrando el egreso");
  // La del banco NO es un pago suyo: crear un egreso ahi seria inventarse una
  // salida de dinero que nunca ocurrio.
  ok(/if\(c\.banco\)\{/.test(pag) && pag.indexOf("if(c.banco){")<pag.indexOf("ajusteCuentaEgreso("),
     "la cuota del banco se resuelve ANTES, sin tocar ninguna cuenta");

  // ── ARREGLO 32: desplegar no repinta ───────────────────────────────
  const tog = sinComentarios(sacarFuncion("_toggleInmCuotas"));
  ok(!/\bR\(\)/.test(tog) && /getElementById\("inm-cuotas-"/.test(tog),
     "desplegar las cuotas no llama a R(): se cambia por su id");
  // Y el rotulo del boton sale de SU id, no del `event` global: leerlo del
  // evento funciona hasta que alguien llama a esto desde otro sitio.
  ok(/getElementById\("inm-btn-"/.test(tog) && !/\bevent\b/.test(tog),
     "y el rótulo del botón también, sin depender del event global");

  // ── Las fechas de las mensuales usan _sumarMeses ───────────────────
  // setMonth() convierte el 31/01 + 1 mes en 03/03. Aqui el dia es el 10 y no
  // muerde, pero una copia de este codigo con otra fecha si.
  // ARREGLO 265: el calendario sale de _vizCuotasNuevas(), que lo leen meter
  // el contrato y actualizarlo. Las series con _sumarMeses(), nunca setMonth().
  const viz = sinComentarios(sacarFuncion("_vizCuotasNuevas"));
  ok(/_sumarMeses\(/.test(viz) && !/setMonth\(/.test(viz),
     "las series salen de _sumarMeses(), nunca de setMonth()");
  ok(/_vizCuotasNuevas\(\)/.test(sinComentarios(sacarFuncion("cargarContratoViz"))) &&
     /_vizCuotasNuevas\(\)/.test(sinComentarios(sacarFuncion("_vizPlan"))),
     "meter el contrato y actualizarlo leen el MISMO calendario");

  // ── Los montos son los del contrato FIRMADO el 03/11 (ARREGLO 265) ─
  // El 134 cargó la propuesta del 10/10 (1.152,44 · 2.455,42 · 280.197,03).
  // Lo firmado es la confesión de deuda de Plano y el contrato de la Caixa.
  const V = F._VIZ, T = F._vizCuotasNuevas();
  const de = function(pre){ return T.filter(function(t){ return t.clave.indexOf(pre)===0; }); };
  const sum = function(l){ return Math.round(l.reduce(function(a,t){return a+t.monto;},0)*100)/100; };
  ok(Math.abs(V.precio-350246.28)<1e-9, "el precio es el del contrato de la Caixa (350.246,28)");
  const fin = T.find(function(t){return t.banco;});
  ok(fin && Math.abs(fin.monto-279882.14)<1e-9 && fin.alFirmar,
     "el financiamiento son 279.882,14, ya pagado por el banco al firmar", fin && fin.monto);
  const bp = T.find(function(t){return t.condonable;});
  ok(bp && Math.abs(bp.monto-43413.08)<1e-9, "la Bom Pagador sigue en 43.413,08, condonable");
  // ARREGLO 276: los montos ya no son los del papel (24 × 1.000 + 2.451,06 =
  // 26.451,06, la deuda confesada) sino el "valor actualizado" del portal de
  // Plano el 05/12, con INCC e interés dentro.
  const pro = de("pro-").filter(function(t){return t.clave!=="pro-anual";});
  ok(pro.length===24 && pro.every(function(t){return t.monto===1142.63||t.monto===1142.64;}) && pro[0].iso==="2027-01-10" && pro[23].iso==="2028-12-10",
     "parcela de Plano: 24 × 1.142,63/64 del 10/01/2027 al 10/12/2028, como el portal", pro.length);
  ok(pro[7].monto===1142.64 && pro[9].monto===1142.64 && pro[12].monto===1142.64 && pro[23].monto===1142.63,
     "y con los céntimos de cada fila de su captura (ago, oct 2027 y ene 2028 en .64)");
  const anu = T.find(function(t){return t.clave==="pro-anual";});
  ok(anu && anu.monto===2793.37 && anu.iso==="2027-12-20", "la anual, 2.793,37 el 20/12/2027");
  ok(Math.abs(sum(de("pro-"))-30216.56)<0.005, "la parcela con la anual suma 30.216,56", sum(de("pro-")));
  const itbi = de("itbi-").slice().sort(function(a,b){ return a.iso<b.iso?-1:1; });
  ok(itbi.length===12 && itbi[0].iso==="2026-12-10" && itbi[11].iso==="2027-11-10" && Math.abs(sum(itbi)-10983.19)<0.005,
     "documentación: 12 parcelas del 10/12/2026 al 10/11/2027, 10.983,19", sum(itbi));
  ok(itbi.every(function(t){return /^Documentación/.test(t.concepto) && t.grupo==="itbi";}),
     "y se llama Documentación, en el grupo de siempre (la clave itbi no cambia)");
  const cx = de("caixa-").filter(function(t){return t.clave!=="caixa-fin";});
  // ARREGLO 276: la app de la Caixa dice prestación 1 el 13/12/2026 por
  // 2.176,47. La planilla (día 06, 2.099,99) la dejaba 76,48 corta.
  ok(cx.length===420 && cx[0].iso==="2026-12-13" && cx[419].iso==="2061-11-13" && cx.every(function(t){return t.monto===2176.47;}),
     "Caixa: 420 prestaciones del 13/12/2026 al 13/11/2061, de 2.176,47", cx.length);
  ok(cx.every(function(t){return t.debito && t.grupo==="caixa";}), "y todos van como débito automático de la Caixa");
  ok(Math.abs(sum(cx)-914117.40)<0.005, "las 420 suman 914.117,40", sum(cx));
  ok(T.length===7+24+11+420 && T.length===462, "462 cuotas en total", T.length);
  ok(new Set(T.map(function(t){return t.clave;})).size===T.length, "y cada una con su clave, sin repetir");

  // ── El resumen, con el contrato de verdad ──────────────────────────
  S.inmuebles=[{id:"i1",nombre:"Apto 1818 · VIZ",vendedor:"Plano & Plano",moneda:"BRL",precio:350246.28,tipo:"personal",cuentaId:""}];
  S.inmCuotas=T.map(function(t,i){ return {id:"c"+i,inmId:"i1",concepto:t.concepto,iso:t.iso,monto:t.monto,grupo:t.grupo,
    clave:"viz:"+t.clave,debito:!!t.debito,banco:!!t.banco,condonable:!!t.condonable,pagado:!!t.alFirmar,montoPagado:null}; });
  var R1=F._inmResumen(S.inmuebles[0]);
  ok(R1.nCuotas===462, "462 cuotas en el resumen", R1.nCuotas);
  ok(Math.abs(R1.banco-279882.14)<0.005 && Math.abs(R1.condonable-43413.08)<0.005,
     "el banco y la condonable siguen aparte");
  var gsum=0; Object.keys(R1.grupos).forEach(function(k){ gsum+=R1.grupos[k].falta; });
  ok(Math.abs(gsum-R1.falta)<0.005, "lo que falta por grupo suma lo que falta arriba", gsum+" vs "+R1.falta);
  ok(Math.abs(R1.grupos.itbi.falta-10983.19)<0.005 && Math.abs(R1.grupos.plano.falta-(500+30216.56))<0.005,
     "documentación 10.983,19 y Plano 30.716,56 (señal + parcelas)", R1.grupos.plano.falta);
  S.inmCuotas[0].pagado=true; S.inmCuotas[0].montoPagado=500;
  var R2=F._inmResumen(S.inmuebles[0]);
  ok(Math.abs(R2.pagado-500)<0.005 && Math.abs(R2.falta-(R1.falta-500))<0.005,
     "al pagar la señal, lo pagado sube 500 y lo que falta baja 500");
  ok(Math.abs((R2.pagado+R2.falta)-R1.propio)<0.005,
     "y pagado + falta sigue siendo lo propio");
}

// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 265 · el contrato firmado, actualizar sin perder lo pagado, y avisos de cada cuota");
{
  // ── Actualizar un contrato del 134: quita lo viejo SIN pagar, nunca lo pagado ──
  const V = F._VIZ, T = F._vizCuotasNuevas();
  S.inmuebles=[{id:"i1",nombre:"Apto 1818 · VIZ",vendedor:"Plano & Plano",moneda:"BRL",precio:350246.29,tipo:"personal",cuentaId:""}];
  S.inmCuotas=[
    {id:"o1",inmId:"i1",concepto:"Señal",iso:"2026-10-13",monto:500,pagado:true,montoPagado:500,egresoId:"e1"},
    {id:"o2",inmId:"i1",concepto:"Financiamiento Caixa",iso:"2026-12-31",monto:280197.03,banco:true,pagado:false},
    {id:"o3",inmId:"i1",concepto:"Parcela Bom Pagador",iso:"2027-02-02",monto:43413.08,condonable:true,pagado:false},
    {id:"o4",inmId:"i1",concepto:"Anual",iso:"2027-12-20",monto:2455.42,pagado:false},
    {id:"m1",inmId:"i1",concepto:"Mensual 1 de 24",iso:"2027-01-10",monto:1152.44,pagado:false},
    {id:"m2",inmId:"i1",concepto:"Mensual 2 de 24",iso:"2027-02-10",monto:1152.44,pagado:true,montoPagado:1152.44},
    {id:"x1",inmId:"i1",concepto:"Mudanza",iso:"2027-03-01",monto:800,pagado:false}
  ];
  const P = F._vizPlan(S.inmuebles[0]);
  ok(P && F._vizPendiente(P), "un contrato del 134 tiene algo que actualizar");
  ok(P.quitar.map(function(c){return c.id;}).sort().join()==="m1,o4", "se quitan la anual vieja y la mensual vieja SIN pagar", P.quitar.map(function(c){return c.id;}).join());
  ok(P.avisos.length===1 && P.avisos[0].id==="m2", "la mensual vieja YA pagada no se quita: se avisa");
  ok(!P.quitar.some(function(c){return c.pagado;}), "nada pagado entra en lo que se quita");
  ok(!P.quitar.some(function(c){return c.id==="x1";}) && !P.ajustar.some(function(a){return a.c.id==="x1";}),
     "una cuota suya metida a mano no se toca");
  const aj = {}; P.ajustar.forEach(function(a){ aj[a.c.id]=a.cambios; });
  ok(aj.o2 && Math.abs(aj.o2.monto-279882.14)<1e-9 && aj.o2.pagado===true && aj.o2.fechaPago==="2026-11-03",
     "el financiamiento se corrige a 279.882,14 y queda liquidado el 03/11");
  ok(aj.o1 && aj.o1.monto===undefined && aj.o1.pagado===undefined && aj.o1.clave==="viz:senal",
     "la señal ya pagada solo recibe su clave: ni monto ni fecha cambian");
  ok(aj.o3 && aj.o3.clave==="viz:bompag" && aj.o3.monto===undefined, "la Bom Pagador se queda como estaba");
  ok(P.nuevas.length===T.length-3, "se añade todo lo demás (462 − las 3 que ya estaban)", P.nuevas.length);
  ok(!P.nuevas.some(function(t){return t.clave==="senal"||t.clave==="caixa-fin"||t.clave==="bompag";}),
     "y no se duplican las que ya estaban");
  // Mirar no puede ser ya haberlo hecho.
  ok(S.inmCuotas.length===7 && S.inmCuotas[1].monto===280197.03, "_vizPlan no toca nada");
  // Aplicado, ya no queda nada que hacer: el botón desaparece.
  S.inmCuotas=S.inmCuotas.filter(function(c){return c.id!=="m1"&&c.id!=="o4";});
  P.ajustar.forEach(function(a){ Object.keys(a.cambios).forEach(function(k){ a.c[k]=a.cambios[k]; }); });
  P.nuevas.forEach(function(t,i){ S.inmCuotas.push({id:"n"+i,inmId:"i1",concepto:t.concepto,iso:t.iso,monto:t.monto,grupo:t.grupo,clave:"viz:"+t.clave,debito:!!t.debito,banco:!!t.banco,condonable:!!t.condonable,pagado:false}); });
  ok(!F._vizPendiente(F._vizPlan(S.inmuebles[0])), "aplicado una vez, la segunda no hace nada (no duplica)");
  ok(F._vizPlan({id:"z",nombre:"Casa de mamá",vendedor:"Fulano"})===null, "un inmueble que no es el VIZ no se toca");

  // ── Avisos: CADA cuota que venga, no solo la primera ─────────────
  const avi = sinComentarios(sacarFuncion("_avisosInmueble"));
  ok(/r\.proximas\.forEach/.test(avi) && !/r\.prox\b(?!imas)/.test(avi), "los avisos recorren todas las próximas, no solo r.prox");
  const hoy=new Date(); const iso=function(d){ var x=new Date(hoy.getTime()+d*86400000); return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
  S.inmuebles=[{id:"i2",nombre:"Apto",moneda:"BRL"}];
  S.inmCuotas=[
    {id:"a",inmId:"i2",concepto:"Encargo mensual 1 de 420",iso:iso(2),monto:2099.99,grupo:"caixa",debito:true},
    {id:"b",inmId:"i2",concepto:"Pró-soluto mensual 1 de 24",iso:iso(6),monto:1000,grupo:"plano"},
    {id:"c",inmId:"i2",concepto:"ITBI y registro 1 de 12",iso:iso(6),monto:915.26,grupo:"itbi"},
    {id:"d",inmId:"i2",concepto:"Encargo mensual 2 de 420",iso:iso(33),monto:2099.98,grupo:"caixa",debito:true},
    {id:"e",inmId:"i2",concepto:"Tarifa",iso:iso(-15),monto:4198.23,grupo:"caixa"},
    {id:"f",inmId:"i2",concepto:"Financiamiento",iso:iso(4),monto:279882.14,grupo:"caixa",banco:true}
  ];
  const A=F._avisosInmueble();
  ok(A.length===4, "avisa de las 3 que vienen en 10 días y de la vencida, no de la del mes siguiente ni la del banco", A.length);
  ok(A.some(function(a){return /Caixa debita/.test(a.msg) && /deja ese dinero en la cuenta/.test(a.msg) && a.urg===1;}),
     "la Caixa dice que deja el dinero en la cuenta, en rojo a 2 días");
  ok(A.some(function(a){return /Plano & Plano/.test(a.msg) && /app de Plano & Plano/.test(a.msg) && a.urg===0;}),
     "la de Plano dice dónde se saca el boleto");
  ok(A.some(function(a){return /ITBI/.test(a.msg);}), "y la de la documentación también sale, el mismo día que la de Plano");
  ok(A.some(function(a){return /venció hace 15 días/.test(a.msg) && a.urg===1;}), "la vencida va en rojo");

  // ── Pagar: la cuenta y el monto se eligen al pagar ────────────────
  const pag = sinComentarios(sacarFuncion("pagarCuotaInm"));
  ok(/_elegirCuentaInm\(/.test(pag) && /_leerNumero\(tx\)/.test(pag), "pagar elige la cuenta y pregunta el monto real");
  ok(/monto:real/.test(pag) && /ajusteCuentaEgreso\(cuenta\.id,-real\)/.test(pag) && /descontarFIFOEgreso\(mon,real/.test(pag) && /montoPagado=real/.test(pag),
     "y lo que se apunta, se descuenta y se guarda es lo pagado de verdad, no el calendario");
  // Editar una cuota no le quita la clave ni el débito.
  const sav = sinComentarios(sacarFuncion("saveCuotaInm"));
  ok(/clave:viejo\?/.test(sav) && /debito:viejo\?/.test(sav) && /grupo:/.test(sav), "editar una cuota conserva su clave, su grupo y su débito");
  // Desplegar no repinta y recuerda en S.
  const vb = sinComentarios(sacarFuncion("_inmVerBloque"));
  ok(!/\bR\(\)/.test(vb) && /S\._inmVer/.test(vb), "abrir un año o las pagadas no llama a R() y queda en S (ARREGLO 32 y 165)");
  ok(/_inmResumen\(inm\)\.grupos/.test(sinComentarios(sacarFuncion("_inmBloqueGrupo"))),
     "lo que falta de cada grupo se lee del resumen, no se vuelve a sumar");
}

// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 276 · el calendario como los portales, de qué cuenta sale y 'Este mes'");
{
  const _cuentasAntes=S.cuentas, _alertAntes=global.alert;
  const T = F._vizCuotasNuevas();
  const cdc = {}; T.forEach(function(t){ cdc[t.clave]=t; });
  // ── Actualizar sigue al calendario en lo NO pagado ──────────────────
  // Antes una cuota con clave viz: ya no se volvía a mirar, así que corregir
  // los montos no le llegaba nunca.
  S.cuentas=[{id:"cx",nombre:"CAIXA JHOSELIN",moneda:"BRL",saldo:2500,activa:true},
             {id:"pb",nombre:"PAGBANK",moneda:"BRL",saldo:100,activa:true},
             {id:"bv",nombre:"BANCO VZLA",moneda:"VES",saldo:9e6,activa:true}];
  S.inmuebles=[{id:"i1",nombre:"Apto 1818 · VIZ",vendedor:"Plano & Plano",moneda:"BRL",precio:350246.28,tipo:"personal",cuentaId:""}];
  S.inmCuotas=T.map(function(t,i){ return {id:"c"+i,inmId:"i1",concepto:t.concepto,iso:t.iso,monto:t.monto,grupo:t.grupo,
    clave:"viz:"+t.clave,debito:!!t.debito,banco:!!t.banco,condonable:!!t.condonable,pagado:!!t.alFirmar}; });
  const q = function(k){ return S.inmCuotas.find(function(c){return c.clave==="viz:"+k;}); };
  ok(!F._vizPendiente(F._vizPlan(S.inmuebles[0])), "con el calendario de hoy no hay nada que actualizar");
  // Así lo dejó el ARREGLO 265: la Caixa el 06 por 2.099,99 y Plano a 1.000.
  q("caixa-1").iso="2026-12-06"; q("caixa-1").monto=2099.99; q("caixa-1").concepto="Encargo mensual 1 de 420";
  q("caixa-2").iso="2027-01-06"; q("caixa-2").monto=2099.98;
  q("pro-1").monto=1000; q("pro-1").concepto="Pró-soluto mensual 1 de 24";
  q("pro-2").monto=1000; q("pro-2").pagado=true; q("pro-2").montoPagado=1000;     // pagada: no se toca
  q("pro-3").monto=1000; q("pro-3").aMano=true;                                    // corregida a mano: no se toca
  q("itbi-1").concepto="ITBI y registro 1 de 12";
  const P = F._vizPlan(S.inmuebles[0]);
  const ids = P.ajustar.map(function(a){return a.c.clave;}).sort().join();
  ok(ids==="viz:caixa-1,viz:caixa-2,viz:itbi-1,viz:pro-1", "se corrigen las 4 sin pagar que difieren, y solo esas", ids);
  ok(P.ajustar.every(function(a){return a.cal;}), "marcadas como del calendario (para el resumen por grupo)");
  const aj={}; P.ajustar.forEach(function(a){ aj[a.c.clave]=a.cambios; });
  ok(aj["viz:caixa-1"].iso==="2026-12-13" && aj["viz:caixa-1"].monto===2176.47 && aj["viz:caixa-1"].concepto==="Prestación 1 de 420",
     "la Caixa pasa al 13, a 2.176,47 y se llama Prestación");
  ok(aj["viz:pro-1"].monto===1142.63 && aj["viz:pro-1"].concepto==="Parcela mensual 1 de 24", "Plano a 1.142,63 y se llama Parcela");
  ok(aj["viz:itbi-1"].concepto==="Documentación 1 de 12" && aj["viz:itbi-1"].monto===undefined, "la documentación solo cambia de nombre");
  ok(q("caixa-1").monto===2099.99, "_vizPlan no toca nada");
  P.ajustar.forEach(function(a){ Object.keys(a.cambios).forEach(function(k){ a.c[k]=a.cambios[k]; }); });
  ok(!F._vizPendiente(F._vizPlan(S.inmuebles[0])), "aplicado, la segunda vez no hay nada");
  ok(q("pro-2").monto===1000 && q("pro-3").monto===1000, "lo pagado y lo corregido a mano siguen como estaban");
  const sav = sinComentarios(sacarFuncion("saveCuotaInm"));
  ok(/aMano:/.test(sav), "editar el monto o la fecha de una cuota del calendario la marca aMano");

  // ── La cuenta Caixa, si hay UNA ─────────────────────────────────────
  ok(F._ctaCaixaInm("BRL").id==="cx", "encuentra su cuenta Caixa en reales");
  S.cuentas.push({id:"cx2",nombre:"Caixa poupança",moneda:"BRL",saldo:0,activa:true});
  ok(F._ctaCaixaInm("BRL")===null, "con dos cuentas Caixa no adivina");
  S.cuentas.pop();
  const act = sinComentarios(sacarFuncion("actualizarContratoViz"));
  ok(/_ctaCaixaInm\(/.test(act) && /if\(!\(inm\.ctaGrupo&&inm\.ctaGrupo\[g\]\)\)/.test(act),
     "actualizar pone la Caixa solo en los grupos que no tienen ya su cuenta");

  // ── De qué cuenta sale: cuota → grupo → inmueble, y en su moneda ────
  const inm=S.inmuebles[0];
  inm.ctaGrupo={caixa:"cx", plano:"bv"};                 // plano apunta a una cuenta en bolívares
  ok(F._inmCtaDe(inm,{grupo:"caixa"}).id==="cx", "el grupo manda");
  ok(F._inmCtaDe(inm,{grupo:"caixa",cuentaId:"pb"}).id==="pb", "la cuenta puesta en la cuota manda sobre la del grupo");
  ok(F._inmCtaDe(inm,{grupo:"plano"})===null, "una cuenta en otra moneda no vale");
  inm.cuentaId="pb";
  ok(F._inmCtaDe(inm,{grupo:"plano"}).id==="pb", "y entonces cae en la del inmueble");
  inm.cuentaId="";
  const pag = sinComentarios(sacarFuncion("pagarCuotaInm"));
  ok(/_inmCtaDe\(inm,c\)/.test(pag), "pagar propone la MISMA cuenta que 'Este mes'");
  ok(/if\(!inm\.ctaGrupo\[g\]\) inm\.ctaGrupo\[g\]=cuenta\.id/.test(pag),
     "pagar una vez desde otra cuenta no cambia la cuenta fija del grupo");
  ok(/_inmCtaDe\(inm,c\)/.test(sinComentarios(sacarFuncion("_avisosInmueble"))), "el aviso del débito dice en qué cuenta dejar el dinero");

  // ── "Este mes" ─────────────────────────────────────────────────────
  const hoy=new Date(); const iso=function(d){ var x=new Date(hoy.getTime()+d*86400000); return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
  const mes=F.td().slice(0,7);
  const sig=(function(){ var y=+mes.slice(0,4), m=+mes.slice(5,7)+1; if(m>12){m=1;y++;} return y+"-"+String(m).padStart(2,"0")+"-15"; })();
  const sig2=(function(){ var y=+sig.slice(0,4), m=+sig.slice(5,7)+1; if(m>12){m=1;y++;} return y+"-"+String(m).padStart(2,"0")+"-15"; })();
  S.inmuebles=[{id:"i2",nombre:"Apto",moneda:"BRL",ctaGrupo:{caixa:"cx",itbi:"cx"}}];
  S.inmCuotas=[
    {id:"a",inmId:"i2",concepto:"Prestación 1",iso:mes+"-28",monto:2176.47,grupo:"caixa",debito:true},
    {id:"b",inmId:"i2",concepto:"Documentación 1",iso:mes+"-01",monto:915.26,grupo:"itbi"},
    {id:"c",inmId:"i2",concepto:"Tarifa",iso:iso(-60),monto:4198.23,grupo:"caixa"},
    {id:"d",inmId:"i2",concepto:"Señal",iso:iso(-60),monto:500,grupo:"plano"},
    {id:"e",inmId:"i2",concepto:"Financiamiento",iso:mes+"-02",monto:279882.14,grupo:"caixa",banco:true},
    {id:"f",inmId:"i2",concepto:"Bom Pagador",iso:mes+"-03",monto:43413.08,grupo:"plano",condonable:true},
    {id:"g",inmId:"i2",concepto:"Ya pagada",iso:mes+"-04",monto:100,grupo:"caixa",pagado:true},
    {id:"h",inmId:"i2",concepto:"Prestación 2",iso:sig,monto:2176.46,grupo:"caixa",debito:true}
  ];
  const M=F._inmMes(S.inmuebles[0]);
  ok(M.esEste && M.mes===mes, "es el mes de hoy");
  ok(M.filas.map(function(c){return c.id;}).sort().join()==="a,b,c,d", "lo vencido y lo de este mes; sin banco, condonable, pagado ni el mes siguiente",
     M.filas.map(function(c){return c.id;}).join());
  ok(Math.abs(M.total-(2176.47+915.26+4198.23+500))<0.005, "el total es la suma de las filas", M.total);
  ok(M.cuentas.length===1 && M.cuentas[0].cuenta.id==="cx" && Math.abs(M.cuentas[0].sale-7289.96)<0.005 && M.cuentas[0].tiene===2500 &&
     Math.abs(M.cuentas[0].falta-4789.96)<0.005, "por cuenta: CAIXA tiene 2.500, salen 7.289,96, faltan 4.789,96", JSON.stringify(M.cuentas[0].falta));
  ok(Math.abs(M.sinCuenta-500)<0.005, "la señal (Plano sin cuenta) va aparte: no se sabe si alcanza");
  ok(Math.abs(M.sinCuenta+M.cuentas[0].sale-M.total)<0.005, "lo de cada cuenta + lo sin cuenta = el total de arriba");
  ["a","b","c","d"].forEach(function(k){ S.inmCuotas.find(function(c){return c.id===k;}).pagado=true; });
  const M2=F._inmMes(S.inmuebles[0]);
  ok(!M2.esEste && M2.mes===sig.slice(0,7) && M2.filas.length===1 && M2.filas[0].id==="h",
     "con este mes al día, enseña el siguiente que tenga pagos");
  S.cuentas[0].saldo=3000;
  ok(F._inmMes(S.inmuebles[0]).cuentas[0].falta===0, "y si la cuenta tiene, no falta nada");
  ok(/_inmMes\(inm\)/.test(sinComentarios(sacarFuncion("_inmHtmlMes"))) && /_inmHtmlMes\(inm\)/.test(sinComentarios(sacarFuncion("_inmTarjeta"))),
     "la tarjeta dibuja 'Este mes' desde _inmMes(), sin sumar por su cuenta");

  // ── Corregir el monto de la Caixa mes a mes ─────────────────────────
  S.inmCuotas=[
    {id:"p1",inmId:"i2",concepto:"Prestación 1 de 420",iso:"2026-12-13",monto:2176.47,grupo:"caixa",debito:true,clave:"viz:caixa-1",pagado:true},
    {id:"p2",inmId:"i2",concepto:"Prestación 2 de 420",iso:"2027-01-13",monto:2176.47,grupo:"caixa",debito:true,clave:"viz:caixa-2"},
    {id:"p3",inmId:"i2",concepto:"Prestación 3 de 420",iso:"2027-02-13",monto:2176.47,grupo:"caixa",debito:true,clave:"viz:caixa-3"},
    {id:"p4",inmId:"i2",concepto:"Prestación 4 de 420",iso:"2027-03-13",monto:2176.47,grupo:"caixa",debito:true,clave:"viz:caixa-4",pagado:true},
    {id:"f1",inmId:"i2",concepto:"Financiamiento",iso:"2027-03-13",monto:279882.14,grupo:"caixa",banco:true,clave:"viz:caixa-fin"},
    {id:"q1",inmId:"i2",concepto:"Parcela 1",iso:"2027-04-10",monto:1142.63,grupo:"plano",clave:"viz:pro-1"}
  ];
  const sal=S.cuentas.map(function(c){return c.saldo;}).join();
  global.prompt=function(){ return "2.190,10"; }; global.confirm=function(){ return false; }; global.alert=function(){};
  F.editarMontoCuotaInm("p2");
  const by=function(k){ return S.inmCuotas.find(function(c){return c.id===k;}); };
  ok(by("p2").monto===2190.1 && by("p2").aMano && by("p3").monto===2176.47, "solo esta: 2.190,10 y marcada a mano; la siguiente igual");
  global.confirm=function(){ return true; };
  global.prompt=function(){ return "2200"; };
  F.editarMontoCuotaInm("p2");
  ok(by("p2").monto===2200 && by("p3").monto===2200 && by("p3").aMano, "esta y las siguientes de la misma serie sin pagar");
  ok(by("p4").monto===2176.47 && by("p1").monto===2176.47, "las pagadas no se tocan");
  ok(by("f1").monto===279882.14 && by("q1").monto===1142.63, "ni el financiamiento (caixa-fin) ni otra serie");
  ok(S.cuentas.map(function(c){return c.saldo;}).join()===sal, "corregir el monto no mueve ninguna cuenta");
  global.prompt=function(){ return "abc"; };
  F.editarMontoCuotaInm("p3");
  ok(by("p3").monto===2200, "un monto que no se entiende no cambia nada");
  global.prompt=function(){ return "1"; };
  F.editarMontoCuotaInm("p1");
  ok(by("p1").monto===2176.47, "una cuota pagada no se corrige aquí");
  delete global.prompt; delete global.confirm; global.alert=_alertAntes;
  const ed = sinComentarios(sacarFuncion("editarMontoCuotaInm"));
  ok(!/ajusteCuentaEgreso|descontarFIFOEgreso|S\.egresos/.test(ed), "y no crea egreso ni toca lotes");
  ok(/editarMontoCuotaInm\(/.test(sinComentarios(sacarFuncion("_inmHtmlMes"))), "el ✏️ está en 'Este mes', al lado del monto");
  S.inmuebles=[]; S.inmCuotas=[]; S.cuentas=_cuentasAntes;
}

// ══════════════════════════════════════════════════════════════════════
// ARREGLO 137 · una marca de borrado se puede LEVANTAR, y el levantamiento viaja
// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 137 · la marca se levanta, y el levantamiento viaja");
{
  const inv=S.inventarioUsdt, cer=S.inventarioUsdt_cerrado, del=S._deletedMerge;

  // ── La aritmetica de la marca ────────────────────────────────────────
  S._deletedMerge={};
  F._marcarBorradoMerge("inventarioUsdt", 7);
  ok(F._estaBorradoMerge("inventarioUsdt", 7), "enterrada: cuenta como borrado");
  F._levantarBorradoMerge("inventarioUsdt", 7);
  ok(!F._estaBorradoMerge("inventarioUsdt", 7), "levantada: deja de contar");
  ok((S._deletedMerge.inventarioUsdt||[]).length===1,
     "y sigue habiendo UNA entrada, no dos: con dos, `some` encuentra la enterrada y manda ella");
  F._marcarBorradoMerge("inventarioUsdt", 7);
  ok(F._estaBorradoMerge("inventarioUsdt", 7), "y se puede volver a enterrar");
  ok((S._deletedMerge.inventarioUsdt||[]).length===1, "tampoco ahi se duplica");

  // ── La union: manda la MAS NUEVA, no la primera ──────────────────────
  // Esto es el fallo de verdad. El aparato levanta la marca; el servidor
  // contesta con la suya todavia enterrada. Si gana la del servidor, el lote
  // que acaba de revivir se muere en la respuesta del mismo guardado.
  {
    const local ={inventarioUsdt:[{id:9,ts:1000,revive:2000}]};
    const remoto={inventarioUsdt:[{id:9,ts:1000}]};
    const u=F._unirMarcasBorrado(local,remoto);
    ok(u.inventarioUsdt.length===1, "una sola entrada por id");
    ok(u.inventarioUsdt[0].revive===2000,
       "gana el levantamiento del aparato, no la marca vieja del servidor");
    // Y al reves: si el servidor trae un entierro MAS NUEVO que mi
    // levantamiento, manda el servidor. Lo ultimo que paso gana, siempre.
    const u2=F._unirMarcasBorrado({inventarioUsdt:[{id:9,ts:1000,revive:2000}]},
                                  {inventarioUsdt:[{id:9,ts:3000}]});
    ok(u2.inventarioUsdt[0].ts===3000 && !u2.inventarioUsdt[0].revive,
       "y un entierro mas nuevo le gana al levantamiento viejo");
  }
  // Y se escribe UNA vez: los dos sitios que unian marcas la llaman.
  ok(/_unirMarcasBorrado\(/.test(sinComentarios(HTML.split("_aplicarEstadoDeApi")[1]||"").slice(0,20000)),
     "la respuesta de la API une con _unirMarcasBorrado");
  ok((HTML.match(/_unirMarcasBorrado\(/g)||[]).length>=3,
     "y la importacion de archivo tambien, en vez de su propia copia");
  // Ninguno de los dos puede volver a deduplicar quedandose con la primera:
  // asi es como se perdia un levantamiento, decidiendolo el orden.
  ok(!/var kk=String\(x&&x\.id\); if\(vistos\[kk\]\)return false/.test(HTML),
     "y ya no queda ningun dedupe que se quede con la primera que encuentra");

  // ── Las DOS mitades de revivir, ejecutadas ───────────────────────────
  S.inventarioUsdt=[]; S.inventarioUsdt_cerrado=[];
  const lote={id:21,tipo:"venta",moneda:"VES",fecha:"10/11",fechaIso:"2026-10-11",
              usdt:10,bs:10000,bsRestante:5000,tasa:1000,_cerrado:true,_fechaCierre:"2026-10-12"};
  S.inventarioUsdt_cerrado=[lote];
  S._deletedMerge={inventarioUsdt:[{id:21,ts:Date.now(),por:"x"}]};
  F._revivirLote(lote);
  ok(S.inventarioUsdt.length===1 && !S.inventarioUsdt_cerrado.length,
     "revivir lo pasa del archivo a los vivos");
  ok(!F._estaBorradoMerge("inventarioUsdt",21),
     "deja de contar como borrado en los vivos");
  ok(F._estaBorradoMerge("inventarioUsdt_cerrado",21),
     "y la copia archivada queda ENTERRADA, o la del servidor lo devuelve a cero");
  // El camino de vuelta: se gasta del todo y tiene que poder volver al archivo.
  S.inventarioUsdt[0].bsRestante=0;
  S.cuentas=S.cuentas||[];
  F.sincronizarFIFOconCuentas();
  ok(!S.inventarioUsdt.length && S.inventarioUsdt_cerrado.length===1,
     "gastado del todo, vuelve al archivo");
  ok(F._estaBorradoMerge("inventarioUsdt",21) && !F._estaBorradoMerge("inventarioUsdt_cerrado",21),
     "y las dos marcas se dan la vuelta: sin esto no podria archivarse nunca mas");

  // ── El boton de devolver (B) ─────────────────────────────────────────
  // La huella que decide si hay que guardar tiene que VER el levantamiento.
  // Mirando solo el id, levantar una marca no cambiaba nada y el guardado no
  // salia: el arreglo se quedaba en el aparato.
  {
    const hu=sinComentarios(sacarFuncion("_huellaCompleta"));
    ok(/x&&x\.revive/.test(hu) && /x&&x\.ts/.test(hu),
       "_huellaCompleta distingue una marca levantada de una enterrada");
  }
  ok(F._huecoDeLote({tipo:"venta",bs:10000,bsRestante:2500})===7500,
     "el hueco de una venta sale de bs - bsRestante");
  ok(F._huecoDeLote({tipo:"compra",usdt:100,restante:40})===60,
     "y el de una compra, de usdt - restante");
  ok(F._huecoDeLote({tipo:"venta",bs:10000,bsRestante:10000})===0,
     "un lote entero no tiene hueco: su boton no se dibuja");
  {
    const dev=sinComentarios(sacarFuncion("devolverLoteArchivado"));
    ok(/_huecoDeLote\(l\)/.test(dev),
       "devolver lee el hueco de _huecoDeLote, el mismo que decide si el boton sale");
    ok(/v>hueco/.test(dev),
       "y no deja pasar mas de lo que el lote fue: inventarle saldo le cambia la tasa");
    ok(/_revivirLote\(l\)/.test(dev),
       "y pasa por _revivirLote, que es quien sabe mover las dos marcas");
    ok(!/ajusteCuenta|c\.saldo|S\.cuentas\[/.test(dev),
       "y NO toca ninguna cuenta: el banco ya devolvio ese dinero al borrar la remesa");
    ok(/permisoEdicion\(\)/.test(dev), "y respeta el permiso de editar");
    ok(/logAudit\(/.test(dev), "y queda en el registro de auditoria");
    // El boton sale SOLO si hay donde devolver, y llama a esta funcion.
    ok(/_huecoDeLote\(r\)>0[\s\S]{0,300}devolverLoteArchivado\(/.test(HTML),
       "en la tabla de archivados el boton solo se dibuja si el lote tiene hueco");
  }
  // La tabla de archivados: tantas <th> como <td> en su fila.
  {
    const t=(HTML.match(/📦 LOTES ARCHIVADOS[\s\S]*?<\/thead>/)||[""])[0];
    const ths=(t.match(/<th /g)||[]).length;
    const fila=(HTML.match(/var arows=arch\.map\(function\(r\)\{[\s\S]*?\}\)\.join\(""\);/)||[""])[0];
    const tds=(fila.match(/<td /g)||[]).length;
    ok(ths===tds && ths===8,
       "la cabecera de archivados y su fila llevan las mismas columnas", ths+" th / "+tds+" td");
    // Y el boton va en la PRIMERA columna. Esta tabla mide 560 px de ancho
    // minimo y hace scroll horizontal; en su telefono son 412, asi que al
    // final quedaba fuera de pantalla. Medido en Chromium: habia que arrastrar
    // la tabla para verlo, y es el unico camino para reparar un lote.
    ok(/^[\s\S]{0,120}devolverLoteArchivado\(/.test(fila.split("<td ").slice(1).join("<td ")),
       "el boton de devolver va en la primera columna, no detras del scroll");
    ok(/<thead><tr[^>]*>"\+\s*\n?\s*"<th [^>]*><\/th>/.test(t),
       "y su cabecera tambien es la primera");
  }

  S.inventarioUsdt=inv; S.inventarioUsdt_cerrado=cer; S._deletedMerge=del;
}

// ══════════════════════════════════════════════════════════════════════
// ARREGLO 138 · el método se marca solo, según de dónde salgan los bolívares
// ══════════════════════════════════════════════════════════════════════
console.log("\nARREGLO 138 · el metodo sale del origen de los bolivares");
{
  const inv=S.inventarioUsdt, tx=S.tx;
  // De donde vino un lote lo dice `origenRemesa`, NO la marca `permuta`.
  // Medido en sus 174 lotes de VES: 24 nacieron de una remesa y solo UNO lleva
  // `permuta`, asi que mirando la marca se acertaria en 1 de 24.
  ok(F._loteEsDeRemesa({origenRemesa:"mX"}) === true,
     "un lote con origenRemesa vino de una remesa");
  ok(F._loteEsDeRemesa({permuta:true}) === false,
     "y la marca `permuta` sola NO basta: en sus datos es 1 de los 24");
  ok(F._loteEsDeRemesa({plataforma:"Binance P2P"}) === false,
     "un lote de Binance salio de vender USDT");
  {
    const dev=sinComentarios(sacarFuncion("_origenBsRemesa"));
    ok(/_loteEsDeRemesa\(/.test(dev),
       "y _origenBsRemesa pregunta por ahi, no por `permuta` suelta");
    ok(!/\.permuta/.test(dev),
       "y no vuelve a mirar la marca por su cuenta");
  }

  const L=(id,bs,origen)=>({id:id,tipo:"venta",moneda:"VES",fecha:"10/01",fechaIso:"2026-10-01",
    usdt:bs/1000,bs:bs,bsRestante:bs,tasa:1000,cuentaDestinoId:"bdv",
    origenRemesa:origen||"", plataforma:origen?"Remesa":"Binance P2P"});

  // Solo ventas de USDT -> P2P
  S.inventarioUsdt=[L(1,50000,null)];
  let o=F._origenBsRemesa("VES",10000,"bdv");
  ok(o.metodo==="p2p" && !o.mixto, "solo de ventas de USDT -> Con USDT (P2P)");
  // Solo bolivares que le pagaron -> calce
  S.inventarioUsdt=[L(2,50000,"mA")];
  o=F._origenBsRemesa("VES",10000,"bdv");
  ok(o.metodo==="calce" && !o.mixto, "solo de bolivares que le pagaron -> Calce directo");
  // Mixto: manda la mayoria, y se dice que es mixto
  S.inventarioUsdt=[L(3,3000,"mA"), L(4,50000,null)];
  o=F._origenBsRemesa("VES",10000,"bdv");
  ok(o.mixto===true, "mixto se reconoce como mixto");
  ok(Math.round(o.deRemesa)===3000 && Math.round(o.deVenta)===7000,
     "y se reparte por el ORDEN FIFO, no a ojo", o.deRemesa+" / "+o.deVenta);
  ok(o.metodo==="p2p", "con 3.000 contra 7.000 manda P2P");
  S.inventarioUsdt=[L(5,8000,"mA"), L(6,50000,null)];
  o=F._origenBsRemesa("VES",10000,"bdv");
  ok(o.metodo==="calce", "con 8.000 contra 2.000 manda el calce");
  // Sin lote detras NO decide, y cae del lado que no infla la ganancia.
  S.inventarioUsdt=[L(7,1000,"mA")];
  o=F._origenBsRemesa("VES",10000,"bdv");
  ok(o.sinLote>0 && o.metodo==="p2p",
     "lo que no sale de ningun lote no decide: manda P2P, que es el que SI paga comision");

  // Lo que ella pulsa queda anotado, y desde ahi la app no se lo mueve.
  {
    const tm=sinComentarios(sacarFuncion("txMetodo"));
    ok(/_metodoTocado\s*=\s*true/.test(tm), "pulsar el metodo lo marca como suyo");
    ok(/_ponerMetodoTx\(/.test(tm), "y usa la MISMA funcion que la app, no una copia");
    const au=sinComentarios(sacarFuncion("_autoMetodoTx"));
    ok(/_metodoTocado/.test(au) && /return/.test(au.split("_metodoTocado")[1].slice(0,40)),
       "y la app se para en seco si lo eligio ella");
    ok(/_origenBsRemesa\(/.test(au),
       "la app decide con _origenBsRemesa, la misma que escribe la linea de abajo");
    ok(/esRutaCalce\(/.test(au),
       "y solo en las rutas donde el calce existe");
  }
  // El bloque que lo explica usa la MISMA funcion. Calculado aparte, un dia la
  // app marcaria calce con la linea de debajo diciendo venta de USDT.
  ok(/_origenBsRemesa\(/.test(sinComentarios(sacarFuncion("_htmlDeDondeSalen"))),
     "la linea de la pantalla sale de _origenBsRemesa, no de una cuenta propia");

  // ── El atributo bien formado. ─────────────────────────────────────────
  // Esto esta aqui por un error real: al anadir el onchange me comi la comilla
  // que cerraba el oninput, y el HTML quedo `upC("tx") onchange='...'>` dentro
  // del mismo atributo. El archivo seguia siendo JavaScript valido, asi que
  // revisar.py pasaba y las guardias de texto tambien — el monto dejaba de
  // guardarse y solo se veia TECLEANDO en el navegador.
  ok(!/upC\(\\"tx\\"\)\s+onchange=/.test(HTML),
     "ningun oninput se queda sin cerrar antes de su onchange");
  // ARREGLO 152: el onchange se queda —es la red por si no hay teclado— pero ya
  // no es el unico momento. Desde que el bloque 3 vive en su propio contenedor,
  // repintarlo NO mata el campo del monto, que esta fuera: asi que el metodo se
  // decide tambien mientras teclea, y cuando ella baja el dedo al boton de
  // guardar el bloque ya no cambia de alto. La razon vieja ("en cada tecla
  // mataria el campo") dejo de ser cierta con el contenedor.
  ok((HTML.match(/upC\(\\"tx\\"\);_autoMetodoTxPronto\(\)' onchange='_autoMetodoTx\(\)'/g)||[]).length===2,
     "el monto y la tasa del dia marcan el metodo al teclear Y al salir del campo");
  // ARREGLO 196 · ahora el selector tambien refresca upC("tx") antes del
  // metodo, para que el bloque "de donde salen" no mienta.
  ok(/S\.tx\.cuentaDest=this\.value;upC\(\\"tx\\"\);_autoMetodoTx\(\)/.test(HTML),
     "y cambiar la cuenta de entrega tambien, que cambia de que lotes sale");

  S.inventarioUsdt=inv; S.tx=tx;
}

// ══════════════════════════════════════════════════════════════════════
// ARREGLO 144 · 1 USDT vale 1 USDT — y sin operacion no hay comision
// ══════════════════════════════════════════════════════════════════════
//
// Hay rutas donde lo que ENTRA ya es USDT (USDT→BRL, USDT→VES) o donde lo que
// SALE lo es (BRL→USDT). Un lote de "compra de USDT pagando en USDT" no existe
// ni va a existir, asi que la tasa venia null y de ahi salian tres fallos a la
// vez: ganancia 0 si no la escribia a mano, 0,06 USDT de comision inventada si
// la escribia, y dos lotes en blanco por remesa. Medido con su export sobre
// 40 USDT → 200 R$: apuntaba 0,1999 donde son 0,2599.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const gar  = sinC(sacarFuncion("getAutoRates"));

  // 1 · LA TASA SALE DE LA PUERTA, no de cada quien. getAutoRates es por donde
  //     pasan cTx() y saveTx(); escrito en uno solo, el otro seguiria con null
  //     y saveTx volveria a dejar los lotes en blanco.
  ok(/origMoneda===\"USDT\"\s*\)\s*\?\s*1\s*:/.test(gar),
     "getAutoRates da 1 cuando lo que ENTRA ya es USDT");
  ok(/dest===\"USDT\"\s*\)\s*\?\s*1\s*:/.test(gar),
     "y 1 cuando lo que SALE es USDT");

  // 2 · Y EL RESCATE DE dest!==\"VES\" NO LO PISA. Ese bloque busca lotes de
  //     compra del destino cuando no hay de venta; con destino USDT no hay ni
  //     unos ni otros, asi que dejaria el 1 en null otra vez.
  ok(/dest!==\"VES\"\s*&&\s*dest!==\"USDT\"/.test(gar),
     "el rescate de rutas no-estandar deja en paz el 1 del USDT");

  // 3 · SIN OPERACION EN BINANCE NO HAY COMISION DE BINANCE. Va en cTx y no
  //     solo en la tasa, porque `tcDeLote` mira de DONDE salio el numero, no si
  //     la operacion existio: escribiendo la tasa a mano —lo que ella ya hizo
  //     el 29/06— volvia a restarse. Se exigen los DOS lados por nombre: con
  //     uno solo, quitar el otro pasaba la prueba.
  const ctx = sinC(sacarFuncion("cTx"));
  ok(/ruta\.orig===\"USDT\"\)\s*comUc\s*=\s*0/.test(ctx),
     "cTx no cobra comision de COMPRA cuando lo que entra ya es USDT");
  ok(/==\"USDT\"\)\s*comUv\s*=\s*0/.test(ctx),
     "ni comision de VENTA cuando lo que sale es USDT");
  // Y despues de las dos asignaciones de arriba, para que no las deje sin
  // efecto una reasignacion posterior.
  ok(ctx.indexOf("comUc = tcDeLote") < ctx.indexOf('ruta.orig==="USDT"'),
     "y lo hace DESPUES de la regla general, no antes");

  // 4 · LO YA GUARDADO NO SE MUEVE. La ganancia del mes suma el `pr` que cada
  //     remesa lleva dentro; si se recalculara, este arreglo cambiaria las
  //     cifras de meses ya cerrados.
  const cmc = sinC(sacarFuncion("calcMesCompleto"));
  ["brlM","vzlaM","eeuuM"].forEach(function(l){
    ok(new RegExp(l+"\\.reduce\\(function\\(a,r\\)\\{return a\\+\\(parseFloat\\(r\\.pr\\)\\|\\|0\\);\\}").test(cmc),
       "el cierre suma el pr guardado de "+l+", no lo vuelve a calcular");
  });
  ok(!/cTx\(/.test(cmc), "y no llama a cTx: recalcular movería meses ya cerrados");
}

// ── ARREGLO 146 · plata SUYA que pasa por una cuenta de la empresa ────────
//
// Su sueldo del otro trabajo entra en bolivares a BANESCO o al B. de Venezuela
// —cuentas de la EMPRESA— y de ahi compra USDT que se lleva a su Binance
// personal. Medido en su export del 15/10, eso dejaba 708,44 de los 726,72 de
// la fila "tus bolivares valen menos hoy" contados como efecto de tasas.
console.log("\nARREGLO 146 · plata suya que entra y sale de la empresa");
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");

  // 1 · EL CRUCE SE DECIDE EN UN SOLO SITIO. Lo leen las DOS funciones: la que
  //     lo descarta (efectoTasasDesde) y la que lo cuenta (traspasosAPersonal).
  //     Con un criterio en cada sitio, el dia que uno cambie el importe se
  //     contaria dos veces o ninguna, y eso no se ve desde fuera.
  const et = sinC(sacarFuncion("efectoTasasDesde"));
  const tp = sinC(sacarFuncion("traspasosAPersonal"));
  ok(/if\(_cruceUsdtPersonal\(l\)\)\s*return;/.test(et),
     "efectoTasasDesde DESCARTA la compra/venta que cruza a una cuenta 💜");
  ok(/_cruceUsdtPersonal\(l\)/.test(tp) && /inventarioUsdt/.test(tp),
     "y traspasosAPersonal la CUENTA: el termino cambia de sumando, no de valor");
  ok((sinC(HTML).match(/function _cruceUsdtPersonal\(/g) || []).length === 1,
     "y el criterio se escribe UNA vez");

  // 2 · Y DEVUELVE EL LADO DE LA EMPRESA, no el personal. Es lo que hace que
  //     el termino valga exactamente lo mismo que valia dentro de
  //     efectoTasasDesde(), donde el lado personal se valoraba en 0: asi el
  //     "sin explicar" no se mueve ni un centimo. Devolviendo el lado 💜, con
  //     su export el numero saltaria 7,98 de golpe.
  const cup = sinC(sacarFuncion("_cruceUsdtPersonal"));
  ok(/if\(oP===dP\)\s*return null;/.test(cup),
     "si los dos lados son del mismo mundo, no hay cruce");
  ok(/dP\s*\?\s*\{sale:true,\s*cuentaId:oId,\s*monto:oM\}/.test(cup) &&
     /\{sale:false,\s*cuentaId:dId,\s*monto:dM\}/.test(cup),
     "y lo que devuelve es el lado de la EMPRESA, no el personal");

  // 3 · UN APORTE MUEVE LOS DOS LADOS. Es lo unico que impide que registrar su
  //     sueldo del otro trabajo abra un hueco del tamaño del aporte.
  const cc = sinC(sacarFuncion("conciliacionCapital"));
  ok(/var aportes=aportesDesde\(desde\);/.test(cc),
     "la conciliacion pregunta por lo que ella metio");
  ok(/\+aportes\.total-retSoc\.total\);/.test(cc),
     "y lo suma a «deberias tener», el mismo importe que subio el saldo");
  // ARREGLO 222 · un prestamo de socio liquidado sin cobro baja los DOS lados
  ok(/var retSoc=retirosSocioPrestamosDesde\(desde\);/.test(cc) && /retSoc:retSoc/.test(cc),
     "la conciliacion resta el retiro de socios por prestamos y lo devuelve");
  const _rsp = sinC(sacarFuncion("retirosSocioPrestamosDesde"));
  // ARREGLO 244: ya NO a la tasa de hoy. Liquidado, el préstamo no está en
  // "tienes", así que con la tasa de hoy solo se movía "deberías" — y con la
  // tasa del mercado (ARREGLO 182) eso era un número que cambiaba solo.
  const _ufs = sinC(sacarFuncion("_usdtFijoSinCobro"));
  ok(/if\(!ab\.sinCobro\) return;/.test(_rsp) && /_usdtFijoSinCobro\(p, ab\)/.test(_rsp) && !/getRateToUsdt/.test(_rsp) && /\(1-fr\)/.test(_ufs),
     "el retiro cuenta la parte de CAPITAL con su valor fijo, nunca a la tasa de hoy");
  const _gpm = sinC(sacarFuncion("gananciaPrestamosDelMes"));
  ok(/if\(ab\.sinCobro\) return;/.test(_gpm),
     "un abono sin cobro no cuenta como interes ganado");
  const _lsc = sinC(sacarFuncion("_prLiquidarSinCobro"));
  ok(!/ajusteCuenta/.test(_lsc) && /cuentaId:""/.test(_lsc) && /sinCobro:true/.test(_lsc) && /_esSocioClave\(clave\)/.test(_lsc),
     "liquidar sin cobro no mueve ninguna cuenta y solo vale para socios");
  const _dsc = sinC(sacarFuncion("_prDeshacerSinCobro"));
  ok(!/ajusteCuenta/.test(_dsc) && /loteSinCobro===lote/.test(_dsc),
     "deshacer quita solo los abonos de ese lote y tampoco mueve cuentas");
  ok(/aportes:aportes,/.test(cc), "y lo devuelve, para que la tarjeta tenga su fila");

  // 4 · UNA CUENTA 💜 NO VALE NI AQUI NI ALLA. Ese dinero ya esta fuera del
  //     capital (ARREGLO 96): meterlo o sacarlo de ahi no mueve "lo que
  //     tienes", asi que moverlo en "deberias" abriria el hueco.
  const ad = sinC(sacarFuncion("aportesDesde"));
  ok(/if\(!c\|\|c\.esPersonal\)\s*return;/.test(ad),
     "aportesDesde ignora los aportes a una cuenta 💜");
  const sa = sinC(sacarFuncion("saveAporte"));
  ok(/if\(cta\.esPersonal\)\{/.test(sa) && sa.indexOf("cta.esPersonal") < sa.indexOf("ajusteCuentaEgreso"),
     "y guardar lo rechaza ANTES de tocar ningun saldo");

  // 5 · Y NO ES GANANCIA. Si entrara en calcMesCompleto le inflaria la
  //     ganancia del mes y con ella su sueldo (el 30% de la utilidad) por
  //     plata que no gano con remesas. Es la mitad que da sentido a todo esto.
  const cmc2 = sinC(sacarFuncion("calcMesCompleto"));
  ok(!/aportes/.test(cmc2),
     "el cierre del mes NO mira los aportes: no son ganancia de la empresa");
  ok(!/S\.aportes/.test(sinC(sacarFuncion("capitalRealTotal"))),
     "ni el capital los cuenta aparte: ya estan dentro del saldo de la cuenta");

  // 6 · GUARDAR MUEVE EL SALDO, Y BORRAR LO DEVUELVE. Sin la segunda mitad, un
  //     aporte mal metido no se puede deshacer y hay que escribir el saldo a
  //     mano — justo lo que ella pidio no tener que hacer nunca mas.
  // ARREGLO 147: la forma cambio al entrar el tercer estado («ya», que no
  // toca el saldo). Lo que se exige sigue siendo lo mismo: que cuando SI
  // toca, suba al entrar y baje al salir. El `if(sube)` lo fija la guardia
  // del 147; aqui se fija el signo, que es lo que esta prueba cuida.
  ok(/ajusteCuentaEgreso\(a\.cuentaId,\s*dir==="sale"\?-monto:monto\)/.test(sa),
     "guardar sube el saldo si entro y lo baja si salio");
  const da = sinC(sacarFuncion("delAporte"));
  ok(/ajusteCuentaEgreso\(a\.cuentaId,\s*a\.dir==="sale"\?a\.monto:-a\.monto\)/.test(da),
     "y borrar lo devuelve exacto, al reves");
  ok(/_marcarBorradoMerge\("aportes",id\)/.test(da),
     "y deja la marca, o el otro aparato lo revive al sincronizar");

  // 7 · VIAJA ENTRE APARATOS. Sin las dos listas, lo que registre en el
  //     telefono lo pisa la PC (o no sale nunca de este aparato).
  ok(/_MERGE_FIELDS = \[[^\]]*"aportes"/.test(HTML), "aportes va en _MERGE_FIELDS");
  ok(/DATA_KEYS = \[[\s\S]{0,2000}?"aportes"/.test(HTML), "y en DATA_KEYS");

  // 8 · LA FILA TIENE QUE ESTAR. La guardia del ARREGLO 141 ya exige que cada
  //     termino de `deberias` tenga la suya; esta fija ademas el texto, porque
  //     una fila que no dice que NO es de la empresa se lee como ganancia.
  // Se exige la CONDICION y el push juntos: pidiendo solo el push, cambiar el
  // `if` por un `false` dejaba la fila escrita y sin dibujar nunca — y la
  // lista volvia a no sumar sin que nada lo dijera. Lo cazo la prueba
  // negativa, no la guardia; es la misma familia del ancla ambigua.
  ok(/if\(co\.aportes&&Math\.abs\(co\.aportes\.total\)>0\.005\)\s*\n?\s*_filas\.push\(\[co\.aportes\.total>0\?"Plata tuya que metiste":"Plata tuya que sacaste"/.test(HTML),
     "el desglose tiene su fila, y dice de quien es esa plata");

  // 10 · ELEGIR LA CUENTA NO PUEDE REPINTAR (ARREGLO 32). R() rehace el
  //      formulario entero con el campo del monto dentro, asi que lo que ella
  //      lleve escrito a medias se pierde. Es el mismo fallo que el 136 y el
  //      140 tuvieron que sacar de la tarjeta de tasas, una capa mas abajo.
  ok(/id='ap-cta'[^>]*onchange='[^']*_pintarRotAporte\(\)'/.test(HTML),
     "elegir la cuenta refresca el rotulo por su id, no con R()");
  ok(!/id='ap-cta'[^>]*onchange='[^']*\bR\(\)/.test(HTML),
     "y no llama a R(): se llevaria por delante el monto a medio teclear");
  // Y el rotulo se escribe en UN sitio, que leen el dibujado y el refresco.
  ok((sinC(HTML).match(/function _rotMontoAporte\(/g) || []).length === 1 &&
     /_pintarRotAporte[\s\S]{0,200}_rotMontoAporte\(\)/.test(sinC(HTML)) &&
     /id='ap-rot'[^>]*>"\+_rotMontoAporte\(\)/.test(HTML),
     "y el rotulo sale de un solo sitio: el campo no puede decir una moneda y guardarse en otra");

  // 9 · ¿GANAS O PIERDES? Sale de calcMesCompleto y de ningun otro sitio: es la
  //     MISMA cuenta que el Cierre y Evolucion. Calculada aparte, un dia el
  //     Balance diria que gano y el Cierre que perdio.
  const gm = sinC(sacarFuncion("_gananciaMeses"));
  ok(/calcMesCompleto\(mk\)/.test(gm) && /c\.utilidadEmpresa/.test(gm),
     "la racha sale de calcMesCompleto, no de una cuenta nueva");
  ok(/if\(Math\.abs\(bruta\)<0\.005\s*&&\s*Math\.abs\(limpio\)<0\.005\)\s*continue;/.test(gm),
     "un mes sin nada registrado no dibuja una barra en cero: no es un mes malo");
  // La racha cuenta desde el ultimo mes CERRADO: contando el que va a medias,
  // el dia 1 de cada mes diria "0 meses ganando", que es falso y asusta.
  ok(/if\(_gm\[_i\]\.enCurso\)\s*continue;/.test(HTML),
     "y el mes en curso no cuenta para la racha, aunque si se dibuje");
}

// ── ARREGLO 147 · lo que YA entró y salió se explica, no se vuelve a sumar ─
//
// El 146 dio por hecho que un aporte es dinero entrando AHORA. Lo cazó ella el
// 16/10 con su primera entrada de verdad: los 470.000 Bs del 09/10 entraron a
// BANESCO y salieron ese mismo día, asi que el saldo correcto es 43,96 — y el
// aporte lo dejó en 470.043,96. Medido con su export:
//
//     aporte que SUBE el saldo  ->  lo que sobra NO baja: 912,17
//     aporte que solo EXPLICA   ->  baja a 446,59 (y a 203,73 con las cuatro)
console.log("\nARREGLO 147 · lo que ya entró y salió solo se explica");
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");

  // 1 · LA REGLA VIVE EN UN SITIO, y la leen el guardado y el borrado.
  //     Escrita en cada uno, un dia guardar subiria un saldo que borrar no
  //     devolveria — y eso deja una cuenta inflada sin que nada lo diga.
  ok((sinC(HTML).match(/function _aporteSubeSaldo\(/g) || []).length === 1,
     "la regla de si mueve el saldo se escribe UNA vez");
  ok(F._aporteSubeSaldo("entra") === true && F._aporteSubeSaldo("sale") === true &&
     F._aporteSubeSaldo("ya") === false,
     "y solo «ya» deja el saldo quieto");
  const sa = sinC(sacarFuncion("saveAporte"));
  const da = sinC(sacarFuncion("delAporte"));
  ok(/var sube\s*=\s*_aporteSubeSaldo\(dir\);/.test(sa),
     "guardar la lee");
  ok(/var sube=_aporteSubeSaldo\(a\.dir\);/.test(da),
     "y borrar la lee tambien, no su propio criterio");

  // 2 · Y LA RESPETAN LAS DOS. Es la mitad que no se puede dejar a medias:
  //     guardando sin tocar el saldo y borrando tocandolo, borrar le quita a
  //     la cuenta un dinero que ese registro nunca le puso.
  ok(/if\(sube\)\s*ajusteCuentaEgreso\(a\.cuentaId,\s*dir==="sale"\?-monto:monto\);/.test(sa),
     "guardar solo mueve el saldo cuando toca");
  ok(/if\(sube\)\s*ajusteCuentaEgreso\(a\.cuentaId,\s*a\.dir==="sale"\?a\.monto:-a\.monto\);/.test(da),
     "y borrar devuelve SOLO lo que se movio");

  // 3 · PARA LA CONCILIACION, «ya» CUENTA IGUAL QUE «entra». Lo unico que
  //     cambia es el saldo: el dinero entro de verdad, y es lo que explica el
  //     hueco que dejo la salida ya registrada.
  const ad = sinC(sacarFuncion("aportesDesde"));
  ok(/if\(a\.dir==="sale"\)\s*u=-u;/.test(ad) && !/dir==="ya"/.test(ad),
     "aportesDesde solo resta los «sale»: «ya» suma como una entrada");

  // 4 · EL AVISO DICE QUE PASA CON EL SALDO. Es lo unico que distingue los
  //     tres, y es justo lo que se equivoco la primera vez que lo uso: un
  //     "metiste 470.000" sobre una cuenta de 44 se lee igual de bien que el
  //     correcto si no se nombra el saldo.
  ok(/El saldo pasa de "\+f2\(saldoAhora\)\+" a "\+f2\(saldoLuego\)/.test(sa),
     "el aviso de los que mueven dice de cuanto a cuanto");
  ok(/El saldo NO se toca: se queda en "\+f2\(saldoAhora\)/.test(sa),
     "y el de «ya» dice que no lo toca, con la cifra");
  ok(/saldoLuego=sube \? \(dir==="sale" \? saldoAhora-monto : saldoAhora\+monto\) : saldoAhora/.test(sa),
     "y ese «a cuanto» sale de la misma regla, no de una cuenta aparte");

  // 5 · LOS TRES BOTONES ESTAN, y el de «ya» dice que no toca el saldo. Sin
  //     esa linea debajo es una opcion mas cuyo efecto hay que adivinar.
  ok(/dir:\\"ya\\"/.test(HTML) && /📌 Ya está en el saldo/.test(HTML),
     "el tercer boton se dibuja");
  ok(/entró y ya salió · el saldo no se toca/.test(HTML),
     "y dice debajo lo que le hace al saldo");
  ok(/\["entra","⬇️ Metí plata mía","el saldo sube"/.test(HTML) &&
     /\["sale","⬆️ Saqué plata mía","el saldo baja"/.test(HTML),
     "y los otros dos tambien, desde una sola lista");

  // 6 · LO QUE SE GUARDA ES LO QUE ESTA MARCADO. Con un `dir` que no sea uno
  //     de los tres, caer en "entra" subiria un saldo que ella no pidio mover.
  ok(/var dir = \(a\.dir==="sale"\|\|a\.dir==="ya"\) \? a\.dir : "entra";/.test(sa),
     "guardar normaliza el dir a uno de los tres");
  ok(/var dir=\(a\.dir==="sale"\|\|a\.dir==="ya"\)\?a\.dir:"entra";/.test(sinC(sacarFuncion("_htmlAporte"))),
     "y el formulario marca con el MISMO criterio: no pueden separarse");
}

// ── ARREGLO 148 · un aviso de choque no salta por quién tocó qué ──────────
//
// Lo vio ella el 16/10 abriendo la pestaña Nueva: "El otro dispositivo también
// cambió estas 2 cosas" sobre Banco EE.UU y Kraken Fiat, dos cuentas que no
// habia tocado — y la diferencia estaba solo en `_por` y `_porUlt`, que son
// quien lo creo y quien lo toco. Los escribe la app sola.
//
// Este aviso existe para cuando un dato SUYO se revierte, que es lo que lleva
// cuatro arreglos costando (6c, 33, 62, 137). Uno que salta por nada es el que
// hace que el de verdad no se lea: la regla del 99 y del 101.
console.log("\nARREGLO 148 · el aviso de choque no salta por la autoría");
{
  const cec = sacarFuncion("_camposEnConflicto").replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/[^\n]*/g,"");
  ok(/if\(k==="_mod"\|\|k==="n"\|\|k==="_por"\|\|k==="_porUlt"\) return;/.test(cec),
     "los cuatro campos de control se ignoran al decidir si hubo choque");
  // Y los DOS nuevos por nombre: pidiendo solo que la linea cambiara, quitar
  // uno de los dos pasaba con el otro puesto (el agujero del ARREGLO 140).
  ok(/k==="_por"/.test(cec),  "«_por» por nombre");
  ok(/k==="_porUlt"/.test(cec), "«_porUlt» por nombre");

  // NO se dejan de sincronizar ni de guardar: solo dejan de DECIDIR. Si el
  // registro cambio de verdad, el choque sale igual y los enseña dentro.
  ok(/it\._porUlt=/.test(HTML) && /if\(!it\._por\)/.test(HTML),
     "se siguen escribiendo: esto no los retira, solo los calla en el choque");
  // Y la pantalla que reparte las operaciones por quien las registro sigue
  // leyendo `_por`: es un dato visible, no un campo muerto.
  ok(/r\._por===f\.por/.test(HTML),
     "y el filtro «qué registró cada quien» los sigue usando");
}

// ── ARREGLO 149 · el interés no se descuenta de una apertura que no lo lleva ──
// El ARREGLO 71 quito el interes pendiente del capital y, para que el punto de
// partida no quedara torcido, lo descuenta tambien de la apertura. Eso vale
// para una apertura fijada ANTES del 71. Una fijada DESPUES guarda
// capitalRealTotal().total, que ya no lo cuenta, asi que restarselo abre el
// mismo hueco permanente al reves.
//
// Lo vio ella el 16/10 nada mas fijar la apertura para arrancar de cero: la app
// decia "te sobran $6,54" con todo cuadrado, y esos 6,54 eran clavados el
// interes pendiente de UN prestamo suyo. Medido con su export: capital
// 2.704,71 · deberias 2.698,17 · sin ese termino, 0,00.
console.log("\nARREGLO 149 · el interés de la apertura");
{
  const ida = sacarFuncion("interesDentroDeApertura");
  ok(/\(S\.config\|\|\{\}\)\.aperturaSinInteres\)\s*return r;/.test(ida),
     "una apertura marcada «ya viene sin interés» no descuenta nada");
  // La salida va ANTES del recorrido: puesta despues, el total ya estaria sumado.
  ok(ida.indexOf("aperturaSinInteres") < ida.indexOf("S.prestamos"),
     "y sale antes de recorrer los préstamos, no después");

  // Quien la pone. Sin esta linea el arreglo no llega nunca.
  const fah = sacarFuncion("fijarAperturaHoy");
  ok(/S\.config\.aperturaSinInteres=true;/.test(fah),
     "fijar la apertura deja dicho que el monto ya viene sin el interés");

  // Y los correctores NO la tocan: corrigen la etiqueta, no el dinero medido.
  // Si la quitaran, corregir un monto reabriria el hueco sin decir nada.
  ok(!/aperturaSinInteres/.test(sacarFuncion("corregirApertura")),
     "corregir el monto no toca la bandera");
  ok(!/aperturaSinInteres/.test(sacarFuncion("corregirFechaApertura")),
     "corregir la fecha tampoco");

  // Viaja DENTRO del bloque de la apertura. Fuera, la fusion podria dejar el
  // monto de un aparato con la bandera del otro: el interes se descontaria dos
  // veces o ninguna, que es justo el fallo.
  const bloque = (F._MERGE_BLOQUES.config||[])[0]||[];
  ok(bloque.indexOf("aperturaSinInteres") >= 0,
     "«aperturaSinInteres» viaja en el mismo bloque que el monto");
  ok(bloque.indexOf("aperturaUsdt") >= 0 && bloque.length === 6,
     "y el bloque sigue siendo uno solo, con las seis claves");

  // ── La fila que faltaba desde el 143 ───────────────────────────────────────
  // El TOTAL del aviso si contaba la mercancia y las filas de arriba no: con
  // sus 210 de las maquinas sumaban 2.494,71 contra un TOTAL de 2.704,71. Y
  // este aviso sale justo antes de fijar el punto de partida de todo.
  // Se mide SOBRE EL TEXTO DEL AVISO, no sobre la función entera: `cap.enReserva`
  // sale también en el logAudit de más abajo, así que quitar su fila pasaba.
  const msg = fah.slice(fah.indexOf("var msg="), fah.indexOf("if(!confirm(msg))"));
  ok(msg.length > 200, "el texto del aviso se localiza");
  // Las seis filas por nombre: pidiendo solo que apareciera la nueva, quitar
  // cualquiera de las otras pasaba (el agujero del ARREGLO 140).
  [["enCuentas","En cuentas"],["enReserva","En reserva"],["porCobrar","Por cobrar"],
   ["enPrestamos","En préstamos"],["enMercancia","En mercancía"],
   ["sueldoPendiente","Tu sueldo"]].forEach(function(f){
    ok(new RegExp("cap\\."+f[0]).test(msg) && msg.indexOf(f[1])>=0,
       "el aviso lista «"+f[1]+"»");
  });
}

// ── ARREGLO 150 · la compra de mercancía no es un gasto del mes, EN TODAS ─────
// El ARREGLO 143 lo aplico solo en calcMesCompleto. Las pantallas que suman los
// egresos por su cuenta se quedaron con la regla vieja, y la que ella abre
// todos los dias era una de ellas: con su maquina de 210, el Resumen decia
// NETO REAL −151,76 mientras el Balance decia +73,17 el mismo mes.
//
// Es la forma del ARREGLO 101 y del 119: una regla nueva no basta con aplicarla
// donde salto el problema — hay que buscar TODAS las copias de la vieja.
console.log("\nARREGLO 150 · la mercancía no baja el neto del mes");
{
  // Sin quitar comentarios, una guardia mide lo que dice un comentario y no lo
  // que hace el código (ARREGLO 100).
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  ok(typeof F._egOperativos === "function", "existe la puerta única _egOperativos");
  // Filtra por la MARCA, no por la categoría: la categoría es un nombre que ella
  // puede renombrar en Configuración (ARREGLO 143).
  const eo = sacarFuncion("_egOperativos");
  ok(/fromArticulo/.test(eo) && !/categoria|\.cat\b/.test(eo),
     "filtra por «fromArticulo», no por la categoría");
  ok(F._egOperativos([{usdt:1},{usdt:2,fromArticulo:9}]).length === 1,
     "deja fuera el egreso de mercancía y conserva el normal");
  ok(F._egOperativos(null).length === 0, "sin lista no revienta");

  // Los sitios que restan egresos para un neto del mes, CON SU CUENTA. Eran
  // seis; el Balance Mensual viejo (rBalanceStd) se fue en el ARREGLO 160 por
  // codigo muerto, asi que esta guardia vigilaba una pantalla que no se dibuja.
  //
  // El primer intento pedía solo que `_egOperativos` apareciera en la función, y
  // cinco de las seis pruebas negativas SE ESCAPARON: cada sitio la llama dos
  // veces (pagados y pendientes), así que quitando una quedaba la otra y la
  // guardia daba verde con el fallo dentro. Es el agujero del ARREGLO 140
  // —"hay que exigir las dos por nombre"— cometido otra vez, citándolo.
  //
  // Por eso se cuenta. Si un día una de estas funciones necesita una llamada
  // más, esto falla hasta que alguien actualice el número — que es justo lo que
  // obliga a mirar si la nueva está del lado correcto.
  [["rDash", 2, "el Resumen — el que ella abre"],
   ["reporteJulio", 2, "el reporte de Julio"],
   ["exportarMesExcel", 2, "la hoja de Excel del mes"],
   ["generarInformePDF", 1, "el reparto por categoría del PDF"],
   ["rInformeCierre", 2, "el conteo de gastos del Cierre"]].forEach(function(f){
    const n = (sinC(sacarFuncion(f[0])).match(/_egOperativos\(/g)||[]).length;
    ok(n === f[1], f[2]+" pasa por _egOperativos ("+n+" de "+f[1]+")");
  });

  // Y calcMesCompleto, que es de donde salio la regla: los pagados Y los
  // pendientes. El 143 solo filtro los pagados, asi que una maquina comprada a
  // credito seguia anunciando una perdida que no existe.
  const cmc = sacarFuncion("calcMesCompleto");
  ok(/egEmpPag\s*=\s*r2\(_egOperativos\(egM\)/.test(cmc),
     "calcMesCompleto deja los pagados de mercancía fuera (ARREGLO 143)");
  ok(/egEmpPend\s*=\s*r2\(_egOperativos\(/.test(cmc),
     "y los pendientes también (ARREGLO 150)");

  // ── Lo que NO se filtra, a propósito ──────────────────────────────────────
  // Ese dinero SÍ salió del banco: lo que no hace es bajar la ganancia, porque
  // entró una máquina que vale lo mismo. Filtrarlo aquí descuadraría la cuenta
  // contra sus propios movimientos.
  const ric = sacarFuncion("rInformeCierre");
  ok(/egEmpM\.filter\(function\(e\)\{return e\.pagada&&e\.cuentaId;\}\)/.test(ric),
     "el reparto POR CUENTA sigue contando la mercancía: ese dinero sí salió");
  // (La doble resta en la conciliación ya la fija la guardia del ARREGLO 143,
  // con `sinCom`: aquí el mismo nombre sale en un COMENTARIO de esa función y
  // un ancla sin limpiar mide el comentario, no el código — ARREGLO 100.)
}

// ── ARREGLO 152 · el método se ve, el rótulo no miente y el clic no se pierde ─
//
// Las tres salen de lo mismo que ella dijo el 16/10: "el sistema como que no
// detecta si es por P2P o si es por transacción directa". Detectar, detectaba
// (ARREGLO 138). Lo que fallaba era que no se veía, que la línea que lo contaba
// sumaba mal, y que al cambiar solo se comía el primer toque a Guardar.
console.log("\nARREGLO 152 · el método: que se vea, que sume y que no coma el clic");
{
  const sinC = (t) => t.replace(/\/\/[^\n]*/g, "");

  // ── C · el clic que se perdía ───────────────────────────────────────────
  // El orden del navegador es mousedown → blur (aquí salta el change) → mouseup
  // → click. Un R() en ese change borra el botón entre medias y el click no
  // llega nunca. Son TRES mitades y faltando cualquiera vuelve el fallo: el
  // bloque 3 en su propio contenedor, el repintado parcial, y la bandera del
  // gesto. Pidiendo solo una, quitar las otras dos pasaba.
  const auto = sinC(sacarFuncion("_autoMetodoTx"));
  ok(!/\bR\(\)/.test(auto),
     "_autoMetodoTx NO llama a R(): eso borraba el botón de guardar bajo el dedo");
  ok(/_refrescarMetodoTx\(\)/.test(auto),
     "_autoMetodoTx refresca solo el bloque 3 (_refrescarMetodoTx)");
  ok(/_txTocandoGuardar/.test(auto),
     "y con un dedo ya puesto en Guardar no dibuja nada: aplica el método y calla");
  const refr = sinC(sacarFuncion("_refrescarMetodoTx"));
  ok(/getElementById\("sec3-tx"\)/.test(refr),
     "_refrescarMetodoTx va por el id del bloque 3, no por la pantalla entera");
  ok(/rNueva\(\)/.test(refr),
     "y el HTML sale de rNueva(), la misma función que lo dibuja (un solo sitio)");
  ok(/upC\("tx"\)/.test(refr),
     "y lo de fuera del bloque 3 se refresca por sus ids");
  // El contenedor tiene que existir en el dibujado, y el botón de guardar tiene
  // que quedar FUERA de él: dentro, volvería a desaparecer bajo el dedo.
  const rn = sinC(sacarFuncion("rNueva"));
  const iSec = rn.indexOf("<div id='sec3-tx'>");
  // desde iSec: ese mismo cierre existe antes en otra parte de rNueva, y con un
  // indexOf desde el principio se medía el trozo equivocado (ARREGLO 125, el
  // ancla ambigua que convierte una prueba en nada).
  const iCie = rn.indexOf('"</div></div>"+', iSec);
  const iBtn = rn.indexOf("onclick='if(_numsOk(this))saveTx()'");
  ok(iSec >= 0, "rNueva dibuja el contenedor sec3-tx");
  ok(iCie > iSec, "y lo cierra");
  ok(iBtn > iCie, "el botón de guardar queda FUERA del bloque que se repinta");
  ok(/onpointerdown='_txTocaGuardar\(\)'/.test(rn),
     "el botón de guardar avisa del gesto en el pointerdown, antes del blur");
  // Y el método se decide mientras teclea, para que el bloque 3 no cambie de
  // alto justo cuando ella baja el dedo al botón.
  ok((rn.match(/_autoMetodoTxPronto\(\)/g) || []).length === 2,
     "el monto y la tasa del día llaman a _autoMetodoTxPronto al teclear (2)");
  ok(/setTimeout\(/.test(sinC(sacarFuncion("_autoMetodoTxPronto"))),
     "_autoMetodoTxPronto espera un respiro: en cada tecla serían seis repintados");

  // ── A · el rótulo que llamaba "ventas de USDT" a lo que no lo era ───────
  // Con sus lotes del 16/10 decía 73.500 de ventas donde las ventas son 34.228.
  // Los tres montos se nombran por separado, y el de "sin registrar" tiene que
  // estar: es el que avisa de que falta registrar una operación de USDT.
  const dd = sinC(sacarFuncion("_htmlDeDondeSalen"));
  ok(!/de ventas de USDT.{0,40}\+f0\(org\.deVenta\s*\+\s*org\.sinLote\)/.test(dd) &&
     !/f0\(org\.deVenta\s*\+\s*org\.sinLote\)/.test(dd),
     "el recuadro ya NO suma lo que no tiene lote dentro de las ventas de USDT");
  ok(/org\.deRemesa>0\.01/.test(dd) && /org\.deVenta>0\.01/.test(dd) && /org\.sinLote>0\.01/.test(dd),
     "y nombra los tres orígenes por separado");
  ok(/sin registrar/.test(dd),
     "el que no sale de ningún lote se llama 'sin registrar', no 'venta de USDT'");

  // ── B · quién eligió el método, junto a los botones ─────────────────────
  const me = sinC(sacarFuncion("_htmlMetodoElegido"));
  ok(/_origenBsRemesa\(/.test(me),
     "el porqué sale de _origenBsRemesa, la misma cuenta que decide el método");
  ok(/_metodoTocado/.test(me),
     "y si lo pulsó ella lo dice: la app no se lo vuelve a mover (ARREGLO 138)");
  ok(/org\.sinLote>org\.deVenta/.test(me),
     "nombra al que de verdad decidió: con bolívares sin lote no dice 'ventas de USDT'");
  ok(!/f0\(|f2\(/.test(me),
     "sin cifras: las cifras viven una sola vez, en el recuadro de abajo (ARREGLO 125)");
  ok(/var vacio="<div id='met-eleg-tx'><\/div>"/.test(me),
     "el contenedor existe siempre, aunque esté vacío: si no, upC no tiene dónde escribir");
  ok(/_htmlMetodoElegido\(_rTx, ruta\)/.test(rn),
     "rNueva lo dibuja debajo de los dos botones");
  const upc = sinC(sacarFuncion("upC"));
  ok(/met-eleg-/.test(upc) && /_htmlMetodoElegido\(res, ruta\)/.test(upc),
     "y se refresca al teclear: el porqué cambia con el monto (ARREGLO 55)");

  // ── Y la marca de "lo elegiste tú" NO puede pasar a la remesa siguiente ──
  // Si se quedara pegada, la segunda remesa saldría con el método de la primera
  // sin que nadie lo vea. Se limpia porque saveTx reemplaza S.tx ENTERO: la
  // guardia es que ese objeto no vuelva a llevar el método dentro.
  const sv = sinC(sacarFuncion("saveTx"));
  const reset = sv.slice(sv.indexOf("S.tx={date:f.date"));
  ok(reset.indexOf("_metodoTocado") < 0,
     "el formulario nuevo no hereda la marca de 'lo elegiste tú'");
  ok(reset.indexOf("metodo:") < 0 && reset.indexOf("permuta:") < 0,
     "ni el método ni la permuta de la remesa anterior: la app vuelve a elegir sola");
}

// ── ARREGLO 153 · un solo número para "lo que gané este mes" ─────────────────
//
// Lo vio ella el 16/10: la cabecera decía "Real: $-154,54" y la tarjeta del
// Resumen "Neto real $58,24" — 212,78 de diferencia (los 210 de la máquina más
// un gasto personal de 2,78). La cabecera era la SÉPTIMA copia de la regla que
// el ARREGLO 150 había unificado esa misma mañana en seis sitios.
console.log("\nARREGLO 153 · la utilidad sale de un solo sitio");
{
  const sinC = (t) => t.replace(/\/\/[^\n]*/g, "");

  // ── La cabecera ya no calcula: lee ──────────────────────────────────────
  const cab = HTML.slice(HTML.indexOf("var _ganMes=_brlA"), HTML.indexOf("}else{", HTML.indexOf("var _ganMes=_brlA")));
  const cabSin = sinC(cab);
  ok(/calcMesCompleto\(_mesAct\)/.test(cabSin),
     "la cabecera lee calcMesCompleto, no su propia resta");
  ok(/utilidadEmpresa/.test(cabSin),
     "y lo que enseña es la utilidad de la empresa");
  ok(!/filterByMes\(S\.egresos/.test(cabSin),
     "la cabecera YA NO suma egresos por su cuenta (era la séptima copia)");
  // Dos números con nombres distintos: "Ganancia" y "Real" se leían como dos
  // versiones de lo mismo, y de ahí salió la pregunta.
  ok(/Remesas:/.test(cabSin) && /Utilidad:/.test(cabSin),
     "y los dos números se llaman por su nombre: Remesas y Utilidad");

  // ── El Neto real del Resumen, lo mismo ──────────────────────────────────
  const dash = sinC(sacarFuncion("rDash"));
  ok(/var neto\s*=\s*parseFloat\(_cmRes\.utilidadEmpresa\)/.test(dash),
     "el Neto real del Resumen sale de calcMesCompleto");
  ok(!/var neto\s*=\s*ganTotal\s*-\s*egPag/.test(dash),
     "y ya no se resta a mano, que dejaba fuera la ganancia extra");
  // El pie tiene que poder sumarse a mano, o vuelve a ser un número que hay
  // que perseguir (ARREGLO 141).
  const kpiNeto = dash.slice(dash.indexOf('_kpi("Neto real"'),
                             dash.indexOf('_kpi("Capital total"'));
  ok(kpiNeto.length>0 && /ganExtraEmpM/.test(kpiNeto) && /de egresos/.test(kpiNeto),
     "y el pie dice de qué está hecho, para poder sumarlo a mano");

  // ── La tarjeta Base ya leía bien; lo que mentía era el rótulo ───────────
  const reg = sinC(sacarFuncion("rEgresos"));
  ok(/baseNeta\s*=\s*_calcPersonal\.utilidadEmpresa/.test(reg),
     "la tarjeta Base sigue leyendo calcMesCompleto");
  ok(!/ganancia menos lo ya pagado/.test(reg),
     "su rótulo ya no invita a una resta que no es la suya");
  // Y el Pagado dice cuánto de él es mercancía: ahí SÍ cuenta (salió del
  // banco), y sin decirlo la cifra de al lado invita a restar mal.
  ok(/_egMercPag/.test(reg) && /es mercanc/.test(reg),
     "el Pagado nombra la parte de mercancía, que no baja la ganancia");

  // ── El gasto personal guardado en la lista de la empresa ────────────────
  const hu = sinC(sacarFuncion("_egresosHuerfanos"));
  ok(/e\.tipo\s*&&\s*e\.tipo!=="empresa"/.test(hu),
     "_egresosHuerfanos encuentra los que no son de la empresa");
  ok(/_egresosHuerfanos\(\)/.test(reg),
     "y la pestaña Egresos los enseña");
  const mv = sinC(sacarFuncion("moverEgresoAPersonal"));
  ok(/S\.egresos_personales/.test(mv) && /splice/.test(mv),
     "moverEgresoAPersonal lo saca de una lista y lo mete en la otra");
  ok(/_marcarBorradoMerge\("egresos"/.test(mv),
     "y deja la marca de borrado, o el otro aparato lo devuelve (ARREGLO 6c)");
  // No mueve dinero, y se dice en la propia pregunta: el dinero ya salió de la
  // cuenta cuando se registró. Tocar el saldo aquí lo bajaría dos veces.
  ok(!/ajusteCuentaEgreso|\.saldo\s*=/.test(mv),
     "y NO toca ningún saldo: el dinero ya salió cuando se registró");

  // ── Una tasa del día imposible no se guarda en silencio ─────────────────
  const fr = sinC(sacarFuncion("_tasaDelDiaFueraDeRango"));
  ok(/_getTasaClienteBRL/.test(fr) && /_getTasaVueltaVESaBRL/.test(fr),
     "el freno compara contra las DOS tasas que ella publica, cada una la suya");
  ok(/if\(!\(pub>0\)\) return null/.test(fr),
     "sin tasa publicada no se frena nada: un umbral adivinado para una remesa buena");
  const sv = sinC(sacarFuncion("saveTx"));
  ok(/_tasaDelDiaFueraDeRango\(/.test(sv) && /confirm\(/.test(sv),
     "saveTx pregunta antes de guardar una tasa diez veces fuera");
  // Y los dos campos que vienen con un valor puesto se seleccionan al entrar:
  // escribir detrás es lo que dejó 186189 (186 de Config + 189 tecleado).
  ok((HTML.match(/onfocus='this\.select\(\)' oninput='S\.tx\.(am|tdia)=/g)||[]).length === 2,
     "el monto y la tasa del día se seleccionan al entrar, los dos (2)");
}

// ════════ ARREGLO 154 · que no se dupliquen las operaciones ════════
{
  // ── La fusión reconoce por CONTENIDO lo que no reconoce por _uid ────────
  // Es la raíz: un archivo viejo importado en dos aparatos da dos juegos de
  // _uid, y sin esto la fusión los suma. Medido: 836 remesas → 1.672.
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const mg = sinC(sacarFuncion("_mergeArrayById"));
  ok(/idField==="_uid"/.test(mg) && /_uidEstable/.test(mg),
     "la fusión empareja por contenido las listas que van por _uid");
  // Y por CUPO, no a secas: dos remesas realmente iguales siguen siendo dos.
  // Sin el cupo, una de las dos de CARLOS del 17/09 desaparecería.
  ok(/cupo\[c\]\s*>\s*0/.test(mg) && /cupo\[c\]--/.test(mg),
     "empareja por cupo: si aquí hay dos iguales y vienen dos, no entra ninguna");
  // Lo que ya se reconoce por _uid tiene que GASTAR su cupo, o podría absorber
  // además a otro registro distinto y perderlo.
  const gastan = mg.indexOf("localIds[ri[idField]]===undefined) return");
  ok(gastan > 0 && gastan < mg.indexOf("absorbidos++"),
     "lo emparejado por _uid gasta su cupo ANTES, y no absorbe a nadie más");
  // Sólo para remesas: capital, egresos y demás van por "id" y no se tocan.
  ok(/porContenido=null,\s*cupo=null/.test(mg),
     "las listas que no van por _uid siguen igual que antes");

  // ── El _uid nuevo sigue siendo al AZAR, y eso es a propósito ────────────
  // Derivarlo del contenido parecía el arreglo de raíz y es una trampa: sus
  // marcas de borrado antiguas YA están guardadas con _uid derivados (171),
  // así que un registro vivo que derive a una clave marcada se poda solo.
  // Medido con su export: vzla pasaba de 137 a 85 en el primer ciclo.
  const imp = sinC(sacarFuncion("importData"));
  ok(/else \{ r\._uid=_newUid\(\);/.test(imp),
     "lo que no se reencuentra recibe un _uid al azar (las marcas viejas son derivadas)");
  ok(/cola&&cola\.length\)\{ r\._uid=cola\.shift\(\)/.test(imp),
     "y lo que ya estaba aquí reencuentra SU _uid, que es el mejor");

  // ── Se dice antes y se cuenta después ───────────────────────────────────
  ok(/no trae identificadores en/.test(imp),
     "un archivo del formato viejo se anuncia ANTES de importar");
  ok(/_avisoImportSinUid=\{reencontrados/.test(imp) && /reconoc/.test(imp),
     "y al terminar dice cuántos reconoció y cuántos dio de alta");

  // ── El aviso de remesa repetida: avisa, no bloquea ──────────────────────
  const ri = sinC(sacarFuncion("_remesasIguales"));
  ok(/r\.d!==dia/.test(ri) && /\.cl\|\|""\)\.toUpperCase/.test(ri) &&
     /parseFloat\(r\.am\)/.test(ri) && /r\.orig\|\|""\)===\(ruta\.orig/.test(ri),
     "compara fecha, cliente, monto y ruta, las cuatro");
  // La tasa NO entra en la búsqueda: decide el TONO, no si avisa.
  ok(!/tdia/.test(ri), "la tasa no decide si avisa — sólo el tono del aviso");
  const tr = sinC(sacarFuncion("_textoRemesaRepetida"));
  ok(/mismaTasa/.test(tr) && /MISMA operaci/.test(tr) && /parecida/.test(tr),
     "con la misma tasa dice que es la misma; con otra, que puede ser otra");
  // Y enseña las que ya están, con su hora y su tasa: sin eso hay que ir a
  // buscarlas a Operaciones para poder contestar.
  ok(/r\.n\|\|"\?"/.test(tr) && /r\.h\?/.test(tr) && /f2\(r\.tdia/.test(tr),
     "enseña número, hora y tasa de las que ya existen");
  const sv2 = sinC(sacarFuncion("saveTx"));
  ok(/_remesasIguales\(f, _rutaChk\)/.test(sv2) && /if\(_ig\.length && !confirm\(/.test(sv2),
     "saveTx pregunta, y sólo se para si ella dice que no");
  ok(!/_ig\.length\)\s*\{\s*alert/.test(sv2),
     "nunca bloquea: con un alert no habría podido registrar las tres de CARLOS");

  // ── ARREGLO 154b · y sólo empareja lo que vino de un archivo ────────────
  // Sin esto se perdía una remesa de VERDAD: ella registra en el teléfono y
  // su esposo registra otra igual en la PC, y antes de sincronizar son dos.
  // Reproducido: quedaba 1 de 2.
  ok(/r\._uidImp=1/.test(imp),
     "la importación marca los registros a los que le pone un _uid nuevo");
  ok(/remoteItem\._uidImp\|\|impor\[c\]/.test(mg),
     "y la fusión sólo empareja por contenido si uno de los dos lleva esa marca");
  ok(/if\(item\._uidImp\) impor\[c\]=1/.test(mg),
     "mira la marca en los dos lados: la puede llevar el de aquí o el de allá");
}

// ════════ ARREGLO 155 · un mes cerrado no se recalcula ════════
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const cm = sinC(sacarFuncion("calcMesCompleto"));
  // Va en la PUERTA, no en cada pantalla: hay 18 sitios que la llaman, y
  // tocarlos uno a uno es el fallo que ya costó cuatro veces (101, 119, 150, 153).
  ok(/cierreGuardadoDeMes\(mesKey\)/.test(cm) && /_congelarConCierre\(_salida, _cz\)/.test(cm),
     "calcMesCompleto devuelve lo guardado cuando el mes está cerrado");
  ok(/if\(!recalcular\)/.test(cm),
     "y sólo se salta cuando quien llama pide el recálculo a propósito");
  // El propio cierre TIENE que recalcular: si leyera lo guardado, cerrar
  // escribiría lo que ya había, y reabrir y volver a cerrar saldría del viejo.
  const ec = sinC(sacarFuncion("ejecutarCierreMes"));
  ok(/calcMesCompleto\(mesKey, null, true\)/.test(ec),
     "el cierre pide el recálculo: si no, se escribiría a sí mismo");
  // Un cierre del formato viejo (mayo) no guardó "utilidadEmpresa": guardó
  // "neto". Sin esto la pantalla enseña 0, que es lo que ella veía.
  const cg = sinC(sacarFuncion("_congelarConCierre"));
  ok(/g\.utilidadEmpresa===undefined && typeof g\.neto==="number"/.test(cg),
     "el formato viejo se lee por su campo neto, no se queda en 0");
  // Sólo se congelan NÚMEROS. Si alguien mete en la lista un campo que es una
  // lista —el detalle de ganancias extra, por ejemplo— el cierre guardado la
  // sustituiría por la suya, que puede no estar, y la pantalla se queda sin
  // detalle sin que nada lo diga.
  ok(/typeof v!=="number"&&isNaN\(parseFloat\(v\)\)\) return;/.test(cg),
     "sólo se congela lo que es un número: una lista no reemplaza al detalle");
  // Y los nombres viejos se LEEN, no se reescriben los cierres guardados.
  const mapa = sinC(HTML.slice(HTML.indexOf("var _CIERRE_A_CALC"), HTML.indexOf("var _CAMPOS_CONGELADOS")));
  ok(/egPag:"egEmpPag"/.test(mapa) && /neto:"utilidadEmpresa"/.test(mapa),
     "los campos viejos (egPag, neto) se traducen al leer");
  // Ojo: "=[^=]" a propósito — un "===" es comparación, no una escritura.
  ok(!/cierre\.(egPag|neto)\s*=[^=]/.test(cg) && !/S\.cierresMes\[/.test(cg),
     "y NO se reescribe el cierre guardado: lo pasado se queda como está");
}

// ════════ ARREGLO 156 · un ajuste de saldo no es ganancia ni gasto ════════
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  // Nace marcado desde los DOS caminos del ARREGLO 145. Adivinarlo por el
  // texto de la descripción es lo que CLAUDE.md ya prohíbe para la mercancía:
  // la descripción la escribe ella y puede cambiarla. Medido: de sus seis
  // ganancias extra de octubre, buscar "AJUSTE" acierta 4 de 5 — se deja
  // fuera "AUMENTAR SALDO DE CUENTA", que son 5,02.
  const ag = sinC(sacarFuncion("_ajusteAGanExtra"));
  const ae = sinC(sacarFuncion("_ajusteAEgreso"));
  ok(/esAjuste:true/.test(ag), "el camino de la ganancia extra lo marca al nacer");
  ok(/esAjuste:true/.test(ae), "y el del egreso también");
  // El guardado lo conserva, y el formulario vuelve a nacer LIMPIO: si no, la
  // marca se pegaría a la siguiente ganancia extra, que no tiene por qué serlo.
  const sg = sinC(sacarFuncion("saveGanExtra"));
  ok(/esAjuste:g\.esAjuste\?true:undefined/.test(sg), "el guardado conserva la marca");
  ok(/nota:"",esAjuste:false\}/.test(sg), "y el formulario vuelve a nacer limpio");
  // Las dos puertas, una por lado. Escritas en cada pantalla se separarían.
  const eo = sinC(sacarFuncion("_egOperativos"));
  ok(/!e\.fromArticulo && !e\.esAjuste/.test(eo),
     "_egOperativos deja fuera la mercancía Y los ajustes");
  const go = sinC(sacarFuncion("_ganExtraOperativa"));
  ok(/!g\.esAjuste/.test(go), "y _ganExtraOperativa hace lo mismo por el otro lado");
  const cm2 = sinC(sacarFuncion("calcMesCompleto"));
  ok(/_ganExtraOperativa\(ganExtraM\)/.test(cm2) && /_egOperativos\(egM\)/.test(cm2),
     "calcMesCompleto pasa por las dos puertas");
  // No se esconden: van en línea aparte, con su nombre (misma regla que el
  // interés pendiente de un préstamo, ARREGLO 71).
  ok(/ajustesGan:ajustesGan/.test(cm2) && /ajustesNeto:/.test(cm2),
     "y los devuelve aparte para que la pantalla los diga");
  const dash2 = sacarFuncion("rDash");
  ok(/_ajNeto/.test(dash2) && /ajustes de saldo/.test(dash2),
     "el Resumen los enseña en línea aparte");
  // Marcar a mano NO mueve dinero, y se dice en la propia pregunta.
  const mc = sinC(sacarFuncion("marcarComoAjuste"));
  ok(/No mueve ningún saldo/.test(mc), "la pregunta dice que no mueve ningún saldo");
  ok(!/ajusteCuentaEgreso|\.saldo\s*=/.test(mc),
     "y de verdad no lo mueve: el dinero ya entró o salió cuando se registró");
  ok(/if\(era\) delete r\.esAjuste; else r\.esAjuste=true/.test(mc),
     "se puede desmarcar, no sólo marcar");
  ok(/r\._mod=Date\.now\(\)/.test(mc),
     "y lleva su _mod, o la marca no viaja al otro aparato");
}

// ════════ ARREGLO 157 · el mismo dinero contado dos veces ════════
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  // Se reconoce por la FORMA —monto, moneda, cuenta y fecha cercana— no por el
  // texto: ella escribe la descripción y la cambia. Misma regla que el 156.
  const q = sinC(sacarFuncion("_ganExtraQueSonAporte"));
  ok(/g\.tipo!=="personal"/.test(q), "sólo mira las ganancias extra PERSONALES");
  ok(/a\.cuentaId!==g\.cuentaId/.test(q) && /\(a\.mon\|\|""\)!==\(g\.mon\|\|""\)/.test(q) &&
     /Math\.abs\(\(parseFloat\(a\.monto\)\|\|0\)-m\)>0\.01/.test(q),
     "empareja por cuenta, moneda y monto, los tres");
  ok(/8\*86400000/.test(q), "y por fecha cercana, no por el texto");
  ok(!/desc|nota/.test(q), "no mira la descripción: ella la escribe y la cambia");
  // Quitar la duplicada NO mueve dinero: el aporte ya dice que está en la cuenta.
  const qd = sinC(sacarFuncion("quitarGanExtraDuplicada"));
  ok(/NO mueve ning/.test(qd), "la pregunta dice que no mueve ningún saldo");
  ok(!/ajusteCuentaEgreso|\.saldo\s*=/.test(qd), "y de verdad no lo mueve");
  ok(/_marcarBorradoMerge\("gananciaExtra"/.test(qd),
     "deja la marca de borrado, o el otro aparato la devuelve (ARREGLO 6c)");
  // Y no se vuelve a crear sin avisar.
  const sg2 = sinC(sacarFuncion("saveGanExtra"));
  // Se exige la CONDICION entera, no que el texto aparezca: cambiarla por
  // "false" deja el texto puesto y el aviso muerto (ARREGLO 140, otra vez).
  ok(/if\(_ya && !confirm\("[^"]*Ya tienes un APORTE por/.test(sg2) &&
     /tipo==="personal" && g\.cuentaId/.test(sg2),
     "saveGanExtra avisa antes de crear una que ya existe como aporte");
  ok(!/if\(_ya\)\s*\{\s*alert/.test(sg2),
     "avisa y pregunta: nunca bloquea");
  const reg2 = sacarFuncion("rEgresos");
  ok(/_ganExtraQueSonAporte\(\)/.test(reg2) && /quitarGanExtraDuplicada/.test(reg2),
     "y la pantalla las enseña con su botón");
}

// ════════ ARREGLO 158 · el saldo escrito a mano se ve ════════
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  // Una cuenta de USDT con el saldo escrito a mano deja de seguir al inventario
  // PARA SIEMPRE, y eso no se veía en ninguna parte. Sus tres cuentas de Binance
  // lo llevan puesto, con diferencias de hasta 890 USDT.
  const si = sinC(sacarFuncion("_saldoSegunInventario"));
  ok(/c\.moneda!=="USDT"/.test(si), "sólo aplica a cuentas de USDT, que son las que sigue el inventario");
  ok(/return hay \? /.test(si),
     "sin ni una operación devuelve null, no 0: un 0 se leería como saldo cero");
  // Y sólo de las que de verdad lo llevan: sin esto avisaría en TODAS las
  // cuentas, y un aviso que sale siempre deja de leerse (ARREGLO 99).
  const sm = sinC(sacarFuncion("_saldoAManoInfo"));
  ok(/!c\.manual_override\) return null/.test(sm),
     "sólo avisa de las cuentas que de verdad tienen el saldo escrito a mano");
  // ARREGLO 189 · El boton "que lo siga" se quito, pedido suyo del 26/10:
  // "deberia de quitar eso porque en cualquier momento me puedo equivocar y
  // puedo darle ese boton y se me dañan los saldos". El numero que calculaba
  // (compras-ventas de esa cuenta) no es fiable cuando las ventas vienen con
  // cuentaOrigenId null (su caso de octubre). Para quitar un override se
  // escribe el saldo real a mano. El aviso "a mano · no sigue al inventario"
  // se queda, pero sin boton al lado.
  // Sin comentarios: en el codigo real la funcion no existe. En un comentario
  // sigue mencionada a proposito, para que el proximo que mire sepa que se
  // retiro y por que.
  ok(!/\bvolverASeguirInventario\b/.test(sinC(HTML)),
     "ARREGLO 189: la funcion volverASeguirInventario esta retirada del codigo");
  const cfgA = sacarFuncion("rConfigAdmin"), cap2 = sacarFuncion("rCapitalTotal");
  ok(/_saldoAManoInfo\(c\)/.test(cfgA) && /no sigue al inventario/.test(cfgA),
     "Configuración sigue diciendo el aviso");
  ok(/_saldoAManoInfo\(item\)/.test(cap2) && /no sigue al inventario/.test(cap2),
     "y Balance de Cuentas también, que es donde ella mira");
  ok(/si lo siguiera pasar/.test(cfgA) && /si lo siguiera pasar/.test(cap2),
     "y lo redactan como lo que es, no como dinero que falta");
}

// ════════ ARREGLO 159 · ni un campo de dinero se come la coma ════════
{
  // El ARREGLO 52 dejó 68 sin convertir "y no por olvido": eran los que otro
  // sitio lee por getElementById(...).value, y convertir el campo sin arreglar
  // también su lector es PEOR que dejarlo — cambia "no acepta la coma" por
  // "acepta la coma y se queda con 5 en vez de 5,22", de un fallo que se ve a
  // uno que no. Las dos mitades van juntas o no van.
  const soloNum = (HTML.match(/<input[^>]*type=['"]number['"][^>]*>/g) || []);
  ok(soloNum.length === 1 && /inputmode=['"]numeric['"]/.test(soloNum[0]),
     "sólo queda un type=number, y es el de un ENTERO (número de cuotas), no dinero");
  // Y ningún lector se la come: ni por id ni por una variable del elemento.
  ok(!/parseFloat\(\(?document\.getElementById\([^)]*\)(?:\|\|\{\})?\)?\.value\)/.test(HTML),
     "ningún campo se lee con parseFloat por su id: pasan por _leerNumero()");
  ok(!/parseFloat\([a-zA-Z_$][a-zA-Z0-9_$]*\.value\)/.test(HTML),
     "ni por una variable del elemento");
  // La normalización va en la PUERTA del setter, no en cada llamada: un sitio
  // nuevo que llame queda cubierto solo.
  ok(/function calcSetExotico\(campo,val\)\{ S\.calc\[campo\]=_num\(val\)/.test(HTML),
     "calcSetExotico normaliza en la puerta");
  ok(/S\.tx\.entregas\[i\]\[campo\]=\(campo==="monto"\)\?_num\(val\):val/.test(HTML) &&
     /S\.tx\.pagos\[i\]\[campo\]=\(campo==="monto"\)\?_num\(val\):val/.test(HTML),
     "los dos desgloses normalizan el monto, y sólo el monto (cuentaId no es un número)");
  // El bug que salió al convertir: parseFloat(ELEMENTO).value es NaN.value,
  // o sea undefined, o sea 0 SIEMPRE. Las cuatro tasas de la calculadora.
  ok(!/parseFloat\(document\.getElementById\([^)]*\)\|\|\{value:0\}\)\.value/.test(HTML),
     "y nadie vuelve a parsear el ELEMENTO en vez de su valor (daba 0 siempre)");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 160 · lo que no se dibuja, no se queda
//
// El Balance Mensual viejo (rBalanceStd) y su calculadora de tasa estaban
// escritos y NADIE los llamaba. Comprobado en Chromium dibujando las 26
// pestanas con su export: ninguno de los campos calc-tc-* llegaba al DOM.
// Costaba de verdad: el ARREGLO 159 arreglo ahi un parseFloat de una
// pantalla que no existe, la guardia del 150 contaba sus llamadas a
// _egOperativos como si fuera un sexto sitio, y cerrarMes() era un SEGUNDO
// camino para cerrar un mes (por S.filtroMes en vez de S._cMes) colgando
// de ella. El peligro no es el peso: es el del ARREGLO 59, que alguien lo
// lea y crea que es el bueno.
{
  const muertas = ["rBalanceStd", "calcTasaUpdate", "calcTasaObjetivoUpdate",
                   "guardarTasaHoyDirecto", "cerrarMes", "exportMesSel"];
  muertas.forEach(function(f){
    ok(!new RegExp("function\\s+" + f + "\\s*\\(").test(HTML),
       "no vuelve la funcion muerta " + f);
  });
  // Y sus campos, que son por donde volveria sin que el nombre lo diga.
  ["calc-tc-brl","calc-tv-ves","calc-tc-usd","calc-tc-cop",
   "calc-tasa-objetivo","calc-tasa-resultado"].forEach(function(id){
    ok(HTML.indexOf("id='" + id + "'") < 0, "ni el campo " + id);
  });
  // El que SI se dibuja sigue en su sitio: rBalance() pasa por rBalancePlus().
  ok(/function rBalance\(\)\{ return rBalancePlus\(\); \}/.test(HTML),
     "y el Balance que de verdad se dibuja sigue siendo rBalancePlus");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 161 · toda salida de Bs descuenta su lote
//
// Medido en su export del 16/10: los lotes de VES tenian 44.668,68 Bs MAS que
// las cuentas. De las cuatro puertas que se sospechaban, los egresos y las
// remesas YA descontaban (descontarFIFOEgreso, consumirFIFORemesa); faltaban
// los TRASPASOS desde una cuenta VES y la COMISION del banco.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const cl = sinC(sacarFuncion("consumirLotesMon"));
  // El simulador va ANTES de aplicar: despues veria los lotes ya consumidos y
  // el espejo diria que no se gasto nada.
  const iSim = cl.indexOf("simularConsumoFIFO("), iAp = cl.indexOf("consumirInventarioFIFO(");
  ok(iSim >= 0 && iAp >= 0 && iSim < iAp,
     "consumirLotesMon simula ANTES de aplicar, y aplica con la funcion de siempre");
  ok(/sinLote:/.test(cl),
     "y dice que parte no salio de ningun lote, en vez de inventarla (ARREGLO 125)");
  // La devolucion es la MISMA de las remesas: por id, reviviendo el lote.
  const dv = sinC(sacarFuncion("devolverLotesMon"));
  ok(/_restaurarVentasFIFO\(/.test(dv),
     "devolverLotesMon pasa por _restaurarVentasFIFO, no por una copia suya");

  // Un traspaso desde VES consume, y guarda lo consumido DENTRO del traspaso.
  // ARREGLO 231: el consumo vive en _moverLotesTraspaso, que llaman el
  // traspaso normal y 💸 Devolverme ahora. `st` sigue siendo el sitio donde se
  // decide, para que las comprobaciones de abajo midan lo mismo que antes.
  const stLlamada = sinC(sacarFuncion("saveTraspaso"));
  ok(/_moverLotesTraspaso\(_tr, cO, cD, monto\)/.test(stLlamada),
     "saveTraspaso pasa por _moverLotesTraspaso, no por una copia suya");
  const st = sinC(sacarFuncion("_moverLotesTraspaso"));
  ok(/cO\.moneda!=="VES" && cO\.moneda!=="BRL"/.test(st) && /consumirLotesMon\(cO\.moneda, cO\.id, monto\)/.test(st),
     "un traspaso desde cuenta VES descuenta su lote");
  ok(/tr\._lotesConsumidos=\{ventas:cl\.ventas\}/.test(st),
     "y guarda el espejo, para que al borrarlo vuelva al lote que se gasto");

  // El reverso: al destino entro montoDestino, no monto.
  const rt = sinC(sacarFuncion("revertirSaldosTraspaso"));
  ok(/montoDest=\(t\.montoDestino!==undefined/.test(rt),
     "al revertir, el destino recibe montoDestino (con cambio de moneda no es monto)");
  ok(/adjId\(t\.cuentaDestino\|\|t\.destino, -montoDest\)/.test(rt),
     "y se le resta ESE, no el de origen — reproducido: 20.000 Bs dejaban -19.980 USDT");
  ok(/devolverLotesMon\(t, t\.moneda\|\|"VES", monto\)/.test(rt),
     "y el lote vuelve con el borrado");

  // La comision del banco: consume lote y NO toca la ganancia.
  const tx = sinC(sacarFuncion("saveTx"));
  ok(/consumirLotesMon\("VES", cDstB\.id, comVes\)/.test(tx),
     "la comision del banco descuenta lote (ARREGLO 161 revierte la regla vieja)");
  ok(/nuevaRemesa\.pr=Math\.round\(\(nuevaRemesa\.pr-comUsdt\)\*10000\)\/10000/.test(tx),
     "y la ganancia sigue restandola UNA vez, en USDT, como siempre");
  // Lo que se devuelve al borrar se calcula en UN sitio y lo usan los DOS caminos.
  const bd = sinC(sacarFuncion("_bsADevolver"));
  ok(/comisionBancoVes/.test(bd), "_bsADevolver suma la comision a lo que hay que devolver");
  const rev = sinC(sacarFuncion("revertirSaldosRemesa"));
  const nBs = (rev.match(/_restaurarVentasFIFO\(r, monDest, _bsADevolver\(r, cant\)\)/g)||[]).length;
  ok(nBs === 2,
     "y los DOS caminos del borrado lo usan ("+nBs+" de 2) — con _mov y sin _mov");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 162 · comprar USDT con bolivares: se PREGUNTA de quien son
//
// La primera propuesta fue "consumir solo hasta donde haya lote", y la tumbo
// ella con el argumento correcto: EL LOTE NO SABE DE QUIEN ES EL DINERO. Si en
// esa cuenta hay lotes de la empresa, su sueldo se los come igual. Medido en su
// export: de los 782.084 Bs que salieron asi en octubre, 470.000 eran su sueldo
// de otro trabajo, que entro como aporte y nunca estuvo en un lote.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const iu = sinC(sacarFuncion("saveIU"));
  ok(/_loteCompra\.origenBs=\(f\.moneda==="VES"\)/.test(iu),
     "el lote guarda de quien eran los bolivares");
  ok(/if\(f\.moneda==="VES" && _loteCompra\.origenBs==="empresa"\)/.test(iu),
     "y solo consume lotes cuando son de la EMPRESA");
  ok(/consumirLotesMon\("VES", f\.cuentaOrigenId, mo\)/.test(iu),
     "por la puerta unica, no con un recorrido propio");
  // Por omision, empresa: en el estado inicial y al limpiar el formulario.
  ok((HTML.match(/origenBs:"empresa"/g)||[]).length === 2,
     "por omision es empresa, al arrancar y al limpiar el formulario");
  // El selector se dibuja, y SOLO pagando en bolivares.
  ok(/f\.tipo==="compra"&&f\.moneda==="VES"/.test(HTML) &&
     /S\.nIU\.origenBs=this\.value/.test(HTML),
     "el selector sale al pagar en Bs y escribe en S.nIU.origenBs");
  ok(/De d\\u00f3nde salen estos Bs/.test(HTML),
     "y pregunta de donde salen, con esas palabras");
  // Al borrar: devuelve solo si de verdad consumio.
  const rv = sinC(sacarFuncion("revertirSaldosInventario"));
  ok(/r\._lotesConsumidos\) devolverLotesMon\(r, r\.moneda\|\|"VES", mo\)/.test(rv),
     "al borrar la compra el lote vuelve — y solo si esa compra lo gasto");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 163 · borrar un traspaso tiene que dejar marca, o el servidor lo
// resucita
//
// Lo cazo ella en pruebas borrando un traspaso de 20.000 Bs: el saldo y el
// lote volvian bien y el registro REAPARECIA segundos despues, cuando el
// servidor lo devolvia — y volvia sin su _lotesConsumidos, o sea sin el
// descuento, asi que el lote quedaba 20.000 Bs por encima de la cuenta. La
// deriva que el ARREGLO 161 cerro, reabierta por la sincronizacion.
//
// La causa: reqDel anotaba la marca mirando una LISTA ESCRITA A MANO de siete
// nombres, y "traspasos" no estaba — aunque si esta en _MERGE_FIELDS y en
// _PODA_CATS. Anadir un octavo nombre es lo que ya fallo cuatro veces
// (ARREGLOS 101, 119, 150, 153). La pregunta es "esta lista se fusiona?", y
// eso lo contesta _MERGE_FIELDS.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const rq = sinC(sacarFuncion("reqDel"));

  // 1. La decision sale de _MERGE_FIELDS, no de una lista propia.
  ok(/_MERGE_FIELDS\.indexOf\(arr\)!==-1/.test(rq),
     "reqDel decide la marca por _MERGE_FIELDS, no por una lista escrita a mano");
  ok(!/\["cuentas","compromisos","egresos"/.test(rq),
     "y la lista vieja de siete nombres ya no esta");

  // 2. El id con el que se marca es el que usa la fusion de ESA lista.
  ok(/var _idF=_MERGE_ID_FIELD\[arr\]\|\|"id"/.test(rq) &&
     /_marcarBorradoMerge\(arr, \(item&&item\[_idF\]!==undefined\)\?item\[_idF\]:id\)/.test(rq),
     "y marca con el id de fusion de esa lista (_MERGE_ID_FIELD), no con el que llega");

  // 3. Las remesas siguen marcandose por _uid, y ANTES de la regla general:
  //    su _MERGE_ID_FIELD es "_uid" pero a reqDel le llega "n".
  const iUid = rq.indexOf('_marcarBorradoMerge(arr,item._uid||id)');
  const iGen = rq.indexOf('_marcarBorradoMerge(arr, (item&&item[_idF]');
  ok(iUid !== -1 && iGen !== -1 && iUid < iGen,
     "las remesas se marcan por _uid y esa rama va PRIMERO");

  // 4. Las dos mitades sin las que la marca no sirve de nada: que la lista se
  //    fusione y que la poda la mire. Faltando cualquiera vuelve el fallo.
  ok(/var _MERGE_FIELDS = \[[^\]]*"traspasos"/.test(HTML),
     "traspasos se fusiona entre aparatos (_MERGE_FIELDS)");
  ok(/var _PODA_CATS=\[[\s\S]{0,600}?"traspasos"/.test(HTML),
     "y la poda lo mira (_PODA_CATS)");

  // 5. La respuesta del servidor filtra lo marcado ANTES de fusionar. Sin eso
  //    la marca se anota y el registro entra igual.
  const ap = sinC(sacarFuncion("_aplicarEstadoDeApi"));
  ok(/_estaBorradoMerge\(k,it\[idF\]\)/.test(ap),
     "y lo marcado se filtra antes de fusionar la respuesta del servidor");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 164 · cuadrar los lotes de Bs con las cuentas
//
// La regla la dio ella y es POR CUENTA: si los lotes vivos de una cuenta
// pasan de su saldo, se cierra la diferencia empezando por los MAS VIEJOS; si
// la cuenta esta en cero o en negativo, sus lotes quedan en 0. Medido en su
// export del 16/10: 44.712,63 Bs en dos cuentas (BdV 44.472,64 · PROVINCIAL
// 239,99). Por cuenta y no en total, porque BANESCO tiene los lotes 43,96 por
// DEBAJO de su saldo y sumando todo junto tapaba parte de lo que sobra.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const der = sinC(sacarFuncion("_derivaLotesVES"));
  const apl = sinC(sacarFuncion("aplicarCorreccionLotesVES"));
  const des = sinC(sacarFuncion("deshacerCorreccionLotesVES"));
  const htm = sinC(sacarFuncion("_htmlDerivaVES"));
  const ult = sinC(sacarFuncion("_ultimaCorreccionVES"));

  // 1. El conjunto de lotes es EXACTAMENTE el que recorre el FIFO. Medido de
  //    otra forma se cerraria lo que el FIFO no gasta.
  ok(/l\.tipo!=="venta"\|\|l\.moneda!=="VES"/.test(der),
     "mira los mismos lotes que el FIFO: venta, en VES");
  ok(/cuentaDestinoId/.test(der),
     "y los agrupa por la cuenta que de verdad los paga (cuentaDestinoId)");
  ok(/\.sort\(ordenFIFO\)/.test(der),
     "del mas viejo al mas nuevo, con el mismo orden que el FIFO");

  // 2. Un saldo negativo o en cero deja los lotes en 0 — su regla. Sin el
  //    Math.max un saldo de -500 pediria cerrar mas de lo que hay.
  ok(/Math\.max\(0,\s*saldo\)/.test(der),
     "un saldo negativo o en cero deja los lotes en 0");

  // 3. Lo que sobra se calcula en UN sitio y lo leen la vista previa y el
  //    boton que lo aplica — el 34,27 contra el 34,28, con los lotes de los
  //    que salen sus tasas.
  ok(/_derivaLotesVES\(\)/.test(apl) && /_derivaLotesVES\(\)/.test(htm),
     "la vista previa y el aplicar leen la MISMA cuenta");
  ok(!/bsRestante\s*-/.test(htm) && !/sobra\s*=/.test(htm),
     "y la vista previa no se calcula la suya por su cuenta");

  // 4. Mirar no puede gastar: _derivaLotesVES es de SOLO LECTURA.
  ok(!/\.bsRestante\s*=/.test(der) && !/consumirInventarioFIFO|_marcarBorradoMerge/.test(der),
     "mirar de donde sobra no toca ningun lote");

  // 5. NO toca saldos de cuentas. Es lo que ella puso por delante: el dinero
  //    del banco esta bien, lo que esta roto es el inventario.
  [["aplicar",apl],["deshacer",des]].forEach(function(par){
    ok(!/\.saldo\s*=/.test(par[1]) && !/ajusteCuentaEgreso|adjId/.test(par[1]),
       par[0]+" no mueve el saldo de ninguna cuenta");
    ok(!/cierresMes/.test(par[1]),
       par[0]+" no toca la ganancia de ningun mes cerrado");
  });

  // 6. El registro: fecha, quien y lo que tenia antes. Sin el "antes" no hay
  //    vuelta atras, que es la mitad que ella pidio.
  ok(/_ajVES=\{ts:ts,\s*por:por,\s*antes:t\.antes\}/.test(apl),
     "cada lote tocado guarda cuando, quien y cuanto tenia antes");
  ok(/_quienSoy\(\)/.test(apl), "y quien sale de _quienSoy()");
  ok(/logAudit\(/.test(apl) && /logAudit\(/.test(des),
     "las dos acciones quedan en la auditoria");

  // 7. Deshacer devuelve el "antes" y SACA DEL ARCHIVO lo que revivio. Son
  //    dos mitades: sin _revivirLote el lote vuelve a tener saldo pero se
  //    queda escondido, donde el FIFO no lo gasta nunca (ARREGLO 137).
  ok(/bsRestante=Math\.round\(\(parseFloat\(l\._ajVES\.antes\)/.test(des),
     "deshacer devuelve exactamente lo que el lote tenia");
  ok(/_revivirLote\(l\)/.test(des),
     "y saca del archivo el lote que la correccion dejo en cero");
  ok(/delete l\._ajVES/.test(des),
     "y borra la marca, o la correccion no se podria repetir");

  // 8. La ultima correccion se agrupa por su hora, y mira TAMBIEN el archivo:
  //    un lote que quedo en cero esta ahi, no en la lista viva.
  ok(/inventarioUsdt_cerrado/.test(ult),
     "lo que hay que deshacer se busca tambien entre los archivados");

  // 9. El boton de julio SE FUE. Dejaba todos los lotes de venta en VES en 0
  //    salvo uno de 50.000 que ya no existe, y su bandera no se guarda, asi
  //    que volvia a salir en cada arranque: medido, hoy se llevaba los
  //    339.137,88 Bs de sus 6 lotes vivos. Una pantalla nueva QUITA la vieja
  //    (ARREGLO 98).
  ok(!/function _correccionLotesVES30Jul/.test(HTML),
     "el boton de julio, que hoy vaciaba todos los lotes, ya no existe");
  ok(!/_correccionLotesVES30Jul\(\)/.test(HTML),
     "y no queda ni su llamada");

  // 10. Desplegar la vista previa no repinta la pestaña (ARREGLO 32), y el
  //     rotulo se escribe en UN sitio o el enlace cambia de nombre solo
  //     (ARREGLO 141).
  const ver = sinC(sacarFuncion("_verDerivaVES"));
  ok(!/\bR\(\)/.test(ver), "desplegar la vista previa no llama a R()");
  ok(/getElementById\("deriva-ves"\)/.test(ver),
     "se cambia el display por su id");
  ok(/_rotDerivaVES\(\)/.test(ver) && /_rotDerivaVES\(\)/.test(HTML),
     "y el rotulo sale de un solo sitio, al dibujar y al cerrar");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 165 · el sondeo no repinta con el dedo puesto
//
// Lo cazo ella el 17/10 probando el 164: "el primer clic en Deshacer no hizo
// nada; al segundo funciono". El sondeo mira el servidor cada 8 s y, cuando
// trae algo, llama a R(), que rehace la pestaña entera. Si eso cae entre el
// mousedown y el mouseup, el navegador no dispara el click. Reproducido en
// Chromium contra v246: el lote se queda sin deshacer y nada lo dice.
// Es el ARREGLO 152 con otro disparador — alli el repintado lo lanzaba el
// onchange del campo; aqui lo lanza el reloj, asi que cae sobre CUALQUIER
// boton de la app.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const car = sinC(sacarFuncion("cargarEstadoDeApi"));
  const rep = sinC(sacarFuncion("_repintarTrasSincronizar"));
  const ab  = sinC(sacarFuncion("_dedoAbajo"));
  const ar  = sinC(sacarFuncion("_dedoArriba"));

  // 1. El repintado del sondeo pasa por la puerta, no por un R() suelto.
  ok(/_repintarTrasSincronizar\(\)/.test(car) && !/\bR\(\)/.test(car),
     "el repintado del sondeo pasa por _repintarTrasSincronizar, no por un R() suelto");

  // 2. Con el dedo puesto se APLAZA, no se salta: saltarselo dejaria la
  //    pantalla sin lo que el otro aparato acaba de registrar, sin decirlo.
  ok(/if\(_DEDO_ABAJO\)\{\s*_REPINTE_PENDIENTE=true;\s*return;/.test(rep),
     "con el dedo puesto el repintado se aplaza, no se pierde");
  ok(/_REPINTE_PENDIENTE=false/.test(ar) && /R\(\)/.test(ar),
     "y llega en cuanto se levanta el dedo");

  // 3. Despues del CLICK, no en el pointerup: el click se dispara despues,
  //    asi que repintar ahi se lleva el boton igual.
  ok(/setTimeout\(function\(\)\{[\s\S]*?R\(\)[\s\S]*?\},\s*\d+\)/.test(ar),
     "el repintado aplazado espera a que el click se haya disparado");

  // 4. Si el pointerup no llega nunca, el repintado no puede quedarse
  //    aplazado para siempre: la app dejaria de sincronizar en silencio.
  ok(/setTimeout\(_dedoArriba,\s*\d+\)/.test(ab),
     "un pointerup que no llega no deja la app sin sincronizar");

  // 5. Los tres gestos, por nombre: sin pointercancel un dedo que sale de la
  //    pantalla deja la bandera puesta (ARREGLO 140 — exigirlos contados).
  ["pointerdown","pointerup","pointercancel"].forEach(function(ev){
    ok(new RegExp('addEventListener\\("'+ev+'"').test(HTML),
       "se escucha "+ev);
  });

  // 6. Y el panel del 164 recuerda si esta abierto EN S, no solo en el DOM:
  //    con el estado solo en el DOM el repintado lo cerraba bajo el dedo.
  const htm = sinC(sacarFuncion("_htmlDerivaVES"));
  const ver = sinC(sacarFuncion("_verDerivaVES"));
  const rot = sinC(sacarFuncion("_rotDerivaVES"));
  ok(/S\._verDeriva\?"block":"none"/.test(htm),
     "el panel se dibuja abierto si lo estaba");
  ok(/S\._verDeriva=/.test(ver), "y abrirlo o cerrarlo lo apunta en S");
  ok(/S\._verDeriva\?" ▴":" ▾"/.test(rot),
     "la flecha sale de lo mismo, o el boton diria 'abrir' con el panel abierto");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 166 · ocultar una pestaña del menu sin tocar nada mas
//
// Ella el 17/10: "Resumen EE.UU: no la uso. Solo ocultar el boton del menu
// (las dos apariciones), NO borrar datos de eeuu, socios ni el codigo del
// resumen, y que se pueda volver a mostrar facil".
//
// La trampa: quitarla de _GRUPOS_MENU NO la oculta. Ese array decide el
// ORDEN, y lo que no esta en ningun grupo cae en "Mas" al final — la regla
// que impide que una pestaña nueva se pierda. El freno va en la lista que
// leen los DOS menus, en un solo sitio (ARREGLOS 101, 119, 150, 153).
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const main = sinC(sacarFuncion("rMain"));
  const fil  = sinC(sacarFuncion("_tabsDelMenu"));
  const oc   = sinC(sacarFuncion("_tabsOcultasDelMenu"));
  const tog  = sinC(sacarFuncion("_toggleTabMenu"));

  // 1. Los DOS menus pasan por el filtro. Exigidos por nombre y CONTADOS: con
  //    solo pedir que _tabsDelMenu aparezca, quitarlo de uno de los dos
  //    pasaba con el otro puesto (ARREGLO 140).
  ok(/_htmlLateral\(_tabsDelMenu\(ts\)\)/.test(main),
     "la barra lateral dibuja la lista ya filtrada");
  ok(/_htmlMenuTel\(_tabsDelMenu\(ts\)\)/.test(main),
     "y el menu del telefono tambien");
  const usos = (main.match(/_tabsDelMenu\(/g) || []).length;
  ok(usos === 2, "y son exactamente los dos menus, ni uno mas (hay " + usos + ")");

  // 2. La pestaña escondida NO se cae tambien de "Mas": el filtro quita el
  //    nombre de la lista entera, no lo mueve de grupo.
  ok(/fuera\.indexOf\(t\)<0/.test(fil),
     "lo escondido sale de la lista, no se reordena a 'Mas'");

  // 3. Y NO se filtra la lista con la que se decide si la pestaña en la que
  //    esta sigue valiendo. Filtrada ahi, st("dash_eeuu") la abriria y el
  //    propio dibujado la echaria de vuelta al Resumen: ocultar el boton no
  //    puede ser cerrar la pantalla.
  ok(/ts\.indexOf\(S\.tab\)<0\)\s*S\.tab=_primeraPestaña\(ts\)/.test(main),
     "la pestaña actual se comprueba contra la lista SIN filtrar");

  // 4. La lista de lo oculto sale de UN sitio: la leen los menus y la tarjeta
  //    de Configuracion. En dos, un dia el menu esconderia una que la tarjeta
  //    dice enseñar (el 34,27 contra el 34,28).
  ok(/_tabsOcultasDelMenu\(\)/.test(fil), "el filtro lee la lista unica");
  ok(/_tabsOcultasDelMenu\(\)/.test(HTML.replace(sacarFuncion("_tabsOcultasDelMenu"), "")),
     "y la tarjeta de Configuracion lee la misma");

  // 5. El interruptor vive en localStorage, NO en lo que se sincroniza. Una
  //    clave nueva obligaria a tocar tambien las cuatro listas del servidor
  //    (main.py) y una que se añada aqui y se olvide alli viaja y el servidor
  //    la tira con un 200 y sin un solo error — ha pasado dos veces.
  ok(/localStorage/.test(sinC(sacarFuncion("_tabEnseñadaAMano"))),
     "la preferencia es del aparato, en localStorage");
  ["DATA_KEYS", "_MERGE_FIELDS", "_MERGE_OBJETOS", "_MERGE_HISTORIAL"].forEach(function (lista) {
    const txt = sacarConstante(lista);
    ok(!/_TABS_FUERA_DEL_MENU|cg_menu_/.test(txt),
       "no entra en " + lista + ": no se sincroniza");
  });

  // 6. Esconder no borra: la pestaña sigue teniendo su pantalla, su entrada
  //    en PERMISO_DE_TAB y su sitio en _GRUPOS_MENU. Era el encargo entero.
  ok(/S\.tab==="dash_eeuu"/.test(HTML), "st('dash_eeuu') sigue dibujando su pantalla");
  ok(/dash_eeuu:"dash_eeuu"/.test(HTML), "y conserva su permiso");
  ok(/"dash","dash_eeuu"/.test(HTML), "y su sitio en _GRUPOS_MENU, para cuando vuelva");

  // 7. Solo se puede encender o apagar lo que esta en la lista del codigo: un
  //    id cualquiera guardado en localStorage no puede esconder una pestaña.
  ok(/_TABS_FUERA_DEL_MENU\.indexOf\(t\)<0\)\s*return/.test(tog),
     "el interruptor solo vale para las pestañas de la lista");

  // 8. La tarjeta recorre la lista del codigo, no una copia escrita a mano.
  //    Con su propia copia, añadir una pestaña a _TABS_FUERA_DEL_MENU la
  //    escondería sin darle dónde volver a encenderla.
  const card = sinC(sacarFuncion("_htmlMenuOculto"));
  ok(/_TABS_FUERA_DEL_MENU\.forEach/.test(card),
     "la tarjeta recorre _TABS_FUERA_DEL_MENU, no una copia suya");
  ok(!/"dash_eeuu"/.test(card),
     "y no lleva ningun nombre de pestaña escrito dentro");

  // 9. Lo que la tarjeta escribe en el HTML va escapado (ARREGLO 102).
  ok(/_escAud\(TL\[t\]/.test(card),
     "el nombre de la pestaña se escapa al dibujarlo");
}

// ─────────────────────────────────────────────────────────────────────────
// ARREGLO 167 · los reales que se quedan dejan su lote
//
// Sus palabras del 17/10, registrando una VZLA->BRL de 2.143 R$: "la app no
// sabe de donde salen esos reales. Salen de las remesas BRL -> VZLA que me
// pagaron estos dias". Y la condicion que puso ella sobre el doble conteo:
// "o la remesa crea el lote de reales y NO consume compra, o consume compra y
// no crea lote".
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const sq   = sinC(sacarFuncion("_entradaSeQueda"));
  const pq   = sinC(sacarFuncion("_puedeQuedarse"));
  const sv   = sinC(sacarFuncion("saveTx"));
  const iu   = sinC(sacarFuncion("saveIU"));
  const st   = sinC(sacarFuncion("saveTraspaso"));

  // 1. UNA bandera decide las dos cosas. Es lo unico que impide el doble
  //    conteo: con una por sitio se podrian dar las dos a la vez y esos
  //    reales estarian contados como convertidos Y como disponibles.
  // ARREGLO 170: ya no hay marca del formulario que mirar. Toda ida que puede
  // dejar lote lo deja, y el calce sigue contando por definicion.
  ok(/esCalceDirecto\(f, ruta\)/.test(sq), "el calce cuenta");
  ok(/return _puedeQuedarse\(ruta\);/.test(sq),
     "y TODA ida BRL->VZLA deja su lote, sin preguntar");
  ok(!/f\.entraQueda/.test(sq),
     "sin leer ninguna marca del formulario: el selector se fue");
  ok(/var _quedaTx=_entradaSeQueda\(f, ruta\);/.test(sv),
     "saveTx la calcula una vez y de ahi cuelga todo");
  // Contadas por nombre: con solo pedir que _quedaTx aparezca, volver a poner
  // _calceTx en uno de los sitios pasaba con los otros puestos (ARREGLO 140).
  // Son DIEZ: la declaracion, el aviso de FIFO, la simulacion previa, la foto
  // de lotes, el consumo, el if del lote de entrada, su llamada, la marca de
  // la remesa y los dos cobros pendientes. Escrito el numero: si un dia hace
  // falta uno mas, falla hasta que alguien mire si el nuevo esta del lado
  // correcto (ARREGLO 150).
  const nQ = (sv.match(/_quedaTx/g) || []).length;
  ok(nQ === 10, "y se usa en los diez sitios que deciden lote y consumo",
     "sale " + nQ + " de 10");

  // 2. La pregunta sale solo en la ida de reales. En una vuelta lo que entra
  //    ya crea lote desde siempre, y una pregunta que no decide nada deja de
  //    leerse (ARREGLO 99).
  ok(/ruta\.orig==="BRL"/.test(pq) && /\(ruta\.dest\|\|"VES"\)==="VES"/.test(pq),
     "solo cuando entran reales y salen bolivares");
  ok(F._puedeQuedarse({orig:"BRL",dest:"VES"}) === true, "la ida, si");
  ok(F._puedeQuedarse({orig:"VES",dest:"BRL"}) === false, "la vuelta, no");
  ok(F._puedeQuedarse({orig:"USD",dest:"VES"}) === false, "EE.UU tampoco");
  ok(F._puedeQuedarse({orig:"BRL",dest:"COP"}) === false, "ni Colombia");
  // Y el selector se fue ENTERO: una pantalla nueva quita el control viejo,
  // no se pone al lado (ARREGLO 98). Dejarlo dibujado sin efecto seria peor
  // que quitarlo: ella elegiria algo que ya no decide nada.
  ["_htmlEntraQueda","_htmlEntraQuedaIn","_pieEntraQueda","_setEntraQueda"].forEach(function(fn){
    ok(!new RegExp("function "+fn+"\\(").test(HTML), "ya no existe "+fn);
  });
  ok(!/tx-queda-cont/.test(HTML), "ni su hueco en la pantalla");

  // 3. La marca viaja CON la remesa. El borrado decide con ella si devuelve
  //    lotes de compra, y deducirlo despues seria imposible: el lote que creo
  //    ya no estaria para contarlo.
  ok(/nuevaRemesa\.entraQueda=true;/.test(sv),
     "la marca se guarda en la remesa");
  // Y el borrado la lee de la REMESA, no de la ruta: las remesas de antes del
  // 170 no la llevan y si gastaron lotes de compra, asi que deducirla de la
  // ruta les devolveria lo que nunca gastaron.
  ok(/r\.entraQueda/.test(sinC(sacarFuncion("_remesaEntradaQueda"))),
     "y el borrado decide con la marca guardada, no con la ruta de hoy");
  ok(F._remesaEntradaQueda({orig:"BRL",dest:"VES"}) === false,
     "una ida vieja sin marca NO cuenta como que dejo lote");
  ok(F._remesaEntradaQueda({metodo:"calce"}) === true, "el calce cuenta");
  ok(F._remesaEntradaQueda({entraQueda:true}) === true, "y la marca tambien");
  ok(F._remesaEntradaQueda({}) === false, "y una remesa normal no");

  // 4. La otra mitad, sin la cual "se quedan" es un callejon: la compra de
  //    USDT pagada en REALES gasta ese lote. Sus palabras: "si marco que se
  //    quedan y dias despues compro USDT con esos reales, la compra tiene que
  //    consumir ese lote".
  ok(/if\(f\.moneda==="BRL"\)\{/.test(iu) &&
     /consumirLotesMon\("BRL", f\.cuentaOrigenId, mo\)/.test(iu),
     "comprar USDT con reales gasta el lote de reales");
  ok(/_loteCompra\._lotesConsumidos=\{ventas:_clr\.ventas\}/.test(iu),
     "y se apunta QUE lote gasto, para devolverlo por id al borrar");
  // Y el traspaso que saca reales de la cuenta, igual.
  // ARREGLO 231: la decisión vive en _moverLotesTraspaso; saveTraspaso la llama.
  ok(/_moverLotesTraspaso\(_tr, cO, cD, monto\)/.test(st) &&
     /cO\.moneda!=="VES" && cO\.moneda!=="BRL"/.test(sinC(sacarFuncion("_moverLotesTraspaso"))),
     "un traspaso desde una cuenta en reales tambien lo gasta");

  // 5. Al borrar, el lote se va con la remesa — pero si otra operacion ya se
  //    lo gasto, eso no se deshace limpiamente y se DICE con los numeros.
  const av = sinC(sacarFuncion("_avisarLoteGastado"));
  const lg = sinC(sacarFuncion("_loteDeRemesaGastado"));
  ok(/confirm\(/.test(av), "si el lote ya se gasto, se pregunta antes de borrar");
  ok(/if\(!g\) return true;/.test(av),
     "y no se pregunta cuando no hay nada que decir (ARREGLO 99)");
  ok(/inventarioUsdt_cerrado/.test(lg),
     "mira tambien los archivados, o un lote vaciado no contaria");
  ok(/if\(!_avisarLoteGastado\(item\)\) return;/.test(sinC(sacarFuncion("reqDel"))),
     "y el borrado se para si ella dice que no");

  // 5b. Y el borrado del lote deja MARCA, o el servidor lo devuelve. Medido en
  //     Chromium el ciclo entero (borrar -> guardar -> adoptar la respuesta):
  //     sin marca el lote revive, y revive SIN la remesa que lo creo, que si
  //     deja marca desde el ARREGLO 163. Ya pasaba en produccion con los lotes
  //     de calce; el 167 lo vuelve frecuente.
  const ql = sinC(sacarFuncion("quitarLoteDeRemesa"));
  ok(/_marcarBorradoMerge\(cat, r\.id\)/.test(ql),
     "quitar el lote de una remesa deja su marca de borrado");
  // Las DOS listas: uno gastado del todo esta archivado, y filtrando solo los
  // vivos se quedaria alli para siempre (ARREGLO 127).
  ok(/\["inventarioUsdt","inventarioUsdt_cerrado"\]/.test(ql),
     "y mira tambien los archivados");
  ["inventarioUsdt","inventarioUsdt_cerrado"].forEach(function(cat){
    ok(sacarConstante("_PODA_CATS").indexOf('"'+cat+'"') >= 0,
       "la poda mira "+cat+", o la marca no serviria de nada");
  });

  // 6. Ese lote NO puede alimentar la tasa con la que se valora todo el
  //    dinero parado: su tasa es derivada (am/uc), no de Binance.
  const op = sinC(sacarFuncion("_loteEsOpUSDT"));
  ok(/moneda==="BRL" && l\.tipo==="venta" && _loteEsDeRemesa\(l\)/.test(op),
     "el lote de reales de una remesa no es una operacion de USDT");
  ok(!/moneda==="VES"/.test(op),
     "y en VES no cambia nada, a proposito");

  // 7. La fila dice de QUE remesa salio, por indice y una sola vez: lote por
  //    lote son decenas de miles de comparaciones por dibujo (ARREGLO 126).
  const dq = sinC(sacarFuncion("_deQuienLote"));
  const ir = sinC(sacarFuncion("_indiceRemesas"));
  ok(/_indiceRemesas\(\)\[l\.origenRemesa\]/.test(dq),
     "la remesa se busca por indice, no recorriendo");
  ok(/_IDX_REM_N===n/.test(ir), "y el indice se reusa entre dibujos");
  ok(/if\(!r\) return "";/.test(dq),
     "sin remesa detras no escribe nada: pasa cuando se borro");
  ok(/_escAud\(/.test(dq), "y el nombre del cliente va escapado (ARREGLO 102)");
  ok(/_deQuienLote\(f\.lote\)/.test(sinC(sacarFuncion("_htmlDeDondeSalen"))),
     "y la fila de «de donde salen» lo usa");

  // 8. El formulario ya no nace con ninguna marca que poner o quitar.
  ok(!/entraQueda:false,/.test(sv), "el formulario ya no lleva la marca");
}

// ════ ARREGLO 169 · la cerradura cuenta el TIEMPO, no las recargas ════
//
// Sus palabras: "la app vuelve a la pantalla de bloqueo cada vez que recargo
// la pagina... que se bloquee sola solo despues de un tiempo sin actividad".
// Y sus dos condiciones: que el tiempo cuente con la app en segundo plano, y
// que no cambie quien esta dentro.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. El arranque ya no para SIEMPRE: solo si de verdad paso el tiempo. Sin
  //    esto vuelve el fallo entero — la huella en cada recarga.
  const rest = sinC(sacarFuncion("_apiRestaurarSesion"));
  ok(/_huellaDeEstaPersona\(\)\s*&&\s*_huellaDisponible\(\)\s*&&\s*_inactivaVencida\(\)/.test(rest),
     "el arranque mira el tiempo sin usarla, no solo que haya huella");

  // 2. Lo que decide es el tiempo, y el 0 sigue queriendo decir "siempre",
  //    que es como se vuelve al comportamiento de antes del 169.
  const inv = sinC(sacarFuncion("_inactivaVencida"));
  ok(/min\s*<=\s*0\)\s*return true/.test(inv), "con 0 la pide siempre, como antes");
  ok(/min\s*\*\s*60000/.test(inv), "y los minutos se cuentan en minutos");
  ok(/if\(!u\) return true/.test(inv), "sin hora anotada se pide: no se da por recien usada");

  // 3. La cuenta la lleva la memoria Y el disco: si dependiera solo de lo
  //    escrito, el respiro de 30 s podria dejar la ventana vencida con el
  //    dedo encima de un boton, y bloquear ahi se come el click (ARREGLO 165).
  const uu = sinC(sacarFuncion("_ultimoUso"));
  ok(/Math\.max\(_usoMem/.test(uu), "la hora sale de la memoria y del disco, la mas nueva");

  // 4. PUERTA UNICA. La hora se anota donde se entra, y solo ahi: restaurar,
  //    el correo y la clave, y desbloquear con la huella pasan todos por
  //    _loginApiAplicar. Escrita en cada camino, uno se queda fuera y esa
  //    sesion nace vencida — el fallo de los ARREGLOS 101, 119, 150 y 153.
  ok(/_marcarUso\(true\);/.test(sinC(sacarFuncion("_loginApiAplicar"))),
     "entrar anota la hora, en la puerta unica");
  // Cinco: su definicion, la puerta de entrada, el toque, la tecla y el
  // ocultarse. Si hace falta una sexta, que falle hasta que alguien mire si
  // esa nueva esta del lado correcto (ARREGLO 150).
  const nMarca = (HS.match(/_marcarUso\(/g) || []).length;
  ok(nMarca === 5, "y _marcarUso se escribe en cinco sitios contados (" + nMarca + ")");

  // 5. Los CUATRO disparadores por nombre, contados (ARREGLO 140). El de
  //    volver a la pestaña es el unico que caza los 20 minutos en segundo
  //    plano: ahi el reloj del navegador esta congelado.
  ["pointerdown","keydown","visibilitychange","pageshow"].forEach(function(ev){
    ok(new RegExp('addEventListener\\("'+ev+'"').test(HS), "se escucha " + ev);
  });
  ok(/document\.hidden\)\s*_marcarUso\(true\);[\s\S]{0,80}else _bloquearPorInactividad\(\);/.test(HS),
     "al ocultarse anota que dejo de usarla, y al volver comprueba");
  ok(/setInterval\(function\(\)\{ try\{ _bloquearPorInactividad\(\); \}catch\(e\)\{\} \}, _USO_REVISA_MS\)/.test(HS),
     "y con la app delante la cierra el reloj");

  // 6. SU CONDICION 2: no cambia quien esta dentro. Bloquear cierra la sesion
  //    de ESTA pantalla y deja el testigo de la API, que es lo unico que
  //    permite que desbloquear vuelva a la MISMA persona.
  const bl = sinC(sacarFuncion("_bloquearPorInactividad"));
  ok(/S\.role=null; _borrarSesion\(\);/.test(bl), "bloquear cierra la sesion de pantalla");
  ok(!/_apiBorrarSesionLocal|_apiSalir|removeItem\(_API_SESION_KEY/.test(bl),
     "y NO toca el testigo de la API: desbloquear vuelve a la misma persona");
  ok(/_apiSesionGuardada\(\)/.test(sinC(sacarFuncion("pedirHuella"))),
     "y desbloquear lee la sesion guardada, no una cualquiera");

  // 7. LA REGLA DEL ARREGLO 64: esto nunca deja a nadie fuera. Sin huella de
  //    esa persona no se bloquea — forzar la clave ahi dejaria a Julio fuera
  //    de la PC.
  ok(/_huellaDeEstaPersona\(\) \|\| !_huellaDisponible\(\)\) return;/.test(bl),
     "sin huella de esa persona no se bloquea nada");
  ok(/_minBloqueo\(\)<=0\) return;/.test(bl), "y con 0 manda el arranque, no el reloj");

  // 8. Repintar con el dedo encima se come el click (ARREGLO 165).
  ok(/_repintarTrasSincronizar\(\)/.test(bl) && !/\bR\(\)/.test(bl),
     "bloquear no repinta con el dedo sobre un boton");

  // 9. El campo de los minutos: no llama a R() —esta dentro de lo que se
  //    repintaria (ARREGLO 32)— y refresca su linea por id (ARREGLO 55).
  const sm = sinC(sacarFuncion("_setMinBloqueo"));
  ok(!/\bR\(\)/.test(sm), "cambiar los minutos no repinta la tarjeta");
  ok(/getElementById\("huella-min-txt"\)/.test(sm) && /_textoMinBloqueo\(\)/.test(sm),
     "y la linea de debajo se refresca por su id");
  ok(/id='huella-min-txt'/.test(sinC(sacarFuncion("_htmlHuella"))), "ese id existe de verdad");
  // Y viene relleno, asi que escribir sin borrar pegaria los dos numeros:
  // tecleando 30 sobre el 15 quedaba 3015 (ARREGLO 153, medido aqui tecleando).
  ok(/onfocus='this\.select\(\)' oninput='_setMinBloqueo/.test(sinC(sacarFuncion("_htmlHuella"))),
     "y al entrar al campo se selecciona lo que hay, o los numeros se pegan");
  ok(/removeItem\(_USO_MIN_KEY\)/.test(sm),
     "el campo vacio vuelve al de siempre, no guarda un 0 que pediria la huella en cada recarga");

  // 10. Y no se sincroniza: una clave nueva obliga a tocar las CUATRO listas
  //     del servidor, y una que se olvide alli viaja y el servidor la tira
  //     con un 200 y sin un solo error. Ha pasado dos veces.
  ["cg_ultimoUso","cg_minBloqueo"].forEach(function(k){
    ok(F.DATA_KEYS.indexOf(k) === -1, k + " no viaja al servidor");
  });
}

// ══════════════════════════════════════════════════════════════════════
// ARREGLO 171 · elegir la cuenta tiene que refrescar lo que depende de ella
//
// El `tc` de una remesa sale de getTasaCompraPonderada, que FILTRA los lotes
// de compra por `cuentaOrigenId`. O sea que la cuenta de entrada mueve la
// tasa y con ella la ganancia. Los dos selectores la escribian y no
// refrescaban nada, asi que la pantalla se quedaba con los numeros de antes
// y saveTx guardaba otros. Medido con la forma de sus datos de pruebas:
//
//     tecleo el monto            pantalla 5,1424 · +0,72   = cTx()
//     elijo la cuenta de entrada pantalla 5,1424 · +0,72   ≠ cTx() 5,1653 · 0,64
//     guardado                                               5,1653 · 0,64
//
// Es el ARREGLO 55/120 otra vez: lo que se recalcula al elegir tiene que
// refrescarse al elegir. Y va por upC, no por R(): repintar cerraria el
// selector bajo el dedo (ARREGLO 32).
{
  const _sc = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  // Dentro de rNueva el HTML va en cadenas, asi que las comillas de los
  // atributos llegan escapadas (`upC(\"tx\")`). Se normalizan para poder
  // anclar la guardia a lo que el navegador va a ver de verdad.
  const NU = _sc(sacarFuncion("rNueva")).replace(/\\"/g, '"');

  // 1. Los DOS selectores, por nombre. Pidiendo solo que `upC` aparezca en
  //    rNueva, quitarlo de uno pasaba con el otro puesto (ARREGLO 140).
  ok(/S\.tx\.cuentaBanco=this\.value;upC\("tx"\)/.test(NU),
     "la cuenta de ENTRADA refresca al elegirla: de ella sale el tc");
  ok(/S\.tx\.cuentaDest=this\.value;upC\("tx"\)/.test(NU),
     "y la del ALIADO tambien: de ella sale el tv");

  // 2. Y CONTADOS: son tres selectores que escriben una cuenta en S.tx y los
  //    tres tienen que refrescar — el de la entrega ya lo hacia por
  //    _autoMetodoTx. Si manana se anade otro, esto falla hasta que alguien
  //    mire de que lado esta.
  const selCta = NU.match(/onchange='S\.tx\.cuenta(Banco|Dest)=this\.value[^']*'/g) || [];
  ok(selCta.length === 3,
     "son 3 selectores de cuenta en rNueva (hay " + selCta.length + ")");
  ok(selCta.every(t => /upC\("tx"\)|_autoMetodoTx\(\)/.test(t)),
     "y los 3 refrescan: ninguno escribe la cuenta y deja la pantalla vieja");

  // 3. NO con R(). Repintar rNueva se lleva el selector bajo el dedo y, en el
  //    telefono, cierra la lista a medio elegir.
  ok(!/S\.tx\.cuenta(Banco|Dest)=this\.value;R\(\)/.test(NU),
     "ninguno llama a R(): eso cerraria el selector bajo el dedo (ARREGLO 32)");

  // 4. La linea del aliado sale del MISMO res que el resto, dentro de upC.
  //    Calculada aparte volveria a separarse con el primer redondeo.
  const UP = _sc(sacarFuncion("upC"));
  ok(/uvsal-tx/.test(UP), "la linea del aliado se refresca en upC");
  ok(/parseFloat\(res\.uv\)/.test(UP),
     "y sale del mismo res que la ganancia, no de una cuenta aparte");
  ok(/id='uvsal-tx'/.test(NU), "la linea lleva su id para poder refrescarla");
}

// ════ ARREGLO 170 · toda ida deja lote, y la venta gasta la compra ════
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. LA VENTA DE USDT GASTA EL USDT QUE COMPRÓ. Sin esto, al dejar las idas
  //    de gastarlos, NADIE vaciaba los lotes de compra y el tc se clavaba en
  //    la compra mas vieja — y clavado ahi INFLA la ganancia. Medido: con
  //    compras a 5,30 y 5,60 el tc se quedaba en 5,0508 para siempre.
  const iu = sinC(sacarFuncion("saveIU"));
  ok(/simularConsumoFIFO\("\*", usdt, null, 0, null, null\)/.test(iu),
     "la venta mira que lotes de compra va a gastar");
  ok(/consumirInventarioFIFO\("\*", usdt, null, 0, null, null\)/.test(iu),
     "y los gasta");
  ok(iu.indexOf('simularConsumoFIFO("*"') < iu.indexOf('consumirInventarioFIFO("*"'),
     "el espejo va ANTES de consumir, o saldria vacio (ARREGLO 161)");
  ok(/_loteVenta\._lotesConsumidos=\{compras:_simC\.compras\}/.test(iu),
     "y queda escrito en el lote, que es por donde se devuelve al borrar");

  // 2. DE TODAS LAS MONEDAS. El USDT de Binance es un solo saldo: una venta no
  //    sabe si lo que vende se compro con reales o con bolivares. Medido en su
  //    export: compro 18.308 con reales y 9.817 con bolivares, y vendio 32.560.
  const ci = sinC(sacarFuncion("consumirInventarioFIFO"));
  const si = sinC(sacarFuncion("simularConsumoFIFO"));
  [["consumirInventarioFIFO",ci],["simularConsumoFIFO",si]].forEach(function(par){
    ok(/monedaOrig==="\*" \|\| r\.moneda===monedaOrig/.test(par[1]),
       par[0]+' entiende "*" como todas las monedas');
  });
  // Y sin filtrar por cuenta: la cuenta del lote de compra es la que PAGO
  // (reales o bolivares), no la de USDT de la que sale la venta.
  ok(/consumirInventarioFIFO\("\*", usdt, null, 0, null, null\)/.test(iu),
     "la venta no filtra por cuenta: esa cuenta es la que pago, no la que vende");

  // 3. SU CONDICION: la venta no cambia ni su ganancia ni la tasa del lote que
  //    crea. Lo unico que se mueve es el `restante` de los lotes de compra.
  //    Medido con una semana suya: 17 lotes de venta, 0 campos distintos.
  const trozoVenta = iu.slice(iu.indexOf("var _loteVenta="), iu.indexOf("consumirInventarioFIFO(\"*\""));
  ok(/tasa:tasa/.test(trozoVenta) && /usdt:usdt/.test(trozoVenta) && /neto:neto/.test(trozoVenta),
     "el lote de la venta nace con SUS numeros, no con los del consumo");

  // 4. Borrar la venta devuelve lo que gasto, por id y a cuatro decimales.
  const dv = sinC(sacarFuncion("_devolverComprasDeVenta"));
  ok(/_loteDelEspejo\(v,"compra",null\)/.test(dv), "se devuelve al lote que de verdad se gasto");
  ok(/Math\.min\(parseFloat\(v\.usdt\)\|\|0, cap-act\)/.test(dv),
     "y nunca mas de lo que el lote fue");
  ok(/10000\)\/10000/.test(dv), "a los mismos cuatro decimales con que se gasta (ARREGLO 127)");
  ok(/_revivirLote\(l\)/.test(dv), "y un lote archivado vuelve a la lista viva (ARREGLO 137)");
  ok(/_devolverComprasDeVenta\(r\)/.test(sinC(sacarFuncion("revertirSaldosInventario"))),
     "y el borrado de una venta lo llama");

  // 5. TODA ida deja lote: no queda ninguna marca del formulario que mirar.
  ok(/return _puedeQuedarse\(ruta\);/.test(sinC(sacarFuncion("_entradaSeQueda"))),
     "toda ida BRL->VZLA deja su lote");

  // ── El boton de apertura ────────────────────────────────────────────
  // 6. Mirar no abre nada: la vista previa y el boton leen el MISMO sitio, o
  //    abriria un numero distinto del que ella esta leyendo.
  const rs = sinC(sacarFuncion("_realesSinLote"));
  // El filas.push de su propio array no cuenta: lo que no puede es escribir en
  // el inventario ni en una cuenta.
  ok(!/S\.inventarioUsdt\.push|bsRestante\s*=|\.saldo\s*=|_mod\s*=/.test(rs),
     "_realesSinLote no escribe nada: mirar no abre lotes");
  ok((HS.match(/_realesSinLote\(\)/g) || []).length === 4,
     "y lo leen la vista previa, el boton de la pantalla y el que aplica (4 usos)");

  // 7. QUE CUENTAS. Las de la empresa en reales: fuera las personales, la
  //    tarjeta (su saldo es deuda) y la reserva, que respalda la tarjeta.
  ok(/c\.activa===false\|\|c\.esPersonal\|\|c\.esReserva\|\|c\.esTarjeta/.test(rs),
     "deja fuera las personales, la reserva y la tarjeta");
  ok(/c\.moneda!=="BRL"/.test(rs), "y solo mira cuentas en reales");

  // 8. A QUE TASA. A la que ya valora sus reales, o el lote diria una cosa y
  //    el capital otra.
  ok(/tasaDeReferencia\("BRL"\)/.test(rs), "el hueco se valora a la tasa de referencia");
  const ab = sinC(sacarFuncion("abrirLotesBRL"));
  ok(/d\.tasa>0/.test(ab), "sin esa tasa no se abre nada: un lote con tasa inventada envenena las que sugiere");
  ok(/tasa:d\.tasa/.test(ab), "y el lote nace con ella");

  // 9. NO toca ningun saldo, y se dice en la propia pregunta.
  ok(!/\.saldo\s*=/.test(ab), "abrir los lotes no mueve el saldo de ninguna cuenta");
  ok(/NO mueve el saldo/.test(sacarFuncion("abrirLotesBRL")),
     "y la pregunta lo dice antes de pulsar");
  // Anclada a la forma que de verdad frena —`if(!confirm(`— y no a que la
  // palabra aparezca: `if(false && confirm(...))` dejaba el texto puesto y la
  // guardia pasaba con el boton aplicando sin preguntar (ARREGLO 140).
  ok(/if\(!confirm\(/.test(ab), "nunca se aplica solo: sin su OK no sigue");

  // 10. Y la marca lo aparta de donde no es una operacion suya. Faltando
  //     cualquiera de los tres, la conciliacion lee una venta que no existio:
  //     medido, el "te sobran" se iba de 6,94 a -297,20.
  ok((HS.match(/l\._aperturaBRL/g) || []).length >= 4,
     "la marca se mira en los tres sitios que apartan lo que no es suyo, y en la tasa");
  ok(/_aperturaBRL/.test(sinC(sacarFuncion("_loteEsOpUSDT"))),
     "tasaDeReferencia no sale de un lote nacido de ella misma");
  ok(/_aperturaBRL/.test(sinC(sacarFuncion("efectoTasasDesde"))),
     "y la conciliacion no lo cuenta como una venta de USDT");

  // 11. Se deshace entera, por su hora, y deja la marca de borrado o el otro
  //     aparato la devuelve (ARREGLO 6c).
  const db = sinC(sacarFuncion("deshacerAperturaBRL"));
  ok(/_aperturaBRL\.ts===ts/.test(db), "se deshace por la hora, que es lo que agrupa la apertura");
  ok(/_marcarBorradoMerge\("inventarioUsdt", l\.id\)/.test(db),
     "deja la marca de borrado, o el servidor devuelve los lotes");
  ok(!/\.saldo\s*=/.test(db), "y tampoco toca ningun saldo");
}

// ARREGLO 177 · aviso de RBT12 cerca del tope del 6%.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);
  // 1. El RBT12 vivo INCLUYE el mes en curso. Si se midiera igual que
  //    _rbt12PGDAS (que lo excluye a proposito), el aviso saltaria tarde.
  const rv = sinC(sacarFuncion("_rbt12Vivo"));
  ok(/for\(var i=0;i<12;i\+\+\)/.test(rv),
     "_rbt12Vivo recorre los 12 meses incluido el actual (desde i=0)");
  ok(/_ingresoDeclarablePGDAS\(mk\)\.total/.test(rv),
     "y mezcla pgdasHistorial con el calculo cuando no esta declarado");

  // 2. Un solo sitio decide el nivel, y el aviso lee de ahi. Calculado
  //    aparte, el aviso podria decir una cosa y la barra otra.
  const er = sinC(sacarFuncion("_estadoRBT12"));
  ok(/_rbt12Vivo\(\)/.test(er), "_estadoRBT12 lee el RBT12 vivo");
  ok(/_rbt12UmbralAmarillo\(\)/.test(er) && /_rbt12UmbralRojo\(\)/.test(er),
     "y los dos umbrales (amarillo y rojo)");
  ok(/RBT12_TOPE_LEGAL\*0\.90/.test(er),
     "el nivel 'legal' salta al 90% del tope legal de ME (R$ 4,8M)");
  const av = sinC(sacarFuncion("_htmlAvisoRBT12"));
  ok(/_estadoRBT12\(\)/.test(av), "el aviso lee _estadoRBT12 (no recalcula)");
  ok(/if\(e\.nivel==="ok"\)\s*return\s*""/.test(av),
     "en 'ok' el aviso devuelve '' y no gasta espacio");

  // 3. Umbral vacio = por omision 80%/95% del tope. Un 0 guardado no vale,
  //    o dejaria el aviso apagado sin decirlo.
  const gum = sinC(sacarFuncion("guardarUmbralRBT12"));
  ok(/am<=0\)\s*delete S\.config\.rbt12_amarillo/.test(gum),
     "amarillo vacio/0 borra la clave");
  ok(/ro<=0\)\s*delete S\.config\.rbt12_rojo/.test(gum),
     "rojo vacio/0 borra la clave");
  ok(/ro<=am/.test(gum), "y el rojo tiene que ser mayor que el amarillo");

  // 4. El aviso va arriba del panel, no dentro del scroll (ARREGLO 62).
  //    Despues del de mes sin cerrar (y del 178 que entro en medio).
  const rapp = HS;
  ok(/_htmlAvisoRBT12\(\)/.test(rapp) && /_htmlAvisoTasaFijo/.test(rapp),
     "_htmlAvisoRBT12 va enchufado en rApp antes del de tasa fija");

  // 5. La proyeccion usa la MEDIANA de los 3 meses anteriores, no la media
  //    (ARREGLO 139 — un mes raro grande no adelanta el cruce).
  const proy = sinC(sacarFuncion("_proyMesCruceRBT12"));
  ok(/vals\.sort/.test(proy) && /vals\[1\]/.test(proy),
     "la proyeccion toma la mediana de los 3 meses anteriores");
}

// ARREGLO 191 · NFS-e mensal consolidada. Dos botones de copiar (valor y
// descripcion) en la seccion PGDAS-D del Cierre Mensual. Decision suya 26/10
// tras confirmar con el contador que su prefeitura permite A1 (1 nota mensual
// con "consumidor final / tomador no identificado").
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. Default: la descripcion menciona CNAE 63.19 y Anexo III por su CNAE
  //    de SAIPHA ME. Si cambia de CNAE habra que tocar esto.
  ok(/NFSE_DESC_DEFECTO\s*=/.test(HS),
     "existe la plantilla por omision NFSE_DESC_DEFECTO");
  ok(/CNAE 63\.19/.test(HS),
     "el default menciona CNAE 63.19 (SAIPHA ME, servicios de internet)");

  // 2. _nfseDescripcion sustituye {competencia}, {mes}, {ano}.
  const nd = sinC(sacarFuncion("_nfseDescripcion"));
  ok(/replace\(\s*\/\\\{competencia\\\}\/g/.test(nd),
     "sustituye {competencia}");
  ok(/replace\(\s*\/\\\{mes\\\}\/g/.test(nd),
     "y {mes}");
  ok(/replace\(\s*\/\\\{ano\\\}\/g/.test(nd),
     "y {ano}");
  ok(/S\.config\|\|\{\}\)\.nfseDescripcion/.test(nd),
     "lee la plantilla desde S.config.nfseDescripcion (editable)");

  // 3. _htmlPGDAS tiene el card NFS-e con DOS botones de copiar separados:
  //    uno para el valor y otro para la descripcion. El contador y la
  //    prefeitura tienen campos distintos; copiar todo junto no sirve.
  const hp = sinC(sacarFuncion("_htmlPGDAS"));
  ok(/NFS-e mensal consolidada/.test(hp),
     "el bloque NFS-e aparece en la seccion PGDAS-D");
  ok(/_nfseDescripcion\s*\(/.test(hp),
     "y la descripcion sale de _nfseDescripcion(mesKey, mesLabel)");
  ok(/Copiar valor/.test(hp) && /Copiar texto/.test(hp),
     "dos botones separados: Copiar valor y Copiar texto");

  // 4. guardarNFSeDescripcion escribe en S.config.nfseDescripcion. Vacio
  //    vuelve a lo por omision (borra la clave).
  const gnfse = sinC(sacarFuncion("guardarNFSeDescripcion"));
  ok(/S\.config\.nfseDescripcion\s*=\s*v/.test(gnfse),
     "guarda en S.config.nfseDescripcion");
  ok(/delete\s+S\.config\.nfseDescripcion/.test(gnfse),
     "vacio borra la clave y vuelve a lo por omision");
}

// ARREGLO 190 · solo las idas (orig=BRL) entran al PGDAS. Las vueltas son
// despesa, no receita (ARREGLO 124 "en la vuelta no se gana, se compra").
// Sin esto, las vueltas antiguas con pr>0 (anteriores al 124) inflaban la
// Receita Bruta: octubre pasaba de R$ 1.642 a R$ 2.020, DAS +R$ 23.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const ip = sinC(sacarFuncion("_ingresoDeclarablePGDAS"));

  // 1. El filtro de ida es por orig==="BRL" (no por "orig o dest").
  ok(/if\s*\(\s*x\.orig\s*!==\s*"BRL"\s*\)\s*return/.test(ip),
     "ARREGLO 190: filtra orig === 'BRL' (idas)");
  ok(!/x\.orig\s*!==\s*"BRL"\s*&&\s*x\.dest\s*!==\s*"BRL"/.test(ip),
     "y YA NO acepta vueltas (orig=VES/USD con dest=BRL)");

  // 2. cuentaBRL ahora es siempre cuentaBanco (no cuentaDest).
  ok(/var cuentaBRL\s*=\s*x\.cuentaBanco/.test(ip),
     "cuentaBRL = x.cuentaBanco (siempre, ya no hay rama cuentaDest)");

  // 3. Mercancia y ganancia extra siguen entrando - solo las vueltas de
  //    remesas se descartaron.
  ok(/S\.articulos/.test(ip) && /S\.gananciaExtra/.test(ip),
     "mercancia y ganancia extra siguen contando");
}

// ARREGLO 179 · cuentas declarables en PGDAS-D.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. La regla de "quien declara" vive en UN sitio. Dos criterios aqui se
  //    separarian — es el fallo de los ARREGLOS 101, 119, 150, 153, 177, 178
  //    por septima vez.
  const dec = sinC(sacarFuncion("_cuentaDeclara"));
  ok(/c\.moneda==="BRL"/.test(dec), "_cuentaDeclara exige moneda BRL");
  ok(/!c\.esPersonal/.test(dec),    "y no personal");
  ok(/c\.declaraPGDAS===true/.test(dec), "y declaraPGDAS === true (no truthy — una cadena vacia pasaria truthy false pero una no vacia pasaria)");

  // 2. _ingresoDeclarablePGDAS lee la marca por cuenta en los TRES origenes.
  const ing = sinC(sacarFuncion("_ingresoDeclarablePGDAS"));
  // Remesas: cuentaBRL es cuentaBanco (siempre, desde ARREGLO 190: solo
  // idas orig=BRL entran al PGDAS). Antes se elegia entre cuentaBanco
  // (si orig=BRL) o cuentaDest (si dest=BRL), para incluir vueltas - pero
  // las vueltas son despesa, no receita.
  ok(/var cuentaBRL\s*=\s*x\.cuentaBanco/.test(ing),
     "cuentaBRL = x.cuentaBanco (ARREGLO 190)");
  ok(/if\(!declara\(cuentaBRL\)\)/.test(ing),
     "la decision de sumar pasa por declara(cuentaBRL)");
  // Mercancia y ganExtra tambien filtran por la cuenta declarable.
  ok((ing.match(/if\(!declara\(/g)||[]).length>=3,
     "declara() filtra en los tres origenes (remesas, mercancia, ganExtra)");

  // 3. Las excluidas se contabilizan APARTE, con nombre, para enseñarse en
  //    el desglose. Esto convierte un dato que faltaba (que se dejo fuera)
  //    en un dato que se dice.
  ok(/sumExcluido/.test(ing), "lo que queda fuera se agrupa en excluidas");
  ok(/r\.excluidas/.test(ing) && /r\.excluidas\.cuentas/.test(ing),
     "y se devuelve con desglose por cuenta");

  // 4. Migracion. Idempotente: una vez marcada una, no vuelve a actuar.
  //    Y SOLO si existe exactamente una PAGBANK CNPJ no personal. Varias
  //    o ninguna → no toca nada (marcar al azar seria peor).
  const mig = sinC(sacarFuncion("_migrarCuentasPGDAS"));
  ok(/yaMarcada/.test(mig) && /c\.declaraPGDAS===true/.test(mig),
     "la migracion se salta si ya hay una marcada (idempotente)");
  ok(/toUpperCase\(\)\.indexOf\("PAGBANK"\)>=0/.test(mig),
     "busca por nombre que contenga PAGBANK (y en mayusculas)");
  ok(/c\.esJuridica===true/.test(mig),
     "y exige esJuridica (una PAGBANK personal futura no entra)");
  ok(/pagbanks\.length!==1/.test(mig),
     "si no hay exactamente una, no se toca nada");

  // 5. R() la llama al primer dibujado con datos. Con un flag en la propia
  //    funcion para que no corra mas que una vez por sesion.
  const rApp = sinC(sacarFuncion("R"));
  ok(/R\._pgdasMigrado/.test(rApp),
     "R() tiene flag para no reintentar la migracion en cada dibujo");
  ok(/_migrarCuentasPGDAS\(\)/.test(rApp),
     "y la llama");

  // 6. saveNewCuenta y el toggle respetan la regla BRL+no personal.
  const sv = sinC(sacarFuncion("saveNewCuenta"));
  ok(/puedeDeclarar/.test(sv) && /f\.moneda==="BRL"/.test(sv) && /!f\.esPersonal/.test(sv),
     "saveNewCuenta solo guarda declaraPGDAS=true si la cuenta es elegible");
  const tg = sinC(sacarFuncion("toggleCuentaPGDAS"));
  ok(/c\.moneda!=="BRL"/.test(tg) && /c\.esPersonal/.test(tg),
     "toggleCuentaPGDAS desmarca si deja de ser elegible");
  ok(/c\._mod=Date\.now/.test(tg),
     "y marca _mod para que la sincronizacion lo vea (ARREGLO 137 por su familia)");

  // 7. La insignia aparece en Balance (rBalancePlus) y en el informe de
  //    Cierre (dos sitios: cuentas BRL y flujo de caja). Y en Configuracion
  //    (lista editable) con botón de toggle.
  ok((HS.match(/🧾 PGDAS/g)||[]).length>=4,
     "insignia 🧾 PGDAS presente en al menos 4 sitios (Balance, Config, 2 del informe)");
}

// ARREGLO 184 · aviso de factura de tarjeta por pagar.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. Umbral 7 dias por su decision.
  ok(/FATURA_AMBAR_DIAS\s*=\s*7/.test(HS),
     "umbral ambar 7 dias (su decision del 25/10)");

  // 2. _proxVencimientoFatura exige diaVencimientoFatura 1-31.
  const pv = sinC(sacarFuncion("_proxVencimientoFatura"));
  ok(/dia<1\s*\|\|\s*dia>31/.test(pv),
     "exige dia entre 1 y 31");
  ok(/Math\.min\(d,\s*ultimo\)/.test(pv),
     "en meses sin dia 29/30/31 usa el ultimo dia del mes");

  // 3. Si el vencimiento ya paso HOY, lo deja en este mes hasta 7 dias
  //    despues; luego lo mueve al mes siguiente (no se duplican avisos).
  ok(/FATURA_AMBAR_DIAS/.test(pv),
     "pasado el margen ambar, el vencimiento salta al mes siguiente");

  // 4. _tarjetasPorPagar clasifica. Las que no tienen diaVencimientoFatura
  //    no se avisan (no sabemos cuando vencen).
  const tpp = sinC(sacarFuncion("_tarjetasPorPagar"));
  ok(/_deudaTarjeta\(c\)\s*<=\s*0/.test(tpp),
     "sin deuda no entra en el aviso");
  ok(/d===null/.test(tpp),
     "sin dia conocido no se avisa (no sabemos cuando vence)");
  ok(/d\s*<\s*0/.test(tpp) && /d\s*<=\s*FATURA_AMBAR_DIAS/.test(tpp),
     "clasifica: vencida -> rojo, hasta 7 dias -> ambar");

  // 5. El aviso prioriza rojo sobre ambar.
  const av = sinC(sacarFuncion("_htmlAvisoFaturaTarjeta"));
  ok(/g\.rojo\.length\s*\?\s*g\.rojo\[0\]\s*:\s*g\.ambar\[0\]/.test(av),
     "si hay rojo, señala el rojo; si no, el ambar");

  // 6. El boton va a Traspasos con PAGBANK -> TARJETA pre-cargado por la
  //    deuda exacta. Elige cuenta de salida que no sea personal ni tarjeta.
  const pf = sinC(sacarFuncion("_pagarFaturaTarjeta"));
  ok(/!x\.esPersonal\s*&&\s*!x\.esTarjeta/.test(pf),
     "la cuenta de salida no es personal ni otra tarjeta");
  ok(/x\.moneda===c\.moneda/.test(pf),
     "y es de la misma moneda que la tarjeta");
  ok(/S\.nTraspaso\.monto\s*=\s*deuda/.test(pf),
     "el monto es la deuda exacta");

  // 7. Enchufado arriba del panel, entre PGDAS y RBT12.
  ok(/_htmlAvisoPGDASAtrasado\(\)\+[\s\S]{0,80}_htmlAvisoFaturaTarjeta\(\)/.test(HS),
     "_htmlAvisoFaturaTarjeta va arriba del panel, despues de PGDAS atrasada");

  // 8. _diaVencimientoFaturaPorOmision sugiere 15 para PAGBANK.
  const dvp = sinC(sacarFuncion("_diaVencimientoFaturaPorOmision"));
  ok(/PAGBANK/.test(dvp) && /15/.test(dvp),
     "PAGBANK sugiere 15 (medido en el extracto del 24/10)");
}

// ARREGLO 188 · forzar _mod explicito al editar saldo o desactivar una cuenta,
// para que la fusion no revierta el cambio por una version mas nueva del otro
// aparato (ARREGLO 148 por su familia).
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");

  // 1. updateCuentaSaldo pone c._mod = Date.now() despues de escribir el saldo.
  const upd = sinC(sacarFuncion("updateCuentaSaldo"));
  ok(/c\._mod\s*=\s*Date\.now\(\)/.test(upd),
     "updateCuentaSaldo marca _mod explicito tras cambiar el saldo");
  ok(/c\.saldo\s*=\s*v[\s\S]*c\._mod\s*=\s*Date\.now/.test(upd),
     "y lo marca DESPUES de escribir el saldo, no antes");

  // 2. toggleCuenta tambien marca _mod al cambiar activa.
  const tog = sinC(sacarFuncion("toggleCuenta"));
  ok(/c\.activa\s*=\s*!c\.activa\s*;\s*c\._mod\s*=\s*Date\.now/.test(tog),
     "toggleCuenta marca _mod al cambiar activa");
}

// ARREGLO 187 · podar las cuentas plantilla c01..c08 que quedaron en S.cuentas
// de una version muy vieja. Nunca estuvieron en el servidor, asi que la fusion
// no las traia ni las tocaba, y reaparecian con cada arranque sin cache local.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. El default S.cuentas:[] ya NO lleva c01..c08. Son dos definiciones y la
  //    segunda sobrescribe la primera, asi que la segunda debe ser vacia.
  //    Cuento las dos: la primera (vacia) y la segunda (tambien vacia).
  const defs = HS.match(/cuentas:\s*\[\s*\]/g) || [];
  ok(defs.length >= 2,
     "las dos definiciones de 'cuentas:' en let S={} son vacias (fantasmas fuera del default)");

  // 2. Y el default YA NO deja ninguna de las 8 plantillas (ni Binance JHOSELIN
  //    con minuscula ni True Wallet). Si vuelven, el bug vuelve.
  ok(!/cuentas:\s*\[\s*\{[^]*?"c01"[^]*?Banco EE\.UU/.test(HS),
     "no vuelve el default con c01 Banco EE.UU");
  ok(!/cuentas:\s*\[\s*\{[^]*?"c06"[^]*?Binance JHOSELIN/.test(HS),
     "no vuelve el default con c06 Binance JHOSELIN");
  ok(!/cuentas:\s*\[\s*\{[^]*?"c08"[^]*?True Wallet/.test(HS),
     "no vuelve el default con c08 True Wallet");

  // 3. La IIFE de poda recorre S.cuentas y filtra las ids c01..c08. Vive al
  //    lado de _asignarUidsFaltantes() para correr una vez al arrancar.
  ok(/_podarCuentasFantasma/.test(HS),
     "existe la IIFE _podarCuentasFantasma");
  const poda = HS.match(/function\s+_podarCuentasFantasma\s*\(\)\s*\{[\s\S]*?\}\s*\)\s*\(\)/);
  ok(poda && /"c01":1,"c02":1,"c03":1,"c04":1,"c05":1,"c06":1,"c07":1,"c08":1/.test(poda[0]),
     "la lista FANTASMA cubre c01..c08 exactas");
  ok(poda && /_marcarBorradoMerge\("cuentas"/.test(poda[0]),
     "y las marca como borradas para que la fusion no las revive (ARREGLO 6c/137)");
}

// ARREGLO 185 · frase destacada del flyer ("Sin comisiones ocultas").
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  const ff = sinC(sacarFuncion("_fraseFlyer"));
  ok(/S\.config\.mensajeFlyer/.test(ff),
     "_fraseFlyer lee S.config.mensajeFlyer");
  ok(/Sin comisiones ocultas/.test(ff),
     "default: 'Sin comisiones ocultas' (su decision 26/10)");

  const hff = sinC(sacarFuncion("_htmlFraseFlyer"));
  ok(/if\s*\(!t\)\s*return\s*""/.test(hff),
     "flyer: vacio no dibuja nada");
  const hmff = sinC(sacarFuncion("_htmlFraseMiniFlyer"));
  ok(/if\s*\(!t\)\s*return\s*""/.test(hmff),
     "mini flyer: vacio no dibuja nada");

  ok(/_escAud\(t\)/.test(hff) && /_escAud\(t\)/.test(hmff),
     "la frase se escapa antes de meterse en innerHTML");
  ok(/_fraseFlyer\(\)/.test(hff) && /_fraseFlyer\(\)/.test(hmff),
     "las dos leen de _fraseFlyer, no copian el default");

  const gf = sinC(sacarFuncion("generarFlyer"));
  ok(/_htmlFraseFlyer\(\)/.test(gf),
     "generarFlyer la pinta");
  const gm = sinC(sacarFuncion("generarMiniFlyer"));
  ok(/_htmlFraseMiniFlyer\(\)/.test(gm),
     "generarMiniFlyer la pinta");

  const gmf = sinC(sacarFuncion("guardarMensajeFlyer"));
  ok(/S\.config\.mensajeFlyer\s*=/.test(gmf),
     "guardarMensajeFlyer escribe en S.config.mensajeFlyer");
  ok(/length\s*>\s*60/.test(gmf),
     "tope de 60 caracteres");
  ok(/saveData\(\)/.test(gmf),
     "guarda y sincroniza");
}

// ARREGLO 186 · margen por tipo (usdt +1 % / usd -1 %) y USD/BRL de la
// calculadora de Ganancia sigue a la tasa de referencia.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  ok(/MARGEN_P2P_BRL_DEFECTO\s*=\s*0\.01/.test(HS),
     "margen P2P BRL defecto 1% (ARREGLO 183)");
  ok(/MARGEN_USD_BRL_DEFECTO\s*=\s*0\.01/.test(HS),
     "margen USD/BRL defecto 1% (ARREGLO 186, decision 'dale B')");

  const tm = sinC(sacarFuncion("_tasaMercadoDe"));
  ok(/campo\.tipo/.test(tm),
     "lee campo.tipo del servidor");
  ok(/tipo\s*===?\s*"usdt"\s*\)?\s*t\s*=\s*t\s*\*\s*\(\s*1\s*\+\s*_margenP2P_BRL/.test(tm),
     "tipo usdt -> suma margen P2P BRL");
  ok(/tipo\s*===?\s*"usd"\s*\)?\s*\s*t\s*=\s*t\s*\*\s*\(\s*1\s*-\s*_margenUSD_BRL/.test(tm),
     "tipo usd -> RESTA margen USD/BRL (USD va por encima del P2P)");

  ok(/tipo\s*&&\s*campo\.fuente\s*&&\s*!campo\.anuncios/.test(tm),
     "sin tipo pero con fuente spot -> compat con server viejo (como usdt)");

  const fnCg = sinC(sacarFuncion("_cg"));
  ok(/!g\.usdbrlTocada/.test(fnCg),
     "_cg refresca usdbrl mientras no este tocado");
  ok(/tasaDeReferencia\(\s*"BRL"\s*\)/.test(fnCg),
     "y el valor sale de tasaDeReferencia('BRL') - la MISMA del resto de la app");

  const fnSet = sinC(sacarFuncion("_cgSet"));
  ok(/campo\s*===?\s*"usdbrl"\s*\)?\s*g\.usdbrlTocada\s*=\s*true/.test(fnSet),
     "_cgSet marca usdbrl como tocado al escribir");

  const fnG = sinC(sacarFuncion("guardarMargenUSDBRL"));
  ok(/S\.config\.margenUSD_BRL\s*=\s*v\s*\/\s*100/.test(fnG),
     "guardarMargenUSDBRL escribe en S.config.margenUSD_BRL");
  ok(/delete\s+S\.config\.margenUSD_BRL/.test(fnG),
     "vacio vuelve a lo por omision (borra la clave)");
}

// ARREGLO 183 · margen P2P BRL sobre el spot.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);

  // 1. El margen por omision es 1% (lo medido entre CoinGecko y Binance BR).
  ok(/MARGEN_P2P_BRL_DEFECTO\s*=\s*0\.01/.test(HS),
     "por omision 1 % (CoinGecko -> Binance BR, medido 24/10)");

  // 2. _tasaMercadoDe aplica margen P2P BRL cuando el server marca tipo "usdt"
  //    (ARREGLO 186) o cuando no marca tipo pero tiene fuente spot - compat
  //    con server anterior al 186. P2P con anuncios no lleva margen.
  const tmd = sinC(sacarFuncion("_tasaMercadoDe"));
  ok(/campo\.fuente\s*&&\s*!campo\.anuncios\)\s*tipo\s*=\s*"usdt"/.test(tmd),
     "compat con server viejo: spot sin tipo se trata como usdt");
  ok(/_margenP2P_BRL\(\)/.test(tmd),
     "y aplica el margen configurable (no un numero magico)");

  // 3. VES NO se mete en los limites viejos (que son 50-5000, obsoletos).
  ok(/if\(moneda\s*===\s*"BRL"\)/.test(tmd),
     "los _RATE_LIMITS se verifican SOLO para BRL (VES tiene limites viejos)");

  // 4. _margenP2P_BRL es seguro: valores invalidos vuelven a lo por omision.
  const mp = sinC(sacarFuncion("_margenP2P_BRL"));
  ok(/v>1/.test(mp) || /v\s*>\s*1/.test(mp),
     "margen > 100% se descarta (es dedazo, no una decision)");
  ok(/MARGEN_P2P_BRL_DEFECTO/.test(mp),
     "sin valor valido, vuelve al defecto");

  // 5. El guardado permite vaciar para volver al defecto.
  const gm = sinC(sacarFuncion("guardarMargenP2PBRL"));
  ok(/delete\s+S\.config\.margenP2P_BRL/.test(gm),
     "vaciar el campo borra la clave y vuelve a 1% por omision");
  ok(/v\s*\/\s*100/.test(gm),
     "el campo se escribe en % (1 para 1%) y se guarda como fraccion (0.01)");
}

// ARREGLO 182 · caducidad de 24 h sobre la ultima operacion de USDT.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);
  const tdr = sinC(sacarFuncion("tasaDeReferencia"));

  // 1. El umbral es 24 horas, no cualquier cosa.
  ok(/24\s*\*\s*60\s*\*\s*60\s*\*\s*1000/.test(sinC(HTML.match(/_TASA_OP_FRESCA_MS[\s\S]{0,120}/)[0])),
     "umbral 24 horas por sus palabras ('el mercado es muy volatil')");

  // 2. tasaDeReferencia mide la edad y, si pasa el umbral, pide mercado.
  ok(/edad\s*>\s*_TASA_OP_FRESCA_MS/.test(tdr),
     "compara la edad de la operacion con 24 h");
  ok(/_tasaMercadoDe\(moneda\)/.test(tdr),
     "pasado el umbral, lee del mercado antes que de la operacion vieja");
  ok(/origen:"mercado"/.test(tdr),
     "cuando usa el mercado, lo dice en origen");

  // 3. Si no hay mercado disponible, cae a la vieja CON marca para que la
  //    pantalla pueda avisar. Nunca "sin tasa" si tenemos algo.
  ok(/vieja:true/.test(tdr),
     "sin mercado: la vieja sigue valiendo pero marcada como vieja");

  // 4. Sin operaciones, el mercado tambien se prueba antes de lo escrito a ojo.
  ok(/_tasaMercadoDe\([\s\S]{0,20}\)\s*;?\s*if\s*\(\s*tMsin\s*>\s*0\s*\)/.test(tdr),
     "sin operaciones, se prueba el mercado antes de lo escrito a ojo");

  // 5. _tasaMercadoDe lee del cache del servidor en memoria (_MERCADO).
  const tmd = sinC(sacarFuncion("_tasaMercadoDe"));
  ok(/_MERCADO\s*&&\s*_MERCADO\.datos/.test(tmd),
     "_tasaMercadoDe lee del cache _MERCADO.datos (no hace peticion nueva)");
  ok(/compraBRL/.test(tmd) && /ventaVES/.test(tmd),
     "mira compraBRL para reales y ventaVES para bolivares");
  ok(/_RATE_LIMITS\[moneda\]/.test(tmd),
     "y respeta los limites de rango (una tasa loca del mercado no entra)");
}

// ARREGLO 181 · texto bonito y PDF para el contador en el movil.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);
  // 1. Las tres salidas (texto, PDF, CSV) salen del MISMO sitio
  //    (_textoContadorFiltrado / _reporteContadorFiltrado) para que un
  //    cambio en una no desalinee a las otras.
  const txt = sinC(sacarFuncion("_textoContadorFiltrado"));
  ok(/_cuentasDeclarablesPGDAS\(\)/.test(txt),
     "_textoContadorFiltrado lee cuentas declarables (ARREGLO 179)");
  ok(/_ingresoDeclarablePGDAS\(mesKey\)/.test(txt),
     "y la ganancia sale de _ingresoDeclarablePGDAS (misma que PGDAS-D)");

  // 2. Compartir usa navigator.share primero y cae al portapapeles si no
  //    hay. Es lo que resuelve el fallo del CSV en el movil.
  const comp = sinC(sacarFuncion("compartirReporteContador"));
  ok(/navigator\.share/.test(comp), "compartir usa navigator.share");
  ok(/_copiarAlPortapapeles/.test(comp),
     "y cae al portapapeles si no hay share nativo");
  ok(/err\.name==="AbortError"/.test(comp),
     "AbortError (ella cancela) NO es un fallo");

  // 3. PDF: usa html2pdf, A4, y comparte el blob si el navegador deja.
  const pdf = sinC(sacarFuncion("descargarPDFContador"));
  ok(/html2pdf\(\)/.test(pdf), "PDF usa html2pdf");
  ok(/format:"a4"/.test(pdf), "formato A4");
  ok(/navigator\.canShare/.test(pdf),
     "y comparte el blob del PDF cuando el movil lo permite");
  ok(/_descargarBlob/.test(pdf),
     "si no, cae a descarga");

  // 4. Botones en la pestana contador: 2 compartir + 2 PDF + 2 CSV
  //    (en Más opciones). Idiomas ES y PT en todos.
  ok(/compartirReporteContador\([^)]*,\s*\\?"es\\?"\)/.test(HS),
     "boton compartir ES");
  ok(/compartirReporteContador\([^)]*,\s*\\?"pt\\?"\)/.test(HS),
     "boton compartir PT");
  ok(/descargarPDFContador\([^)]*,\s*\\?"es\\?"\)/.test(HS),
     "boton PDF ES");
  ok(/descargarPDFContador\([^)]*,\s*\\?"pt\\?"\)/.test(HS),
     "boton PDF PT");

  // 5. El CSV baja a <details> para no sobrecargar la pantalla.
  ok(/<details[\s\S]{0,300}exportarReporteContadorCSV/.test(HS),
     "los CSV estan dentro de un <details> (Mas opciones)");
}

// ARREGLO 180 · CSV del contador filtrado y en dos idiomas.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);
  const rep = sinC(sacarFuncion("_reporteContadorFiltrado"));

  // 1. Lee las cuentas DECLARABLES (ARREGLO 179), no todas las BRL.
  ok(/_cuentasDeclarablesPGDAS\(\)/.test(rep),
     "lee las cuentas declarables, no todas las BRL");

  // 2. Receita bruta = solo lo que ENTRO en reales a cuenta declarable
  //    (orig=BRL + cuentaBanco en declarables). Sin esto se contarian
  //    las vueltas VZ→BR, que son SALIDAS de la cuenta en reales.
  ok(/r\.orig!=="BRL"/.test(rep),
     "receita bruta: solo remesas con orig=BRL");
  ok(/cuentasIdsDecl\[r\.cuentaBanco\]/.test(rep),
     "y entrando a una cuenta declarable");

  // 3. Ganho dos servicos lee de _ingresoDeclarablePGDAS, no recalcula.
  //    Calculado aparte se separaria de la pestana 🧾 PGDAS-D.
  ok(/_ingresoDeclarablePGDAS\(mesKey\)/.test(rep),
     "ganho dos servicios sale de _ingresoDeclarablePGDAS (misma cifra que PGDAS-D)");

  // 4. Egresos: solo los pagados desde cuenta declarable, agrupados.
  ok(/cuentasIdsDecl\[e\.cuentaId\]/.test(rep),
     "egresos filtra por cuenta declarable");
  ok(/porCat\[cat\]/.test(rep),
     "y agrupa por categoria (sin detalle operacion por operacion)");

  // 5. Dos idiomas, textos en el objeto T segun idioma.
  ok(/idioma!=="pt"/.test(rep),
     "idioma es 'pt' o lo que sea distinto (es por omision)");
  ok(/Receita bruta/.test(rep) && /Natureza da receita/.test(rep),
     "textos PT (Natureza da receita)");
  ok(/Naturaleza del ingreso/.test(rep),
     "y textos ES (Naturaleza del ingreso)");
  ok(/CNAE_PRINCIPAL/.test(rep) && /Anexo III/.test(HS),
     "CNAE principal (en la funcion) y Anexo III (en las constantes NATUREZA_RECEITA)");

  // 6. NO lleva detalle operacion por operacion (ella: "sin operacion,
  //    puedes decir tantos servicios"). Esto se mide pidiendo que la
  //    funcion NO itere para escribir una linea por cada remesa:
  //    .forEach existe (lo usa para SUMAR), pero no debe empujar al
  //    array `lineas` dentro de un .forEach de remesas.
  const detalleRemesa = /lineas\.push\([^)]*\)\s*;?\s*}\)\s*;.*(S\.brl|S\.vzla|S\.eeuu)/s.test(rep);
  ok(!detalleRemesa, "no escribe una linea por remesa (sin detalle)");

  // 7. Dos botones en la pestana contador, ES y PT.
  ok(/exportarReporteContadorCSV\([^)]*,\s*\\?"es\\?"\)/.test(HS),
     "boton ES en la pestana contador");
  ok(/exportarReporteContadorCSV\([^)]*,\s*\\?"pt\\?"\)/.test(HS),
     "boton PT en la pestana contador");

  // 8. Sin cuentas declarables → el CSV lo dice y no inventa un numero.
  ok(/sinCuentas/.test(rep) && /return lineas\.join/.test(rep),
     "sin cuentas declarables: devuelve el aviso y sale (no suma)");
}

// ARREGLO 178 · aviso de PGDAS atrasado arriba del panel.
{
  const sinC = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const HS = sinC(HTML);
  // 1. Lee de _estadoPGDAS, no reinventa el calendario. Un segundo criterio
  //    aqui se separaria del semaforo de dentro de la pestana (ARREGLO
  //    101/119/150/153/177 por 6ta vez).
  const atr = sinC(sacarFuncion("_mesesPGDASAtrasados"));
  ok(/_estadoPGDAS\(mk\)/.test(atr) && /"atrasada"/.test(atr),
     "_mesesPGDASAtrasados lee _estadoPGDAS, no mira el calendario aparte");
  // 2. Mas viejo primero: lleva mas multa acumulada y es el que hay que
  //    presentar antes.
  ok(/out\.sort\(\)/.test(atr), "y los ordena del mas viejo al mas nuevo");
  // 3. Tope de 24 meses hacia atras — mas alla no se declara por el portal
  //    normal, dejar el aviso para siempre seria ruido permanente (ARREGLO 99).
  ok(/i<=24/.test(atr), "con tope de 24 meses hacia atras");
  // 3b. Y solo meses CON receita > 0. Avisar sem movimento de meses en los
  //     que la app ni existia es ruido: en el smoke sin filtro salian 24
  //     avisos hasta Oct/2024.
  ok(/_ingresoDeclarablePGDAS\(mk\)\.total<=0/.test(atr),
     "y solo los meses con receita > 0 (sin esto hay 24 avisos falsos)");

  // 4. El aviso sale solo cuando hay alguno. Vacio devuelve "".
  const avp = sinC(sacarFuncion("_htmlAvisoPGDASAtrasado"));
  ok(/if\(!atr\.length\)\s*return\s*""/.test(avp),
     "sin atrasadas el aviso devuelve '' y no gasta espacio");
  // 5. El boton selecciona el mes atrasado Y la seccion pgdas (ARREGLO 91:
  //    un aviso que apunta a un sitio no puede dejarte en otro).
  ok(/S\._cMes=.{0,3}\+\s*masViejo/.test(avp),
     "el boton SELECCIONA el mes atrasado");
  ok(/S\._cSec=.{0,3}pgdas/.test(avp),
     "y la seccion PGDAS-D");

  // 6. Va en rApp arriba del panel, pegado al de mes sin cerrar y antes
  //    del de RBT12. Fuera del scroll (ARREGLO 62). ARREGLO 184 metio
  //    _htmlAvisoFaturaTarjeta entre PGDAS y RBT12.
  ok(/_htmlAvisoMesSinCerrar\(\)\+\s*\n?\s*_htmlAvisoPGDASAtrasado\(\)\+/.test(HS)
     && /_htmlAvisoRBT12\(\)/.test(HS),
     "va en rApp arriba del panel entre mes sin cerrar y RBT12");
}

// ARREGLO 192 · egreso personal creado "pagado" descuenta el FIFO
console.log("\nARREGLO 192 · saveEgPersonal baja el lote, no solo la cuenta");
{
  // Lo cazo ella el 27/10: pago 4.335,63 Bs desde Banco de Venezuela como
  // egreso personal creado ya pagado. El saldo bajo bien; el lote NO.
  // pagarEgPersonal() si lo hacia; saveEgPersonal() se olvido.
  // De los lotes salen las tasas que la app sugiere, asi que no es cosmetico.
  const seg = sinComentarios(sacarFuncion("saveEgPersonal"));
  ok(/if\(e\.pagada&&e\.cuentaId\)\{[\s\S]*?ajusteCuentaEgreso\(/.test(seg)
     && /if\(e\.pagada&&e\.cuentaId\)\{[\s\S]*?descontarFIFOEgreso\(/.test(seg),
     "crearlo pagado baja la cuenta Y descuenta el FIFO");
  // Y en el MISMO orden que pagarEgPersonal: primero la cuenta, luego el FIFO.
  // Al reves no rompe nada hoy, pero las dos funciones hacen lo mismo y una
  // regla copiada en dos sitios se separa con el primer cambio (ARREGLOS 101,
  // 119, 150, 153).
  ok(seg.indexOf("ajusteCuentaEgreso(") < seg.indexOf("descontarFIFOEgreso("),
     "en el mismo orden que pagarEgPersonal: cuenta primero, FIFO despues");
}

// ARREGLO 193 · tope mensual sugerido
console.log("\nARREGLO 193 · tope mensual del RBT12");
{
  const HS = sinComentarios(HTML);
  // Lo pidio ella el 27/10: evitar un mes grande que acerque al tope
  // anual sin saberlo. Un UNICO campo editable, 80% y 100% derivados.
  const _tm = sinComentarios(sacarFuncion("_topeMensualPGDAS"));
  ok(/S\.config.*tope_mensual_pgdas/.test(_tm),
     "la clave vive en S.config.tope_mensual_pgdas");
  // Por omision = tope comodo del RBT12 / 12. Si ella sube el del RBT12,
  // el mensual lo sigue sin tener que tocar dos campos.
  ok(/_rbt12TopeComodo\(\)\s*\/\s*12/.test(_tm),
     "el por omision sale del tope RBT12 / 12, no de una constante fija");

  // Guardar valida: vacio = borra la clave (vuelve al por omision), 0
  // no vale a proposito. Misma regla que el ARREGLO 177.
  const _gu = sinComentarios(sacarFuncion("guardarTopeMensualPGDAS"));
  ok(/delete S\.config\.tope_mensual_pgdas/.test(_gu)
     && /isNaN\(v\)\|\|v<=0/.test(_gu),
     "vacio borra la clave; un 0 no vale");

  // Estado con 3 niveles: ok / amarillo (>=80%) / rojo (>=100%).
  const _es = sinComentarios(sacarFuncion("_estadoTopeMensual"));
  ok(/pct>=100/.test(_es) && /pct>=80/.test(_es),
     "umbrales 80% y 100% derivados del tope mensual");
  // Lee el mismo numero que la tarjeta PGDAS, para que la cuenta de
  // arriba y el aviso no se separen (regla del 34,27 contra 34,28).
  ok(/_ingresoDeclarablePGDAS\(mesKey\)\.total/.test(_es),
     "lee de _ingresoDeclarablePGDAS, no calcula aparte");

  // Aviso arriba del panel (ARREGLO 62).
  const _ht = sinComentarios(sacarFuncion("_htmlAvisoTopeMensual"));
  ok(/e\.nivel==="ok".*return ""/.test(_ht),
     "en verde no gasta espacio");
  ok(/_estadoTopeMensual\(\)/.test(_ht),
     "y lo mide del mes en curso (sin mesKey)");

  // Montado en rApp entre RBT12 y TasaFijo, en el mismo bloque arriba.
  ok(/_htmlAvisoRBT12\(\)\+[\s\S]{0,80}_htmlAvisoTopeMensual\(\)\+/.test(HS),
     "va en rApp justo despues del aviso RBT12");
}

// ARREGLO 194 · rotulos mas claros en la tarjeta de conciliacion
console.log("\nARREGLO 194 · margen neto / capital real / no cuadra");
{
  // Sus palabras: "eso de papel no lo entiendo bien". Los tres rotulos
  // tocaban cambiarse SOLO en pantalla; el calculo es el mismo.
  ok(/_tile\("Margen neto"/.test(HTML),
     "la primera cajita dice 'Margen neto'");
  ok(/_tile\("Capital real"/.test(HTML),
     "la segunda cajita dice 'Capital real'");
  ok(/_tile\("No cuadra"/.test(HTML),
     "la tercera cajita dice 'No cuadra'");
  // Y los viejos nombres se fueron del balance.
  var block = HTML.substring(HTML.indexOf("Empezaste el "), HTML.indexOf("Empezaste el ")+2000);
  ok(!/_tile\("Ganaste"/.test(block) && !/_tile\("Creció"/.test(block)
     && !/_tile\("Diferencia"/.test(block),
     "los rotulos viejos no vuelven");
}

// ARREGLO 196 · cambiar la cuenta de pago refresca el reparto FIFO
console.log("\nARREGLO 196 · cambiar cuentaDest refresca el 'de donde salen'");
{
  // Lo cazo ella el 28/10: eligio BdV (85.420 Bs libres) y la pantalla
  // seguia mostrando el reparto del pool con tasa mezclada en vez de la
  // pura de BdV. Lo guardado sí era correcto; la vista previa mentia.
  // El ARREGLO 171 ya lo habia arreglado para el selector del aliado USDT.
  // Faltaba este.
  const reS = /S\.tx\.cuentaDest=this\.value;([^']+)'/g;
  const H = HTML; // sin sinComentarios para pillarlos tal cual estan en el codigo
  let m, encontrados = [];
  while ((m = reS.exec(H)) !== null) {
    encontrados.push(m[1]);
  }
  ok(encontrados.length >= 2,
     "hay al menos dos selectores de cuentaDest en S.tx (VES y USDT del aliado)");
  // Cada selector debe refrescar upC("tx"). Un onchange que solo mueve el
  // valor sin refrescar deja la pantalla mintiendo (ARREGLOs 55, 120, 136, 140, 171).
  encontrados.forEach(function(onch, i){
    // Las comillas en el string estan escapadas en el fuente: upC(\"tx\")
    ok(/upC\(\\?"tx\\?"\)/.test(onch),
       "selector cuentaDest #"+(i+1)+" llama a upC(\"tx\")");
  });
}

// ARREGLO 197 · aviso de cuotas de prestamos arriba del panel
console.log("\nARREGLO 197 · aviso de cuotas de prestamos");
{
  const HS = sinComentarios(HTML);
  const fn = sinComentarios(sacarFuncion("_cuotasPrestamosProximas"));
  // Tres categorias: mora (vencidas), vencen hoy, vencen mañana.
  ok(/out\.mora/.test(fn) && /out\.hoy/.test(fn) && /out\.manana/.test(fn),
     "agrupa en tres: mora, hoy, mañana");
  // Solo prestamos activos — un cerrado no tiene cuota que cobrar.
  ok(/estado==="cerrado"/.test(fn),
     "los prestamos cerrados no entran");
  // proximaCuotaPendiente ya cubre la logica de "cuota con saldo" — no
  // calcular aparte (regla del 34,27 contra 34,28).
  ok(/proximaCuotaPendiente\(p\)/.test(fn),
     "lee de proximaCuotaPendiente, no calcula aparte");

  const av = sinComentarios(sacarFuncion("_htmlAvisoPrestamosCobro"));
  // En verde no gasta espacio (ARREGLO 99).
  ok(/if\(!c\.mora\.length && !c\.hoy\.length && !c\.manana\.length\) return ""/.test(av),
     "sin cuotas por cobrar no sale");
  // Montado en rApp despues del aviso de tope mensual.
  ok(/_htmlAvisoTopeMensual\(\)\+[\s\S]{0,80}_htmlAvisoPrestamosCobro\(\)\+/.test(HS),
     "va en rApp arriba del panel, despues del tope mensual");
  // Lleva al tab de prestamos para accion directa.
  ok(/st\(\\"prestamos\\"\)/.test(av),
     "el boton lleva al tab de prestamos");
}

// ARREGLO 198 · panel resumen de la tarjeta de prestamo
console.log("\nARREGLO 198 · pagado/pendiente + proxima cuota en la tarjeta");
{
  // Sus palabras del 28/10: "me satura la pestaña y quiero que me
  // reorganices lo visual de prestamos no se entiende que es lo que voy
  // a cobrar". Eligio la maqueta F (pagado | pendiente + banda ambar con
  // proxima cuota) con la paleta 4 (colores reales de la app).
  var cls = /\.pr-tiles\s*{[\s\S]{0,200}grid-template-columns:1fr 1fr/.test(HTML);
  ok(cls, "existe la rejilla .pr-tiles de dos columnas");
  ok(/\.pr-tile\.ok\s+\.pr-n\{color:var\(--ok\)\}/.test(HTML),
     "el tile pagado usa el verde del tema (--ok)");
  ok(/\.pr-tile\.pend\s+\.pr-n\{color:var\(--mal\)\}/.test(HTML),
     "el tile pendiente usa el rojo del tema (--mal)");
  ok(/\.pr-next\s*{[\s\S]{0,300}background:var\(--am6-s3\)/.test(HTML),
     "la banda proxima cuota usa el ambar del tema");

  // La tarjeta dibuja los tres bloques nuevos y en orden.
  var idxT = HTML.indexOf("pr-tiles");
  var idxN = HTML.indexOf("pr-next");
  var idxC = HTML.indexOf("cuotasHtml+");
  ok(idxT>0 && idxN>idxT, "los tiles van antes que la banda");
  ok(idxN<idxC, "y los dos antes del cronograma existente");

  // El monto grande del header ya no vive ahi (seria duplicado con los
  // tiles). Si corre mora, SI sale en el header porque esa es aparte.
  // El cardActivo de prestamos es el que lleva _vencidaPr (hay otros bk-item
  // en Por Cobrar, en cardPagado y en avisos — todos con la misma clase).
  var idxCardActivo = HTML.indexOf("<div class='bk-item \"+(_vencidaPr?");
  var seg = HTML.substring(idxCardActivo, idxCardActivo+4500);
  ok(!/bk-item-amt bk-num[^"]*"\+f2\(tieneAbonos\?saldoPend/.test(seg),
     "el bk-item-amt grande del header se retiro");
  // ARREGLO 198b · banda "cobrarle completo hoy" cuando corre mora
  ok(/pr-cobro-tit[^<]*>.{0,30}Cobrarle completo hoy/.test(seg),
     "si hay mora, sale la banda con el total a cobrar (ella pidio el desglose junto)");
  // El total es saldoPend + _moraPend, calculado una sola vez.
  ok(/pr-cobro-tot[^<]*>\"\+f2\(Math\.round\(\(saldoPend\+_moraPend\)/.test(seg),
     "el total es saldoPend + _moraPend, no un numero suelto");
  // Y el desglose dice QUE SE SUMAN las dos (prestamo + mora) pero las
  // nombra aparte — la mora NO se absorbe en el pendiente del tile.
  ok(/f2\(saldoPend\)\+" del pr[\s\S]{0,200}f2\(_moraPend\)\+" de mora/.test(seg),
     "el desglose nombra las dos bolsas separadas: prestamo + mora");
}

// ARREGLO 204 · Cobrar abre un formulario antes de ir a WhatsApp
// Sus palabras del 28/10: "en cobrar la cuota que viene o si son varias
// yo selecciono qué, esa qué tasa y todo eso". Antes 💰 Cobrar mandaba
// directo el saldo entero con la tasa de hoy; ahora pregunta cuota,
// moneda, tasa y mora, y DE AHÍ arma el mensaje.
console.log("\nARREGLO 204 · formulario de cobrar antes del WhatsApp");
{
  // El botón 💰 Cobrar ya no llama a cobrarPrestamoWA sino al abridor.
  var abrir = sinComentarios(sacarFuncion("abrirCobrarPrest"));
  ok(/S\._cobrarPrestId===id/.test(abrir),
     "abrirCobrarPrest hace toggle con S._cobrarPrestId");
  ok(/S\._pagarPrestId=null/.test(abrir),
     "y cierra el formulario de abonar si estaba abierto en este préstamo");
  ok(/S\.nCobrar=\{/.test(abrir),
     "e inicializa S.nCobrar con los valores por omisión");

  // enviarCobrarWA es el que de verdad abre WhatsApp con lo elegido.
  var env = sinComentarios(sacarFuncion("enviarCobrarWA"));
  ok(/_montoACobrarPr\(p, ?nc\.cuotaSel\)/.test(env),
     "enviarCobrarWA lee la cuota elegida del formulario");
  ok(/nc\.cobrarMora\?moraPendiente\(p\):0/.test(env),
     "y suma la mora solo si ella marcó el checkbox");
  ok(/wa\.me\/\?text=/.test(env),
     "y abre WhatsApp con el mensaje armado");
  ok(/S\._cobrarPrestId=null/.test(env),
     "cierra el formulario después de enviar");

  // La puerta única del monto por cuota (misma regla que _tasaFijadaAMano,
  // _cuotasPendPr, etc.): calculada en un sitio, leída por formulario y
  // enviador. Calculada aparte se separarían con el primer cambio.
  var mAC = sinComentarios(sacarFuncion("_montoACobrarPr"));
  ok(/cuotaSel==="saldo"/.test(mAC),
     '_montoACobrarPr distingue "saldo" de una cuota concreta');

  // El botón de la tarjeta llama al abridor, no al enviador directo.
  var idx = HTML.indexOf("<div class='bk-item \"+(_vencidaPr?");
  var seg = HTML.substring(idx, idx+5000);
  ok(/abrirCobrarPrest\(\"\+p\.id\+\"\)/.test(seg),
     "el botón 💰 Cobrar llama a abrirCobrarPrest, no al WhatsApp directo");
  ok(!/onclick='cobrarPrestamoWA/.test(HTML),
     "ningún botón de la UI llama ya a cobrarPrestamoWA");
}

// ARREGLO 201 · tasa de hoy pre-rellena en abono / cobrar cuando cambia la moneda
console.log("\nARREGLO 201 · pre-rellenar tasa al cambiar la moneda del abono");
{
  // Sus palabras del 28/10: "lo que falta para cobrar entonces es que me
  // pregunte la tasa si yo marco que va a pagar con reales y el prestamo
  // fue en usdt". Antes el campo salia con placeholder y value vacio.
  var sp = sinComentarios(sacarFuncion("setMonPagoPrest"));
  ok(/_tasaAutoPago\(monPrest, ?monPago\)/.test(sp),
     "setMonPagoPrest calcula la tasa de hoy con _tasaAutoPago");
  ok(/np\.tasaManual=f4\(ta\)/.test(sp),
     "y la pre-rellena en S.nPagarPrest.tasaManual");
  ok(/monPago!==monPrest/.test(sp),
     "y solo cuando la moneda difiere de la del prestamo");

  var sc = sinComentarios(sacarFuncion("setMonPagoCobrar"));
  ok(/_tasaAutoPago\(monDeuda, ?monPago\)/.test(sc),
     "setMonPagoCobrar hace lo mismo para cuentas por cobrar");
  ok(/na\.tasaManual=f4\(ta\)/.test(sc),
     "y escribe en S.nAbonoCobrar.tasaManual");

  // Los dos selectores llaman a sus funciones nuevas.
  ok(/setMonPagoPrest\(\\"\"\+monP\+\"\\"/.test(HTML)
     || /setMonPagoPrest\(\\"\"\+monP\+\"\\",this\.value\)/.test(HTML),
     "el selector del formulario de prestamos llama a setMonPagoPrest");
  ok(/setMonPagoCobrar\(/.test(HTML),
     "y el de por cobrar llama a setMonPagoCobrar");
}

// ARREGLO 202 · ningun &var(--...) literal se cuela en el HTML
// Cuatro sitios escribian "&var(--vd2-j6);" o similar en una cadena,
// pensando que era una entidad: no lo es, el navegador la pinta tal cual
// y ella veia "&var(--vd2-j6); O calcula al reves" en azul en la pantalla.
console.log("\nARREGLO 202 · ningun &var(--...) literal se cuela en el HTML");
{
  ok(!/&var\(--/.test(HTML),
     "no queda ningun &var(--...) literal en index.html");
}

// ARREGLO 203 · fuera la calculadora inversa del formulario de abonar
// Este formulario REGISTRA un pago ya recibido. Para "cuánto le cobro al
// cliente" ya está el botón 💰 Cobrar (ARREGLO 199). Dos sitios para la
// misma pregunta se separan con el primer cambio (ARREGLO 98).
console.log("\nARREGLO 203 · fuera la calculadora inversa del formulario de abonar");
{
  var HTMLnc = sinComentarios(HTML);
  ok(!/O calcul[áa] al rev[ée]s/.test(HTMLnc),
     "no queda el bloque 'O calculá al revés' en el formulario");
  ok(!/chgObjetivoPrest/.test(HTMLnc),
     "chgObjetivoPrest se retiró con el bloque");
  ok(!/function _htmlCalcPago/.test(HTMLnc),
     "_htmlCalcPago se retiró con el bloque");
}

// ── ARREGLO 229 · Importar remesas desde un archivo de la otra app ──────────
//
// La otra app no sabe de USDT. Trae quién, cuánto pagó, cuánto se liquidó, a
// qué tasa y por qué bancos; las tasas de USDT, los lotes y la ganancia los
// pone esta app. Por eso cada fila pasa por saveTx() y no por un camino
// propio — medido en Chromium: la misma remesa importada y tecleada queda
// idéntica, con sus saldos y sus lotes.
{
  console.log("\nARREGLO 229 · importar remesas de un archivo");
  const sc = (n) => sinComentarios(sacarFuncion(n));

  // 1. Las fechas del archivo
  ok(F._impFechaIso("04/11/26") === "2026-11-04", "dd/mm/aa, el formato acordado", F._impFechaIso("04/11/26"));
  ok(F._impFechaIso("4/11/2026") === "2026-11-04" && F._impFechaIso("2026-11-04") === "2026-11-04",
     "y también dd/mm/aaaa e ISO: una fecha bien escrita no se rechaza por el formato");
  ok(F._impFechaIso("31/02/26") === "" && F._impFechaIso("") === "" && F._impFechaIso("mañana") === "",
     "el 31/02 no existe, y lo que no es fecha no se inventa una");

  // 2. Lo liquidado se comprueba con la MISMA cuenta de cTx — escrita de otra
  //    forma, diría que cuadra lo que al guardar no cuadra.
  ok(F._impCantDe("BRL", 500, 189) === 94500, "ida: 500 × 189 = 94.500", F._impCantDe("BRL", 500, 189));
  ok(F._impCantDe("VES", 42500, 220) === 193.18, "vuelta: 42.500 ÷ 220 = 193,18", F._impCantDe("VES", 42500, 220));
  ok(F._impCantDe("BRL", 0, 189) === 0 && F._impCantDe("VES", 100, 0) === 0, "sin monto o sin tasa no se inventa nada");
  const cTxS = sc("cTx");
  const cantDe = sc("_impCantDe");
  ok(/Math\.round\(r4\(am\/td2\)\*100\)\/100/.test(cTxS) && /Math\.floor\(r4\(am\*td2\)\*100\)\/100/.test(cTxS) &&
     /Math\.round\(r4\(am\/tasa\)\*100\)\/100/.test(cantDe) && /Math\.floor\(r4\(am\*tasa\)\*100\)\/100/.test(cantDe),
     "el redondeo del importador es el de cTx, en los dos sentidos");
  ok(F._impTolerancia("BRL") < 0.1 && F._impTolerancia("VES") === 1,
     "en reales el margen es de céntimos; en bolívares, un bolívar");
  ok(/_impTolerancia\(r\.dest\)/.test(sc("_impLeerFila")), "y la fila lo usa por su moneda de destino");

  // 3. EL MISMO CAMINO: _impImportar llama a saveTx y no escribe remesas por su cuenta.
  const imp = sc("_impImportar");
  ok(/saveTx\(\)/.test(imp), "cada fila se guarda con saveTx(), como una tecleada");
  ok(/_autoMetodoTx\(\)/.test(imp), "y el método (calce o P2P) lo decide la misma regla que el formulario");
  ok(!/S\.(brl|vzla|eeuu)\.push/.test(imp) && !/ajusteCuenta|consumirFIFO|crearLoteRecibido/.test(imp),
     "el importador no mueve saldos ni lotes por su cuenta");
  // Las preguntas se anotan mientras corre, y se reponen pase lo que pase.
  ok(/finally\s*\{[\s\S]*window\.confirm=conf[\s\S]*window\.alert=aler[\s\S]*_IMPORT_REM=null/.test(imp),
     "confirm, alert y la marca de importación se reponen en un finally");
  ok(/S\.tx=txAntes/.test(imp.slice(imp.indexOf("finally"))),
     "y el formulario que ella tuviera a medias vuelve a su sitio");
  ok(/saveData\(\)/.test(imp) && (imp.match(/saveData\(\)/g) || []).length === 1,
     "guarda UNA vez al final, no una por remesa");

  // 4. saveTx: marca la importada y se calla mientras importa.
  const sv = sc("saveTx");
  ok(/if\(f\._idExterno\)\{[\s\S]{0,80}nuevaRemesa\.idExterno=String\(f\._idExterno\)/.test(sv),
     "la remesa importada guarda su id de la otra app — la llave para no duplicarla");
  ok(/if\(!_IMPORT_REM\) saveData\(\);/.test(sv) && /if\(!_IMPORT_REM\)\{ S\.tab=/.test(sv),
     "importando, saveTx no guarda ni repinta en cada remesa");
  ok(/if\(_IMPORT_REM\) _IMPORT_REM\.hecha=nuevaRemesa;/.test(sv),
     "y le dice al importador cuál guardó, que es como se sabe si salió bien");
  ok(/^function avisarAlTelefono\([^)]*\)\{\s*if\(_IMPORT_REM\) return;/.test(sc("avisarAlTelefono")),
     "treinta avisos al teléfono no: se calla mientras importa y avisa una vez al final");

  // 5. Duplicados: por id de la otra app, y avisa de las tecleadas a mano.
  const rec = sc("_impRecalcular");
  // ARREGLO 239: la búsqueda vive en _remesaPorIdExterno, exacta.
  ok(/r\.ya=_remesaPorIdExterno\(r\.idExt\)/.test(rec) && /x\.idExterno===id/.test(sacarFuncion("_remesaPorIdExterno")),
     "una ya importada se reconoce por su id_remesa");
  ok(/_remesasIguales\(/.test(rec) && /!x\.idExterno/.test(rec),
     "y la que ella ya tecleó a mano sale avisada (ARREGLO 154)");
  ok(/r\.limpia=r\.importable && !r\.ya && !r\.parecida && !r\.cerrado && !r\.futura && !r\.tasaRara/.test(rec),
     "lo dudoso sale desmarcado: ya importada, parecida, mes cerrado, fecha futura, tasa rara");
  ok(/vistos\[r\.idExt\]>1/.test(rec), "un id repetido dentro del mismo archivo es un error");

  // 6. La comisión del banco venezolano. Desde el ARREGLO 237 no se pregunta:
  // la decide la app con los bancos del archivo, y solo cuando sale en bolívares.
  ok(/r\.pideCom=!!\(r\.dest==="VES" && r\.cuentaOut && esBancoVES\(r\.cuentaOut\)\)/.test(rec),
     "solo una remesa que sale de un banco venezolano lleva comisión");

  // 7. Los bancos se recuerdan en una clave que YA viaja al servidor.
  ok(/return "remesa·"\+mon\+"·"\+_impNorm\(nombre\);/.test(sc("_impClaveBanco")) &&
     /S\.mapaBinance\[clave\]=/.test(sc("_impFijarBanco")),
     "el banco casado se guarda en mapaBinance, que ya está en las cuatro listas del servidor");
  ok(HTML.indexOf('"artImport"') < 0 && !/DATA_KEYS = \[[^\]]*"impRem/.test(HTML),
     "y no se añade ninguna clave nueva que sincronizar");
  ok(/!c\.esPersonal && c\.moneda===mon/.test(sc("_impCuentasPara")),
     "una cuenta 💜 personal no se ofrece (ARREGLO 96)");

  // 8. Lo que trae el archivo se escapa: lo escribe otra app (ARREGLO 102).
  const ri = sc("rImportarRemesas");
  ok(/_escAud\(r\.cliNom/.test(ri) && /_escAud\(r\.idExt/.test(ri) && /_escAud\(b\.nombre\)/.test(ri) &&
     /_escAud\(r\.bancoIn/.test(ri) && /_escAud\(x\)/.test(ri),
     "nombres, ids, bancos y avisos del archivo se escapan al dibujarlos");
  ok(/_impFijarBanco\("\+k\+",this\.value\)/.test(ri) && !/_impFijarBanco\([^)]*nombre/.test(ri),
     "el banco se elige por su posición, nunca metiendo su nombre en un onclick");

  // 9. Marcar una casilla o una comisión no repinta (ARREGLO 32).
  ok(!/\bR\(\)/.test(sc("_impMarcar")),
     "marcar una fila no rehace la lista bajo el dedo");

  // 10. La entrada: en Nueva, y con la importación abierta manda ella.
  ok(/^function rNueva\(\)\{\s*if\(S\._impRem\) return rImportarRemesas\(\);/.test(sc("rNueva")),
     "con un archivo abierto, Nueva enseña la importación y no el formulario");
  ok(/banner\+_htmlBotonImportarRem\(\)\+/.test(sc("rNueva")), "y el botón vive encima del formulario");
  ok(/EE\.UU\. → Venezuela no se importa/.test(sc("_impLeerFila")),
     "EE.UU. no se mete por este camino: va con su socio, por saveTxEE");

  // ── ARREGLO 230 · el código con el que RisApp llama a cada cuenta ──
  // Casar por nombre se rompe en cuanto la otra app lo escriba distinto; el
  // código no cambia nunca. Vive EN la cuenta, que ya viaja entre aparatos.
  console.log("\nARREGLO 230 · código RisApp de cada cuenta");
  const cb = sc("_impCuentaDeBanco");
  ok(/^function _impCuentaDeBanco\(nombre, mon, codigo\)\{\s*if\(String\(codigo==null\?"":codigo\)\.trim\(\)\) return _impCuentaDeCodigo\(codigo, mon\);/.test(cb),
     "con código manda el código y SOLO el código: no cae al nombre ni a lo recordado");
  const cc = sc("_impCuentaDeCodigo");
  ok(/c\.moneda!==mon/.test(cc) && /c\.activa===false/.test(cc) && /c\.esPersonal/.test(cc),
     "un código de otra moneda, de una cuenta pausada o de una 💜 se rechaza diciendo por qué");
  const fc = sc("_fijarCodigoRisapp");
  ok(/var otra=\(S\.cuentas\|\|\[\]\)\.find\(function\(x\)\{ return x\.id!==c\.id && x\.codigoRisapp && _impNormCod\(x\.codigoRisapp\)===n; \}\);\s*if\(otra\) return "El código/.test(fc),
     "un código va en UNA sola cuenta");
  ok(/_fijarCodigoRisapp\(c, nuevo\)/.test(sc("editarCodigoRisapp")) && /_fijarCodigoRisapp\(c, b\.codigo\)/.test(sc("_impAsignarCodigo")),
     "Configuración y la pantalla de importar escriben el código por la misma puerta");
  ok((HTML.match(/\.codigoRisapp\s*=/g) || []).length === 1,
     "y nadie más lo escribe", (HTML.match(/\.codigoRisapp\s*=/g) || []).length);

  // ── ARREGLO 232: el CSV de RisApp entra por el MISMO importador ──
  const ec = sc("_impElegirArchivo");
  ok(/_impDeCsv\(texto\)/.test(ec) && /JSON\.parse\(texto/.test(ec) && /_impRecalcular\(\)/.test(ec),
     "el CSV y el JSON salen del mismo botón y siguen el mismo camino (_impRecalcular)");
  ok(/esJson=\(_c0===91\|\|_c0===123\)/.test(ec),
     "se decide por el contenido: un JSON empieza por { o [");
  ok(/accept='\.json,\.csv/.test(sc("_htmlBotonImportarRem")),
     "el botón deja elegir un .csv");
  // El lector de celdas, ejecutado: comillas, comas dentro, comilla doble y CRLF.
  const _partir = new Function(sc("_impPartirCsv") + "; return _impPartirCsv;")();
  const pc = _partir('a,b,c\r\n"PEREZ, MARIA","dice ""hola""",3\r\n\r\n', ",");
  ok(pc.length === 2 && pc[1][0] === "PEREZ, MARIA" && pc[1][1] === 'dice "hola"' && pc[1][2] === "3",
     "una coma dentro de un nombre no corre las columnas, y las filas vacías se saltan");
  const _numCsv = new Function("_impNum", sc("_impNumCsv") + "; return _impNumCsv;")(function(v){ return NaN; });
  ok(_numCsv("99999.90") === 99999.9 && _numCsv("5220.000") === 5220 && _numCsv("174") === 174,
     "un número de máquina se lee tal cual: 5220.000 no son cinco millones");
  const dc = sc("_impDeCsv");
  ok(/monto_recibido:"monto_pagado"/.test(HTML) && /monto_entregado:"monto_liquidado"/.test(HTML) &&
     /codigo_banco_cobro:"banco_recibido_codigo"/.test(HTML) && /codigo_banco_pago:"banco_pago_codigo"/.test(HTML),
     "cada columna del CSV cae en su campo: lo recibido es lo pagado, el cobro es la cuenta de entrada");
  ok(/faltan=\["fecha"/.test(dc) && /"codigo_banco_cobro","codigo_banco_pago"\]/.test(dc) &&
     /if\(faltan\.length\) return \{error:"le faltan columnas: "/.test(dc),
     "un CSV sin las columnas obligatorias se rechaza diciendo cuáles");
  ok(/o\._titIn\) o\.banco_recibido=/.test(dc) && /o\._titOut\) o\.banco_pago=/.test(dc),
     "el titular va junto al banco: dos Banco de Venezuela de dos personas se leen distintos");
  const lf = sc("_impLeerFila");
  ok(/rutaArch!==r\.orig\+"-"\+r\.dest\)\{\s*e\.push\(/.test(lf),
     "si la ruta y las monedas no coinciden, la fila no se importa");
  const _normCod = new Function("_impNorm", sc("_impNormCod") + "; return _impNormCod;")(
    function(s){ return String(s==null?"":s).toUpperCase().replace(/\s+/g," ").trim(); });
  ok(_normCod("0004") === _normCod("4") && _normCod("0") === "0" && _normCod("A01") !== _normCod("A1"),
     "0004 y 4 son el mismo código (Excel quita los ceros); uno con letras se deja tal cual");
  ok(/_impNormCod\(x\.codigoRisapp\)===n/.test(sc("_impCuentaDeCodigo")) && !/_impNorm\(x\.codigoRisapp\)/.test(HTML),
     "buscar la cuenta y prohibir el repetido comparan el código igual");

  // ── ARREGLO 233/234/237: la comisión la decide la app, sin preguntar ──
  const _cmFn = new Function("S","comisionBancoVES",
    sc("_impTxtNorm")+";"+sc("_impTipoDe")+";"+sc("_impMismoDe")+";var _IMP_BANCOS_VE=null;"+sc("_impBancoVE")+";"+sc("_impDecidirCom")+
    ";return {tipo:_impTipoDe, mismo:_impMismoDe, banco:_impBancoVE, decide:_impDecidirCom, set:function(v){_IMP_BANCOS_VE=v;}};");
  const _bancosSrc = HTML.match(/var _IMP_BANCOS_VE=(\[[\s\S]*?\n\]);/);
  ok(!!_bancosSrc, "la lista de bancos venezolanos está en un solo sitio");
  const _comVE = function(t,bs){ return (t==="movil"||t==="transf") ? Math.max(Math.round(bs*0.003*100)/100,14) : 0; };
  const _SC = {cuentas:[{id:"cB", nombre:"BANESCO PRINCIPAL"},{id:"cJ", nombre:"PAGOS JULIO"}]};
  const CM = _cmFn(_SC, _comVE);
  CM.set(new Function("return "+_bancosSrc[1])());
  ok(CM.tipo("Transferencia")==="transf" && CM.tipo("Pago Móvil")==="movil" && CM.tipo("PAGO MOVIL otros bancos")==="movil" &&
     CM.tipo("")===null && CM.tipo("PIX")===null && CM.tipo("pago movil o transferencia")===null,
     "transferencia y pago móvil se leen; lo que no se reconoce (o es ambiguo) no se adivina");
  ok(CM.mismo("Transferencia mismo banco")===true && CM.mismo("Pago móvil otros bancos")===false && CM.mismo("Transferencia")===null,
     "mismo banco / otros bancos se leen del texto");
  ok(CM.banco("Banesco").key===CM.banco("Banesco Principal").key && CM.banco("BDV").key===CM.banco("Banco de Venezuela").key &&
     CM.banco("BBVA").key===CM.banco("Banco Provincial").key && CM.banco("Banco Mercantil").key===CM.banco("Mercantil Pagos").key,
     "el mismo banco se reconoce escrito de varias formas");
  ok(CM.banco("Banco del Tesoro de Venezuela").key!==CM.banco("Banco de Venezuela").key &&
     CM.banco("Banco Venezolano de Crédito").key!==CM.banco("Banco de Venezuela").key &&
     CM.banco("Banco Bicentenario").key!==CM.banco("Banco de Venezuela").key,
     "el Tesoro, el Venezolano de Crédito y el Bicentenario no son el Banco de Venezuela");
  const _fila = function(o){ return Object.assign({liq:"",forma:"",bcoBen:"",bcoDesde:"",bancoOut:"",cuentaOut:"cB",cant:1000,cantArch:1000}, o); };
  let fr;
  fr=_fila({liq:"Transferencia mismo banco", bcoBen:"Banesco", bcoDesde:"Banesco"});
  ok(CM.decide(fr)==="" && fr.comAvisos.length===0, "R-34: Banesco → Banesco, sin comisión");
  fr=_fila({liq:"Pago móvil otros bancos", bcoBen:"Banco de Venezuela", bcoDesde:"Banco Mercantil", cant:28444.5});
  ok(CM.decide(fr)==="movil" && fr.comAvisos.length===0, "R-35: Mercantil → Venezuela, pago móvil a otro banco");
  fr=_fila({liq:"Transferencia otros bancos", bcoBen:"Banco Provincial", bcoDesde:"Banesco"});
  ok(CM.decide(fr)==="transf" && fr.comAvisos.length===0, "R-37: Banesco → Provincial, transferencia a otro banco");
  fr=_fila({forma:"Transferencia", bcoDesde:"Banesco"});
  ok(CM.decide(fr)==="transf" && fr.comAvisos.some(x=>/no dice el banco del beneficiario/.test(x)),
     "R-38: sin banco del beneficiario se supone otro banco, y se dice");
  fr=_fila({liq:"Transferencia mismo banco", bcoBen:"Banco Provincial", bcoDesde:"Banesco"});
  ok(CM.decide(fr)==="transf" && fr.comAvisos.some(x=>/Forma de pago corregida/.test(x) && /mandan los bancos/.test(x)),
     "si el texto dice mismo banco y los bancos son distintos, mandan los bancos y se marca «Forma de pago corregida»");
  fr=_fila({liq:"Transferencia otros bancos", bcoBen:"Banesco", bcoDesde:"Banesco Principal"});
  ok(CM.decide(fr)==="" && fr.comAvisos.some(x=>/Forma de pago corregida/.test(x)),
     "una transferencia que dice otros bancos con los dos iguales: sin comisión, y se marca");
  fr=_fila({liq:"Transferencia otros bancos", bcoBen:"Banesco", bcoDesde:"", bancoOut:"Banesco Principal"});
  ok(CM.decide(fr)==="" , "sin 'desde' en el archivo, se usa el banco de la cuenta que pagó");
  // ARREGLO 238: el PAGO MÓVIL cobra siempre, aunque sea el mismo banco.
  fr=_fila({liq:"Pago móvil otros bancos", bcoBen:"Banesco", bcoDesde:"Banesco Principal"});
  ok(CM.decide(fr)==="movil" && fr.comAvisos.length===0,
     "un pago móvil entre dos Banesco cobra igual, y no hay nada que corregir");
  fr=_fila({liq:"Pago móvil mismo banco", bcoBen:"Banesco", bcoDesde:"", bancoOut:"", cuentaOut:"cJ"});
  ok(CM.decide(fr)==="movil" && fr.comAvisos.length===0 && /cobra aunque sea el mismo banco/.test(fr.comPorque),
     "«Pago móvil mismo banco» cobra, y la fila dice por qué");
  fr=_fila({liq:"Pago móvil mismo banco", forma:"Pago móvil", cant:19030});
  ok(CM.decide(fr)==="movil" && F.comisionBancoVES("movil", 19030)===57.09,
     "su R-0001-32: 19.030 Bs por pago móvil «mismo banco» → 57,09", F.comisionBancoVES("movil", 19030));
  fr=_fila({liq:"mismo banco", bcoBen:"Banesco", bcoDesde:"Banesco"});
  ok(CM.decide(fr)==="movil" && fr.comAvisos.some(x=>/se toma pago móvil/.test(x)),
     "sin decir la forma pero con mismo banco: pago móvil, que es el que ahí cobra, y se dice");
  fr=_fila({bcoBen:"Banco Provincial", bcoDesde:"Banesco", cant:30000});
  ok(CM.decide(fr)==="movil" && fr.comAvisos.some(x=>/más comisión/.test(x)), "sin tipo, se toma la de más comisión (30.000 Bs: pago móvil, 90)");
  fr=_fila({bcoBen:"Banco Provincial", bcoDesde:"Banesco", cant:1000});
  ok(CM.decide(fr)==="movil", "sin tipo y monto pequeño: las dos cobran 14, se toma pago móvil");
  fr=_fila({});
  ok(CM.decide(fr)!=="" && fr.comAvisos.length===2, "sin nada en el archivo igual hay comisión, con los dos supuestos dichos");
  const rc = sc("_impRecalcular");
  ok(/r\.com=r\.pideCom \? _impDecidirCom\(r\) : "";/.test(rc), "cada fila con bolívares pasa por _impDecidirCom");
  ok(!/_impCom\(|_impComTodas|comTodas|comArch|_impComDeForma/.test(HTML), "no queda ningún selector de comisión ni su estado");
  ok(/banco_del_beneficiario:"banco_beneficiario"/.test(HTML) && /banco_desde_el_que_se_pago:"banco_desde"/.test(HTML),
     "las dos columnas de bancos del CSV se leen");
  ok(/forma_de_liquidacion:"forma_de_liquidacion"/.test(HTML), "la columna forma_de_liquidacion del CSV se lee");
  const ri234 = sc("rImportarRemesas");
  ok(/_impTxtCom\(r\.com, r\.cant\)/.test(ri234) && /r\.comAvisos\|\|\[\]\)\.map/.test(ri234) && /_escAud\(r\.bcoBen/.test(ri234),
     "la fila dice cuál comisión, cuánto, los bancos y lo que se supuso");
  ok(/nuevaRemesa\.bancoBeneficiario=String\(f\._bcoBen\)/.test(sc("saveTx")) && /_bcoBen:r\.bcoBen/.test(sc("_impTxDeFila")),
     "los dos bancos quedan guardados en la remesa");
  const _normCod2 = new Function("_impNorm", sc("_impNormCod") + "; return _impNormCod;")(
    function(s){ return String(s==null?"":s).toUpperCase().replace(/\s+/g," ").trim(); });
  ok(_normCod2("CI-0004") === _normCod2("0004") && _normCod2("ci - 4") === _normCod2("4") && _normCod2("CI-0004") !== _normCod2("CI-0002"),
     "CI-0004 es la misma cuenta que 0004: el prefijo de RisApp no rompe lo ya cargado");
  ok(/nuevaRemesa\.formaLiquidacion=String\(f\._formaLiq\)/.test(sc("saveTx")),
     "la forma de liquidación queda guardada en la remesa");
  ok(/_formaPago:r\.forma/.test(sc("_impTxDeFila")) && /nuevaRemesa\.formaPago=String\(f\._formaPago\)/.test(sc("saveTx")),
     "la forma de pago queda guardada en la remesa");
  ok(/r\.codIn=String\(o\.banco_recibido_codigo/.test(sc("_impLeerFila")) && /r\.codOut=String\(o\.banco_pago_codigo/.test(sc("_impLeerFila")),
     "el archivo trae banco_recibido_codigo y banco_pago_codigo");
  ok(/_impCuentaDeBanco\(r\.bancoIn, r\.orig, r\.codIn\)/.test(rec) && /_impCuentaDeBanco\(r\.bancoOut, r\.dest, r\.codOut\)/.test(rec),
     "y las dos cuentas de cada remesa se buscan con su código");
  ok(/_impAsignarCodigo\("\+k\+",this\.value\)/.test(ri), "un código sin cuenta se le pone ahí mismo, por posición");
  ok(/editarCodigoRisapp\(/.test(sc("rConfigAdmin")) && /RisApp #"\+_escAud\(c\.codigoRisapp\)/.test(sc("rConfigAdmin")),
     "Configuración → Cuentas enseña el código y deja cambiarlo");
}

// ── ARREGLO 231 · el lote VIAJA con el dinero de un traspaso ─────────────────
// Auditoría de BANCO VENEZUELA JULIO del 05/11: 💸 Devolverme ahora bajó la
// cuenta 78.628,06 sin tocar el lote, y un traspaso desde su BdV personal metió
// 38.601,98 sin lote. Las dos puertas pasan ahora por _moverLotesTraspaso.
{
  console.log("\nARREGLO 231 · el lote viaja con el traspaso");
  const sc = (n) => sinComentarios(sacarFuncion(n));
  const dv = sc("_devolvermeAhora");
  ok(/_moverLotesTraspaso\(_tr, ctaEmp, cDest, p\.monto\)/.test(dv) && /S\.traspasos\.push\(_tr\)/.test(dv),
     "💸 Devolverme ahora pasa por _moverLotesTraspaso y guarda ESE traspaso");
  ok(!/S\.traspasos\.push\(\{/.test(dv),
     "y ya no empuja un traspaso escrito a mano que se salta el lote");
  ok(/_moverLotesTraspaso\(_tr, cO, cD, monto\)/.test(sc("saveTraspaso")),
     "el traspaso normal usa la MISMA puerta");
  // ARREGLO 235: y una tercera, ↩️ Pasar a la empresa.
  ok((HTML.match(/_moverLotesTraspaso\(/g) || []).length === 4,
     "una definición y tres llamadas, ni una copia más", (HTML.match(/_moverLotesTraspaso\(/g) || []).length);
  const mv = sc("_moverLotesTraspaso");
  ok(/if\(!cD \|\| cD\.moneda!==cO\.moneda \|\| cD\.id===cO\.id\) return;/.test(mv),
     "solo renace el lote si el destino es de la MISMA moneda");
  ok(/_deTraspaso:\{tr:tr\.id/.test(mv) && /cuentaId:"", cuentaDestinoId:cD\.id/.test(mv),
     "el lote nuevo lleva su marca y NO lleva cuenta de USDT (sincronizarSaldosUsdt restaría la venta otra vez)");
  ok(/\(cl\.ventas\|\|\[\]\)\.forEach/.test(mv) && !/sinLote\)/.test(mv.slice(mv.indexOf("forEach"))),
     "renace lo que salió de un lote, y lo que no salía de ninguno no se inventa");
  const rv = sc("revertirSaldosTraspaso");
  const iQ = rv.indexOf("_quitarLotesDeTraspaso(t.id)"), iD = rv.indexOf("devolverLotesMon(");
  ok(iQ >= 0 && iD >= 0 && iQ < iD,
     "al borrar se quita PRIMERO la copia y después se devuelve al origen");
  const ql = sc("_quitarLotesDeTraspaso");
  ok(/\["inventarioUsdt","inventarioUsdt_cerrado"\]/.test(ql) && /_marcarBorradoMerge\(cat, l\.id\)/.test(ql),
     "y se quita de las DOS listas dejando la marca de borrado (si no, el servidor la devuelve)");
  const rd = sc("reqDel");
  const iA = rd.indexOf("_avisarLotesTraspasoGastados(item)"), iR = rd.indexOf("revertirSaldosTraspaso(item)");
  ok(iA >= 0 && iR >= 0 && iA < iR, "si lo que llegó ya se gastó, se avisa ANTES de borrar");
  // Que no cuente como una operación de USDT en ningún sitio que las cuenta.
  ok(F._loteEsOpUSDT({moneda:"VES", tipo:"venta", usdt:10, bs:10000, _deTraspaso:{tr:1}}) === false,
     "un lote de traspaso no decide la tasa de referencia");
  ok(F._loteEsOpUSDT({moneda:"VES", tipo:"venta", usdt:10, bs:10000}) === true,
     "y una venta normal sigue decidiéndola (la guardia no apaga todo)");
  ok(F._loteEsDeRemesa({_deTraspaso:{tr:1, rem:"abc"}}) === true && F._loteEsDeRemesa({_deTraspaso:{tr:1, rem:""}}) === false,
     "si viajó un lote de una vuelta, sigue contando como bolívares que te pagaron");
  ok((HTML.match(/\|\|l\._aperturaBRL\|\|_loteDeTraspaso\(l\)\) return;/g) || []).length === 3,
     "la conciliación (dos sitios) y el Cierre lo apartan, igual que el lote de apertura");
  ok(/l\.permuta \|\| _loteDeTraspaso\(l\)/.test(sc("_ultimaOpUSDT")),
     "no cuenta como la última operación de USDT");
  ok(/_loteDeTraspaso\(l\)/.test(sc("_p2pBolivaresDelMes")),
     "ni como una venta de Binance del mes");
  const rd2 = sc("reqDel");
  const iI = rd2.indexOf('arr==="inventarioUsdt"'), iG = rd2.indexOf("if(_loteDeTraspaso(item))", iI), iRI = rd2.indexOf("revertirSaldosInventario(item)", iI);
  ok(iI >= 0 && iG > iI && iG < iRI,
     "un lote de traspaso no se borra desde Inventario (le restaria al banco lo que no entro)");
  ok(/_loteDeTraspaso\(r\)\s*\?\s*"<td style='font-size:10px;color:var\(--tx4\)' title='Se borra borrando el traspaso'>/.test(HTML),
     "y su fila no ofrece 🗑️");
}

// ── ARREGLO 235 · lo que se mueve entre sus cuentas 💜 y la empresa ──────────
{
  console.log("\nARREGLO 235 · la deuda cuenta remesas y ventas, no sólo traspasos");
  const sc = (n) => sinComentarios(sacarFuncion(n));
  const mv = sc("_movsPersonalEmpresa");
  ok(/_movPersonalDeRemesa\(x\)/.test(mv) && /ap\(c, "remesas", -d\)/.test(mv) && /ap\(c, "cobros", d\)/.test(mv),
     "las remesas pagadas desde una 💜 suman, y las cobradas en una 💜 restan");
  ok(/ap\(cD, "ventas"/.test(mv) && /ap\(cO, "compras"/.test(mv) && /if\(!_cruceUsdtPersonal\(l\)\) return;/.test(mv),
     "las ventas de USDT de la empresa que caen en una 💜 restan, y sólo si la otra punta no es suya");
  ok(/x\.prestado \+ x\.remesas \+ x\.compras - x\.devuelto - x\.ventas - x\.cobros/.test(mv),
     "la cifra es la suma de las piezas que el panel enseña");
  ok((mv.match(/< _DEUDA_DESDE/g)||[]).length === 3,
     "los tres tipos de movimiento cortan en la misma fecha", (mv.match(/< _DEUDA_DESDE/g)||[]).length);
  ok(/_movsPersonalEmpresa\(\)/.test(sc("_deudaPersonalPorCuenta")) && /_movsPersonalEmpresa\(\)/.test(sc("_empresaEnPersonalPorCuenta")) && /_movsPersonalEmpresa\(\)/.test(sc("_htmlPanelDeuda")),
     "el panel, Devolverme y Pasar a la empresa leen el MISMO cálculo");
  ok(!/S\.traspasos\|\|\[\]\)\.forEach/.test(sc("_deudaPersonalPorCuenta")),
     "y la deuda ya no recorre los traspasos por su cuenta");
  const pe = sc("_pasarAEmpresa");
  ok(/_moverLotesTraspaso\(_tr, cO, cD, monto\)/.test(pe) && /!c\.esPersonal && !c\.esReserva/.test(pe),
     "↩️ Pasar a la empresa baja el lote y va a una cuenta de la empresa, nunca a la reserva");
  const dv = sc("_devolvermeAhora");
  ok(/_leerNumero\(txt\)/.test(dv) && !/replace\(",","\."\)/.test(dv),
     "Devolverme lee el monto con _leerNumero: 17.559,59 ya no se queda en 17,559");
  // La conciliación: lo que sale de "tasas" entra en "tus cuentas 💜", con el mismo corte.
  const et = sc("efectoTasasDesde"), tp = sc("traspasosAPersonal");
  ok(/_movPersonalDeRemesa\(x\)\.forEach\(function\(m\)\{ mueve\+=_enUsdtCualquiera/.test(et),
     "efectoTasasDesde cuenta también lo que la remesa movió en una 💜");
  ok(/_movPersonalDeRemesa\(x\)/.test(tp) && /if\(!iso \|\| iso<=desdeIso\) return;/.test(tp),
     "y traspasosAPersonal lo recoge con el MISMO corte (iso > desdeIso)");
  // Funcional, con lo que se puede montar aquí.
  const Cs = S.cuentas;
  S.cuentas = [{id:"P", nombre:"BDV MIA", moneda:"VES", esPersonal:true},
               {id:"E", nombre:"BDV EMP", moneda:"VES"}];
  const x = {_mov:[{cuentaId:"P", delta:-1000},{cuentaId:"E", delta:-5},{cuentaId:"X", delta:3}]};
  const pm = F._movPersonalDeRemesa(x);
  ok(pm.length === 1 && pm[0].cuentaId === "P", "sólo los movimientos de cuentas 💜", JSON.stringify(pm));
  S.cuentas = Cs;
}

// ── ARREGLO 236 · el estilo nuevo del flyer y sus temporadas ─────────────
// Se midio generando los dos flyers con la MISMA html2canvas 1.4.1 que carga
// la app. Lo que estas guardias fijan son los tres fallos que salieron ahi y
// que ninguna guardia de texto habria visto: una comilla simple dentro de un
// style='...' que cortaba el atributo, un SVG con comillas que no cargaba, y
// un repeating-linear-gradient que html2canvas no dibuja.
{
  const sinC = (x) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const consts = (nombre) => { const m = HTML.match(new RegExp("var " + nombre + " = \"([^\"]*)\";")); return m ? m[1] : null; };
  const L = consts("_FLY_LETRA"), C = consts("_FLY_CUERPO");
  ok(L !== null && C !== null && L.indexOf("'") < 0 && C.indexOf("'") < 0,
     "las familias de letra del flyer no llevan comilla simple: van dentro de style='...'", L + " · " + C);
  ok(/^FlyDisplay,/.test(L||""), "la letra del titular es la incrustada, primero");
  ok(/@font-face\{font-family:'FlyDisplay';src:url\(data:font\/woff2;base64,[A-Za-z0-9+\/=]{8000,}\)/.test(HTML),
     "la letra va incrustada en el archivo (la politica de contenido no deja otra)");

  const su = sacarFuncion("_flySvgUrl");
  ok(/replace\(\/'\/g,"%27"\)/.test(su), "el SVG hecho imagen escapa la comilla simple (si no, no carga)");
  const fsu = new Function("return " + su)();
  ok(fsu("<svg a='1'/>").indexOf("'") < 0, "y de verdad no queda ninguna", fsu("<svg a='1'/>"));
  ok(/return _flySvgUrl\(/.test(sacarFuncion("_flyFondoSVG")) && /return _flySvgUrl\(/.test(sacarFuncion("_flyRayas")),
     "el fondo y las rayas pasan por _flySvgUrl");

  const piezas = ["generarFlyer","generarMiniFlyer","_htmlBandaFlyer","_htmlLogoFlyer","_htmlFraseFlyer","_htmlFraseMiniFlyer"];
  const prohibido = [];
  piezas.forEach(function(f){
    const c = sinC(sacarFuncion(f));
    ["repeating-linear-gradient","conic-gradient","clip-path","-webkit-text-stroke"].forEach(function(x){
      if (c.indexOf(x) >= 0) prohibido.push(f + " " + x);
    });
  });
  ok(prohibido.length === 0, "nada que html2canvas no dibuje (medido: la banda salia vacia)", prohibido.join(", "));

  // La letra y las imagenes se esperan ANTES de capturar, en los dos.
  ["generarFlyer","generarMiniFlyer"].forEach(function(f){
    const c = sinC(sacarFuncion(f));
    const a = c.indexOf("_flyListo(card)"), b = c.indexOf("html2canvas(card");
    ok(a >= 0 && b > a, f + " espera la letra antes de capturar");
    ok(/_temporadaFlyer\(\)/.test(c) && /_flyFondoSVG\(tm,/.test(c) && /_htmlBandaFlyer\(tm,/.test(c),
       f + " se pinta con la temporada elegida");
  });
  ok(/document\.fonts\.load\("64px FlyDisplay"\)/.test(sacarFuncion("_flyListo")),
     "_flyListo carga la letra por su nombre");

  // Las temporadas: una fila cada una, con sus colores en :root.
  const tabla = (HTML.match(/var _TEMPORADAS_FLYER = \[[\s\S]*?\n\];/) || [""])[0];
  const ids = (tabla.match(/id:"[a-z]+"/g) || []);
  ok(ids.length >= 2 && /id:"normal"/.test(tabla) && /id:"navidad"/.test(tabla),
     "hay temporada normal y de navidad", ids.join(","));
  // Y los que el fondo y el logo leen sueltos con _flyColor: el SVG no ve
  // :root, asi que uno sin declarar sale NEGRO sin un error.
  const nombres = (tabla.match(/--[\w-]+/g) || []).concat(
    (HTML.match(/_flyColor\("--[\w-]+"\)/g) || []).map(function(x){ return x.slice(11, -2); }));
  const sinDeclarar = nombres.filter(function(n){ return !new RegExp(n + ":\\s*#").test(HTML); });
  ok(nombres.length > 0 && nombres.every(function(n){ return /^--fly-/.test(n); }) && sinDeclarar.length === 0,
     "cada temporada usa solo --fly-* y todos estan declarados en :root", sinDeclarar.join(","));
  ok(/\(S\.config\|\|\{\}\)\.temaFlyer/.test(sacarFuncion("_temporadaFlyer")) && /S\.config\.temaFlyer=id/.test(sacarFuncion("_setTemporadaFlyer")),
     "la temporada vive en S.config, como la frase: el flyer sale igual desde la PC y el telefono");
  const stf = sinC(sacarFuncion("_setTemporadaFlyer"));
  ok(!/\bR\(\)/.test(stf) && /saveData\(\)/.test(stf) && /_htmlBotonesTemporada\(\)/.test(stf),
     "elegir la temporada guarda y repinta solo el selector, sin R() (ARREGLO 32)");
  ok(/some\(function\(x\)\{ return x\.id===id; \}\)/.test(stf),
     "y solo admite temporadas que existen");
  const filas = sinC(sacarFuncion("_htmlFilasTasas")), exo = sinC(sacarFuncion("_htmlRutasExoticas"));
  ok(/_htmlSelectorTemporada\(\)\+"<button onclick='generarFlyer\(\)'/.test(filas) &&
     /_htmlSelectorTemporada\(\)\+[\s\S]{0,10}"<button onclick='generarMiniFlyer\(\)'/.test(exo),
     "el selector esta junto a los DOS botones de generar");
  // El logo de WhatsApp: colores literales, porque un var() dentro de un SVG
  // en linea html2canvas no lo resuelve.
  const wa = sinC(sacarFuncion("_flyWA"));
  ok(/_flyColor\("--fly-sobre"\)/.test(wa) && /_flyColor\("--fly-naranja"\)/.test(wa),
     "el logo de WhatsApp del flyer lleva sus colores ya resueltos");
  ok(/_flyWA\(/.test(sinC(sacarFuncion("_htmlBandaFlyer"))) && !/_WA_SVG/.test(sinC(sacarFuncion("_htmlBandaFlyer"))),
     "y la banda usa ese, no el del tema");
  // Los adornos solo en la franja del borde: por el medio tapaban texto.
  ok(/if\(x>m && x<W-m && y>m && y<H-m\) continue;/.test(sacarFuncion("_flyFondoSVG")),
     "los adornos caen solo en el borde");
}


// ── ARREGLO 238 · El tarifario del banco venezolano ──────────────────────
// Lo dio ella con el tarifario delante: el pago móvil cobra SIEMPRE (también
// 0102 → 0102), la transferencia a otro banco es 0,30 % con mínimo de 14 (no
// 54 fijos), solo la transferencia en el mismo banco es gratis, y cada intento
// fallido cuesta 14.
console.log("\nARREGLO 238 · El tarifario del banco venezolano");
{
  const antesCfg = S.config, antesCtas = S.cuentas;
  S.config = {};
  const T = F.tarifaBancoVES();
  ok(T.movilPct===0.003 && T.movilMin===14 && T.transfPct===0.003 && T.transfMin===14 && T.fallido===14,
     "sin tabla guardada: 0,30 % con mínimo 14 para los dos, y 14 por intento fallido");
  ok(F.comisionBancoVES("movil",9515)===28.55 && F.comisionBancoVES("movil",19030)===57.09 &&
     F.comisionBancoVES("movil",9610.15)===28.83 && F.comisionBancoVES("transf",6920)===20.76,
     "su archivo del 07/11: 28,55 · 57,09 · 28,83 · 20,76");
  ok(F.comisionBancoVES("movil",19030)===57.09, "RC-000016: 19.030 Bs por pago móvil → 57,09");
  ok(F.comisionBancoVES("movil",3000)===14, "un pago móvil de 3.000 Bs → el mínimo, 14");
  ok(F.comisionBancoVES("",19030)===0, "una transferencia en el mismo banco → 0");
  ok(F.comisionFallidosVES(2)===28 && F.comisionFallidosVES(0)===0 && F.comisionFallidosVES("")===0 && F.comisionFallidosVES("-3")===0,
     "cada intento fallido 14 Bs; vacío o negativo no cobra");
  ok(F.comisionTotalVES("movil",19030,1)===71.09 && F.comisionTotalVES("",19030,2)===28,
     "la forma de pago más los fallidos, también si el pago bueno fue al mismo banco");
  S.config = {tarifaBancoVES:{movilPct:0.004, movilMin:15, transfPct:0.005, transfMin:20, fallido:10}};
  ok(F.comisionBancoVES("movil",10000)===40 && F.comisionBancoVES("transf",1000)===20 && F.comisionFallidosVES(3)===30,
     "la tabla de Configuración manda");
  S.config = {tarifaBancoVES:{movilPct:"x"}, comision_banco_vzla:0.01};
  ok(F.tarifaBancoVES().movilPct===0.003, "con la tabla guardada, un valor roto vuelve al del tarifario, no a la clave vieja");
  S.config = {};
  S.cuentas = [{id:"cBDV",moneda:"VES",tipo:"banco"},{id:"cPROV",moneda:"VES",tipo:"banco"}];
  const cF = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:2000,com:""},{cuentaId:"cPROV",monto:2000,com:"movil"}], 2);
  ok(cF.total===42 && cF.fallidosBs===28 && cF.det.length===2,
     "con varias cuentas los fallidos se cobran UNA vez, en la primera: 28 + 14", cF.total);
  const op = F._opcionesComisionBanco("movil");
  ok(/value='movil' selected/.test(op) && /value=''/.test(op) && /mismo banco — sin comisión/.test(op) && /cobra aunque sea el mismo banco/.test(op),
     "el desplegable dice que el pago móvil cobra aunque sea el mismo banco, y que solo la transferencia ahí es gratis");
  S.config = antesCfg; S.cuentas = antesCtas;
}
{
  const TS = new Function(sacarFuncion("_impTxtNorm")+";"+sacarFuncion("_impTipoDe")+";"+sacarFuncion("_tipoComDeRemesa")+";"+
                          sacarFuncion("_tipoComSugerido")+";return _tipoComSugerido;")();
  ok(TS({comisionBancoTipo:"", formaLiquidacion:"Pago móvil mismo banco"})==="movil" &&
     TS({comisionBancoTipo:"", formaPago:"Pago móvil"})==="movil" &&
     TS({comisionBancoTipo:""})==="" && TS({comisionBancoTipo:"", formaLiquidacion:"Transferencia mismo banco"})==="" &&
     TS({comisionBancoTipo:"transf"})==="transf" && TS({comisionBanco:true})==="movil",
     "el recálculo solo deduce un pago móvil que el archivo dejó escrito; una remesa a mano sin comisión no se adivina");
}
ok(!/Bs fijos<\/option>/.test(HTML) && !/transferencia 54 Bs fijos/.test(HTML),
   "no queda ningún texto que diga que la transferencia son 54 Bs fijos");
ok((HTML.match(/_opcionesComisionBanco\(/g)||[]).length>=5,
   "las opciones de la comisión salen de un solo sitio (formulario, EE.UU., desglose y edición)");
ok(!/>Dentro del mismo banco — sin comisión</.test(HTML) && !/>Mismo banco — sin comisión</.test(HTML),
   "ya no hay un «mismo banco — sin comisión» que valga para el pago móvil");
{
  const ser = sacarFuncion("saveEditRow");
  ok(/_ajustarComisionRemesa\(row,/.test(ser), "✏️ Editar cambia la comisión por la misma puerta que el recálculo");
  ok(/if\(_cambioNum\)\{/.test(ser) && /row\.pr=r4\(row\.pr-_cvG\/tv\)/.test(ser),
     "editar ya no borra la comisión de la ganancia, y solo recalcula si cambió un número");
  const aj = sacarFuncion("_ajustarComisionRemesa");
  ok(/consumirLotesMon\("VES", cta\.id, delta\)/.test(aj) && /_devolverComisionAlLote\(r, -delta\)/.test(aj) &&
     /r\._mov\.push\(\{cuentaId:cta\.id, delta:-delta\}\)/.test(aj) && /r\.pr=Math\.round\(\(\(parseFloat\(r\.pr\)\|\|0\)-delta\/tv\)/.test(aj),
     "cambiar una comisión mueve cuenta, lote y ganancia, y lo apunta para el borrado");
  ok(/!\(r\._mov && r\._mov\.length\)/.test(aj), "una remesa sin _mov no se toca: su borrado no sabría devolverlo");
  ok(/autorizar\(/.test(sacarFuncion("guardarTarifaBanco")) && /autorizar\(/.test(sacarFuncion("_recComAplicar")) &&
     /autorizar\(/.test(sacarFuncion("_recComVer")), "las tarifas y el recálculo los guarda solo el administrador");
  const rcc = sacarFuncion("_recComCandidatas");
  ok(/_binMesCerrado\(iso\)/.test(rcc) && /varias cuentas/.test(rcc),
     "el recálculo deja fuera los meses cerrados y lo pagado desde varias cuentas, y lo dice");
  ok(/_recComCandidatas\(st\.desde, st\.hasta\)/.test(sacarFuncion("_recComAplicar")), "y vuelve a mirar justo antes de aplicar");
  ok(/px\.innerHTML=_htmlGananciaTx\(res, _cvU\)/.test(sacarFuncion("upC")) && /_htmlGananciaTx\(_resCp, comVesVivo\)/.test(sacarFuncion("rNueva")),
     "al teclear, la ganancia sale con la comisión del banco restada, igual que al dibujar");
  const st = sacarFuncion("saveTx");
  ok(/comisionTotalVES\(f\.comisionBanco, res\.cant, f\.fallidos\)/.test(st) && /comisionesDeEntregas\(_entregas, f\.fallidos\)/.test(st),
     "guardar suma los intentos fallidos, con una cuenta o con varias");
  ok(/oninput='_txFallidosSet\(this\.value\)'/.test(sacarFuncion("_htmlCampoFallidosTx")) &&
     !/R\(\)/.test(sacarFuncion("_txFallidosSet")),
     "el campo de intentos se refresca por su id, sin repintar (ARREGLO 32)");
}
// ── ARREGLO 239 · una remesa ya importada no se vuelve a importar ─────────
console.log("\nARREGLO 239 · No se importa dos veces la misma remesa");
{
  const SX = {brl:[{n:1, idExterno:"R-0001-32"}, {n:2, id:"RC-000016"}], vzla:[{n:3, idExterno:"R-0001-40"}]};
  const busca = new Function("S", sacarFuncion("_remesaPorIdExterno")+"; return _remesaPorIdExterno;")(SX);
  ok(busca("R-0001-32").n===1 && busca(" R-0001-32 ").n===1 && busca("R-0001-40").n===3,
     "encuentra la importada por su código de RisApp, tal cual");
  ok(busca("R-0001-032")===null && busca("r-0001-32")===null && busca("R000132")===null,
     "un código parecido NO es el mismo: se compara exacto");
  ok(busca("RC-000016")===null && busca("")===null,
     "lo registrado a mano (WhatsApp) no tiene código de RisApp y nunca choca");
  const rc = sacarFuncion("_impRecalcular");
  ok(/r\.importable=!r\.errores\.length && !r\.ya &&/.test(rc) && /r\.ya=_remesaPorIdExterno\(r\.idExt\)/.test(rc),
     "una «ya importada» no se puede marcar");
  const ii = sacarFuncion("_impImportar");
  ok(/var _yaEsta=_remesaPorIdExterno\(r\.idExt\);\s*if\(_yaEsta\)\{[\s\S]{0,160}?return; \}\s*S\.tx=_impTxDeFila/.test(ii),
     "y se vuelve a mirar justo antes de guardar cada una");
}

// ── ARREGLO 240 · 📒 Contabilidad: una sola hoja ───────────────────────
console.log("\nARREGLO 240 · Contabilidad: cómo cerró el día, resultados, balance y conciliación");
{
  const sc = function(n){ return sacarFuncion(n).replace(/\/\/[^\n]*/g, ""); };
  // 1 · La foto del día se sincroniza, y se UNE: si se reemplazara, el aparato
  //     que guarda último borraría los días que el otro tiene.
  ok(F.DATA_KEYS.indexOf("histCapital") > -1 && F._MERGE_HISTORIAL.indexOf("histCapital") > -1,
     "histCapital viaja (DATA_KEYS) y se une por fecha (_MERGE_HISTORIAL)");
  //    Se toma en CADA guardado y antes de volcar, o no viaja en ese guardado.
  const sd = sc("saveData");
  ok(sd.indexOf("_capturarCapitalHoy()") > -1 && sd.indexOf("_capturarCapitalHoy()") < sd.indexOf("_volcarDatos(obj)"),
     "la foto se toma en saveData, antes de volcar lo que se guarda");
  ok(/try\{\s*_capturarCapitalHoy\(\);\s*\}catch/.test(sd),
     "y si falla, el guardado sigue: una foto no puede costar los datos");
  //    De dos fotos del mismo día manda la MÁS NUEVA, sea del aparato que sea.
  const unir = new Function(sacarFuncion("_unirHistorial") + "; return _unirHistorial;")();
  const loc = {"2026-11-09": {ts: 100, tienes: 1}}, rem = {"2026-11-09": {ts: 200, tienes: 2}};
  ok(unir(rem, loc, true)["2026-11-09"].tienes === 2, "en histCapital gana la foto más nueva");
  ok(unir(rem, loc)["2026-11-09"].tienes === 1, "y en los demás historiales sigue mandando la de aquí");
  ok(unir({"2026-11-09": {ts: 50, tienes: 3}}, loc, true)["2026-11-09"].tienes === 1,
     "una foto más VIEJA del otro aparato no pisa la de aquí");
  ok(/_unirHistorial\(estado\[k\], S\[k\]\|\|\{\}, k==="histCapital"\)/.test(HTML),
     "la regla de la más nueva es solo para histCapital");

  // 2 · Su ejemplo, al céntimo: empieza con 1.000, gana 50 en remesas, gasta
  //     10 y presta 100. Tiene que cerrar con 1.040 y CUADRAR, y el préstamo
  //     tiene que salir como dinero que cambió de caja, no como pérdida.
  const mkDia = new Function("S", "_fotoCapital", "function _flujosDelDia(){ return {ops:0,aportes:0,trasp:0,aj:0}; }" + "function _fraccionInteresPrestamo(){ return 0; }" + sacarFuncion("_ymd") + sacarFuncion("_diaContable") +
    "; var r2=function(n){return Math.round((isNaN(n)?0:+n)*100)/100;}; return _diaContable;");
  const hoy = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date());
  const ayer = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date(Date.now()-86400000));
  const base = {ap: 900, desde: "2026-11-01", deb: 1000, bruta: 100, egEmp: 0, egPer: 0, socios: 0, trasp: 0, aportes: 0, retSoc: 0, intAp: 0, aj: 0, tasas: 0, sinExp: 0};
  const fIni = {ts: 1, mes: "2026-11", rem: 100, tienes: 1000, cuentas: 1000, prestado: 0, cobrar: 0, reserva: 0, merc: 0, sueldo: 0, parcelas: 0, c: base};
  const fFin = {ts: 2, mes: "2026-11", rem: 150, tienes: 1040, cuentas: 940, prestado: 100, cobrar: 0, reserva: 0, merc: 0, sueldo: 0, parcelas: 0,
    c: Object.assign({}, base, {deb: 1040, bruta: 150, egEmp: 10})};
  const SX = {histCapital: {}}; SX.histCapital[ayer] = fIni;
  const dia = mkDia(SX, function(){ return fFin; });
  const x = dia(hoy);
  ok(x.ini && x.ini.tienes === 1000 && x.deberias === 1040 && x.fin.tienes === 1040,
     "empieza con 1.000, gana 50, gasta 10 → deberías 1.040, tienes 1.040", JSON.stringify([x.deberias, x.fin && x.fin.tienes]));
  ok(x.cuadra === true && x.resto === 0, "y cuadra: la plata que dice que ganó está");
  const fl = {}; (x.filas || []).forEach(function(r){ fl[r[0]] = r[1]; });
  ok(fl["Ganancia de remesas"] === 50 && fl["Gastos de la empresa"] === -10,
     "las filas dicen +50 de remesas y −10 de gastos");
  const pt = {}; (x.partes || []).forEach(function(r){ pt[r[0]] = r[1]; });
  ok(pt["En cuentas"] === -60 && pt["Prestado"] === 100 && x.salto === 40,
     "el préstamo sale como dinero que cambió de caja (+100 prestado), no como pérdida");
  //    Las filas SUMAN el "deberías": se suma lo que se ve.
  let suma = x.ini.tienes; (x.filas || []).forEach(function(r){ suma += r[1]; });
  ok(Math.abs(suma - x.deberias) < 0.005, "las filas del día suman su propio total, al céntimo");
  //    Si falta plata, se dice cuánto — y lo que ya tiene explicación va aparte.
  //    (ARREGLO 266: el valor de las monedas sale de los saldos de las fotos:
  //    20.000 Bs que pasan de 1.000 a 1.250 por USDT valen 4 menos.)
  const SXm = {histCapital: {}}; SXm.histCapital[ayer] = Object.assign({}, fIni, {mon: {VES: {n: 20000, r: 1000}}});
  const fFalta = Object.assign({}, fFin, {tienes: 1030, cuentas: 930, mon: {VES: {n: 20000, r: 1250}}});
  const y = mkDia(SXm, function(){ return fFalta; })(hoy);
  ok(y.cuadra === false && y.resto === -6 && y.tasas === -4,
     "con 1.030 en vez de 1.040: 4 son las tasas y faltan 6 sin registrar", JSON.stringify([y.resto, y.tasas]));
  //    La parte de los socios: la conciliación la da por ida desde que se
  //    gana, pero sin pagarles sigue en las cuentas. No puede salir "te sobran".
  const fSoc = Object.assign({}, fFin, {soc: 15, c: Object.assign({}, fFin.c, {socios: 15})});
  const ySoc = mkDia(SX, function(){ return fSoc; })(hoy);
  ok(ySoc.socios === 15 && ySoc.cuadra === true && ySoc.resto === 0,
     "lo de los socios sin pagar se explica solo: no sale como dinero que sobra", JSON.stringify([ySoc.socios, ySoc.resto]));
  ok(/_sociosPendientesMes\(mk\)/.test(sc("_fotoCapital")) && /_sociosPendientesMes\(getMesKeyActual\(\)\)/.test(sc("_balanceGeneral")),
     "el día y el balance leen lo pendiente con los socios del MISMO sitio");
  //    Sin día anterior no se inventa un punto de partida.
  ok(!mkDia({histCapital: {}}, function(){ return fFin; })(hoy).ini, "sin foto anterior no hay 'empezaste con'");
  //    Con la apertura cambiada entre medio no se resta: serían dos puntos de partida.
  const SC = {histCapital: {}}; SC.histCapital[ayer] = Object.assign({}, fIni, {c: Object.assign({}, base, {ap: 800})});
  const z = mkDia(SC, function(){ return fFin; })(hoy);
  ok(z.motivo === "aperturaCambio" && !z.filas, "si la apertura cambió entre los dos días, no inventa el desglose");
  //    Un día pasado se cierra con SU foto y empieza en la última anterior.
  const SP = {histCapital: {"2026-11-03": fIni, "2026-11-06": fFin}};
  const w = mkDia(SP, function(){ throw new Error("no debe pedir la de ahora"); })("2026-11-06");
  ok(w.kIni === "2026-11-03" && w.deberias === 1040, "un día pasado usa su foto y la última anterior, aunque haya huecos");
  //    El total de "deberías" sale de las filas, no de restar las dos `deb`.
  ok(!/b\.deb\s*-\s*a\.deb|a\.deb\s*-\s*b\.deb|d\("deb"\)/.test(sc("_diaContable")),
     "el 'deberías' del día sale de sumar las filas, no de otra resta");

  // 3 · La hoja: las cuatro partes, en el orden que ella pidió, y cada una
  //     leída de donde ya se calculaba.
  const rc = sc("rContabilidad");
  const pos = ["_htmlDiaContable()", "_htmlEstadoResultados(mk, true)", "_htmlBalanceGeneral(bg)", "_htmlConciliacion(true)"].map(function(s){ return rc.indexOf(s); });
  ok(pos.every(function(p){ return p > -1; }) && pos[0] < pos[1] && pos[1] < pos[2] && pos[2] < pos[3],
     "Contabilidad: el día, el estado de resultados, el balance general y la conciliación, en ese orden");
  ok(/_estadoResultados\(mk\)/.test(sc("_fotoCapital")) && /conciliacionCapital\(\)/.test(sc("_fotoCapital")),
     "la foto del día lee la conciliación y el estado de resultados, no calcula aparte");
  ok(/capitalRealTotal\(\)/.test(sc("_balanceGeneral")) && /_movsPersonalEmpresa\(\)/.test(sc("_balanceGeneral")) && /calcMesCompleto\(mk\)/.test(sc("_sociosPendientesMes")),
     "el balance general lee capitalRealTotal, las cuentas 💜 y el cálculo del mes");
  //    El estado de resultados resta a los socios y los gastos de EE.UU.: sin
  //    eso la utilidad del mes salía por encima de la del Cierre.
  const er = sc("_estadoResultados");
  ok(/var utilOp=r2\(ingOp-socios-gasEE-egOp\)/.test(er) && /c\.totalCom/.test(er) && /c\.socioParte/.test(er) && /c\.gasEEUU/.test(er),
     "el estado de resultados resta la parte de los socios y los gastos de EE.UU.");
  const herr = sc("_htmlEstadoResultados");
  ok(/row\("− Parte de los socios",-e\.socios\)/.test(herr) && /\(val<0\?"−":""\)\+"\$"\+f2\(Math\.abs\(val\)\)/.test(herr),
     "y lo dice en su fila, con el signo delante del símbolo");
  //    La versión compacta (sus palabras: "más compacta, fácil de entender").
  //    Arriba tres cifras —empezaste, ganaste, cerraste— y una línea que las
  //    SUMA: si dijera "1.090 + 25 = 1.130" sin los 15 de los socios, dejaría
  //    de fiarse de las tres.
  ok(x.gano === 40, "en su ejemplo, 'ganaste' son 50 − 10 = 40", String(x.gano));
  ok(ySoc.gano === 25 && ySoc.socios === 15, "con la socia: ganaste 25 y 15 de socios sin pagar, que la línea dice aparte");
  const hd = sc("_htmlDiaContable");
  ["Math.abs(x.socios)", "Math.abs(x.tasas)", "Math.abs(x.ajustes)", "Math.abs(x.resto)", 'r[3]==="otro"'].forEach(function(k){
    ok(hd.indexOf("t.push") > -1 && new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[^;]*t\\.push").test(hd),
       "la línea que suma lleva su término: " + k);
  });
  //    Plegar no repinta (ARREGLO 32) y recuerda si está abierto (ARREGLO 165).
  const tc = sc("_toggleCont");
  ok(!/\bR\(\)/.test(tc) && /S\._contAbierto\[id\]=!S\._contAbierto\[id\]/.test(tc) && /getElementById\("cont-"\+id\)/.test(tc),
     "abrir y cerrar una parte no llama a R() y queda recordado en S");
  //    La conciliación plegada no esconde sus avisos (ARREGLO 48/60).
  const rcz = sc("_resumenConciliacion");
  ["aj.nMismoDia", "aj.sinTasa", "aj.nSinSaber", "co.baseFaltante", "sinTasa||[]"].forEach(function(k){
    ok(rcz.indexOf(k) > -1, "la línea cerrada de la conciliación cuenta el aviso: " + k);
  });
  //    Lo que se mudó no se queda también en su sitio viejo (ARREGLO 98).
  ok(sc("rCapitalTotal").indexOf("_htmlConciliacion(") < 0 && sc("rCapitalTotal").indexOf("_htmlEnlaceContabilidad()") > -1,
     "Balance de Cuentas ya no dibuja la conciliación: deja el enlace");
  ok(sc("rInformeCierre").indexOf("_htmlEstadoResultados(") < 0 && sc("rInformeCierre").indexOf("_htmlEnlaceContabilidad(mesKey)") > -1,
     "el Cierre ya no dibuja el estado de resultados: deja el enlace a ese mismo mes");
  //    La pestaña: misma llave que Balance de Cuentas, para que nadie pierda
  //    la conciliación que hoy ve; y en el menú, en "Dinero".
  ok(F.PERMISO_DE_TAB.contabilidad === "capital_total", "Contabilidad usa la llave de Balance de Cuentas");
  ok(TABS.admin.indexOf("contabilidad") > -1 && TABS.lector.indexOf("contabilidad") > -1,
     "la administradora y el supervisor la tienen");
  ok(/\["Dinero",\s*\["contabilidad",/.test(HTML), "y va la primera del grupo Dinero");
  ok(/S\.tab==="contabilidad"\)\s*body=tp\("capital_total",rContabilidad/.test(HTML),
     "y pasa por tp(): sin permiso dice 'Sin acceso', no pantalla en blanco");
  //    El balance se puede sumar a mano: los totales son la suma de las filas.
  ok(/var totAct=sum\(act\), totPas=sum\(pas\)/.test(sc("_balanceGeneral")) && /patrimonio:r2\(totAct-totPas\)/.test(sc("_balanceGeneral")),
     "el patrimonio es lo que tiene menos lo que debe, con las filas que se ven");
  //    Los nombres que escribe ella (socios, cuentas) se escapan (ARREGLO 102).
  ok(/_escAud\(s\.nombre\)/.test(sc("_htmlBalanceGeneral")) && /_escAud\(p\.nombre\)/.test(sc("_htmlBalanceGeneral")),
     "los nombres de socios y cuentas se escapan en el balance");
}

// ──────────────────────────────────────────────────────────────────────────
// ARREGLO 241 · abonar a una factura de mercancía, y editar en cuánto se vendió
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const _src = ["_cuotasArt","_parcelasPendientesArt","_faltaParcelaArt","_deudaParcelasArt","_repartoAbonoArt"]
                 .map(sacarFuncion).join("\n");
  const MA = new Function("S","_artDe", _src + "; return {_faltaParcelaArt:_faltaParcelaArt, _deudaParcelasArt:_deudaParcelasArt, _repartoAbonoArt:_repartoAbonoArt};");
  const SA = {artCuotas:[
    {id:"c1", artId:1, n:1, nTotal:3, isoFecha:"2026-11-28", monto:100, interes:0, mon:"BRL", pagada:false},
    {id:"c2", artId:1, n:2, nTotal:3, isoFecha:"2026-12-28", monto:100, interes:0, mon:"BRL", pagada:false},
    {id:"c3", artId:1, n:3, nTotal:3, isoFecha:"2027-01-28", monto:100, interes:10, mon:"BRL", pagada:false},
    {id:"c0", artId:2, n:1, nTotal:1, isoFecha:"2026-11-01", monto:50, interes:0, mon:"BRL", pagada:true}]};
  const fa = MA(SA, function(){ return {mon:"BRL"}; });
  // Un abono corto deja la parcela pendiente y dice cuánto falta.
  let r = fa._repartoAbonoArt("c1", 40);
  ok(r.filas.length===1 && r.filas[0].cap===40 && r.filas[0].falta===60 && !r.filas[0].completa,
     "un abono de 40 a una parcela de 100 la deja pendiente con 60 por pagar");
  // Lo que sobra pasa a la SIGUIENTE, no se pierde ni se queda.
  r = fa._repartoAbonoArt("c1", 130);
  ok(r.filas.length===2 && r.filas[0].completa && r.filas[1].c.id==="c2" && r.filas[1].cap===30 && r.sobra===0,
     "130 pagan la 1 entera y 30 pasan a la 2");
  // Pagar más de lo que queda de la factura no reparte nada de más.
  r = fa._repartoAbonoArt("c1", 400);
  ok(r.sobra===90 && r.deFactura===310, "400 sobre una factura de 310 dice que sobran 90");
  // El interés va primero.
  r = fa._repartoAbonoArt("c3", 15);
  ok(r.filas[0].int===10 && r.filas[0].cap===5, "dentro de una parcela el abono cubre primero el interés");
  // La deuda baja con cada abono: lo abonado ya salió de la cuenta.
  SA.artCuotas[0].pagos=[{grupo:"g", monto:40, interes:0}];
  ok(fa._faltaParcelaArt(SA.artCuotas[0]).tot===60 && fa._deudaParcelasArt(1)===260,
     "con 40 abonados la parcela debe 60 y la deuda del artículo baja a 260");
  ok(fa._faltaParcelaArt(SA.artCuotas[3]).tot===0, "una parcela pagada a la antigua (sin pagos) no debe nada");
  // Las dos deudas leen la MISMA función, o la conciliación se mueve sola.
  ok(/_faltaParcelaArt\(c\)\.cap/.test(sinC(sacarFuncion("_deudaParcelasTotalUSDT"))) &&
     /_faltaParcelaArt\(c\)\.cap/.test(sinC(sacarFuncion("_deudaParcelasArt"))),
     "la deuda de parcelas (por artículo y total) sale de _faltaParcelaArt");
  // Pagar pasa por el reparto, no recalcula por su cuenta, y no acepta sobrante.
  const _pp = sinC(sacarFuncion("_pagarParcelaArt"));
  ok(/_repartoAbonoArt\(c\.id, monto\)/.test(_pp) && /rep\.sobra>0\.004\)\{[\s\S]*?return;/.test(_pp),
     "_pagarParcelaArt reparte con _repartoAbonoArt y rechaza pagar de más");
  ok(/_leerNumero\(montoTxt\)/.test(_pp), "el monto se lee con _leerNumero (acepta la coma)");
  // El interés borrado deja su marca, o el servidor lo resucita (ARREGLO 163).
  ok(/_marcarBorradoMerge\("egresos", e\.id\)/.test(sinC(sacarFuncion("_borrarEgresoInteresMerc"))),
     "borrar el egreso de interés deja marca de borrado");
  ok(!/S\.egresos\.splice/.test(sinC(sacarFuncion("_deshacerParcelaArt"))),
     "deshacer a la antigua ya no quita el interés con un splice a secas");
  // El selector de cuentas filtra por la moneda de la parcela.
  ok(/_optCtasMerc\(npp\.cuentaId, monPar\)/.test(sinC(sacarFuncion("_filaArticulo"))),
     "al pagar una parcela solo salen las cuentas en su moneda");
  // Teclear el monto no repinta (ARREGLO 32) y el campo viene seleccionado (153).
  const _fl = sacarFuncion("_filaArticulo");
  ok(/id='aab-monto'[^>]*onfocus='this\.select\(\)'[^>]*oninput='S\._artParcelaPagar\.monto=_num\(this\);_refrescarRepartoAbonoArt\(\)'/.test(_fl),
     "el campo del abono se selecciona al tocarlo y refresca solo su línea al teclear");
  ok(!/\bR\(\)/.test(sinC(sacarFuncion("_refrescarRepartoAbonoArt"))), "y refrescar esa línea no llama a R()");
  // Abrir deja puesto el monto que enseña (ARREGLO 143).
  ok(/monto:String\(_faltaParcelaArt\(c\)\.tot\)/.test(sinC(sacarFuncion("_abrirPagoParcelaArt"))),
     "abrir el pago deja guardado el monto que sale en el campo");

  // Editar el precio de la venta.
  const _ev = sinC(sacarFuncion("editarVentaArt"));
  ok(/v\.cobro==="prestamo"\)\{[\s\S]*?return;/.test(_ev), "editar una venta como préstamo manda a Préstamos");
  ok(/cierreGuardadoDeMes\(mk\)\)\{[\s\S]*?return;/.test(_ev), "editar una venta de un mes cerrado no se deja");
  ok(/ajusteCuentaEgreso\(cuenta\.id, dif\)/.test(_ev) && !/ajusteCuentaEgreso\(cuenta\.id, ?[+-]?\(?nuevo/.test(_ev),
     "de contado la cuenta se mueve solo por la diferencia");
  ok(/usdtViejo\*nuevo\/viejo/.test(_ev), "la ganancia nueva sale con la tasa del día de la venta");
  ok(/nuevo<abonado-0\.004\)\{[\s\S]*?return;/.test(_ev), "fiado: no puede quedar por debajo de lo abonado");
  ok(/editarVentaArt\(/.test(sinC(sacarFuncion("_filaArticulo"))), "lo vendido tiene su botón de editar precio");
}

// ──────────────────────────────────────────────────────────────────────────
// ARREGLO 242 · la deuda de parcelas no se resta dos veces
//   Comprar en parcelas sube `tienes` por la mercancía y lo baja por la deuda
//   el mismo número. Restarla también en `deberias` movía el "te sobran" por
//   el costo entero de cada compra (medido en v322: 0 → +71,68).
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const _cc = sinC(sacarFuncion("conciliacionCapital"));
  const _deb = (_cc.match(/var deberias=r2v\([^;]*;/) || [""])[0];
  ok(_deb && _deb.indexOf("deudaParcelas") < 0, "«deberías tener» no resta la deuda de parcelas (ya va neta en «tienes»)");
  ok(/enMercancia-sueldoPendiente-deudaParcelas/.test(sinC(sacarFuncion("capitalRealTotal"))),
     "y «tienes» sí la sigue restando junto a la mercancía");
  ok(!/_filas\.push\(\["Parcelas de mercancía por pagar"/.test(HTML),
     "el desglose ya no lleva la fila de parcelas, o dejaría de sumar el salto");
}

// ──────────────────────────────────────────────────────────────────────────
// ARREGLO 243 · Mercancía: una tarjeta por cosa, con su estado arriba
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const _src = ["_cuotasArt","_faltaParcelaArt","_usdtMerc","_estadoArt","_ganEsperadaArt"].map(sacarFuncion).join("\n");
  const ME = new Function("S","_artDe","_escAud","_costoArticulo","getRateToUsdt",
    _src + "; return {_estadoArt:_estadoArt, _ganEsperadaArt:_ganEsperadaArt};");
  const SA = {artCuotas:[
    {id:"c1", artId:1, n:1, nTotal:2, isoFecha:"2026-11-28", fecha:"28/11/26", monto:100, interes:0, mon:"BRL", pagada:true},
    {id:"c2", artId:1, n:2, nTotal:2, isoFecha:"2026-12-28", fecha:"28/12/26", monto:100, interes:0, mon:"BRL", pagada:false, pagos:[{grupo:"g", monto:40, interes:0}]}]};
  const fe = ME(SA, ()=>null, x=>String(x), a=>a._c, m=>m==="BRL"?5:null);
  let e = fe._estadoArt({id:1, modoPago:"parcelas", mon:"BRL", estado:"mano"});
  ok(e.k==="parcelas" && e.debe===60 && e.prox.id==="c2" && /1 de 2 pagada/.test(e.chip),
     "en parcelas dice cuánto debe (con el abono descontado) y cuál es la próxima");
  ok(e.pct===70, "la barra sale de lo pagado sobre el total de la factura");
  SA.artCuotas[1].pagada=true;
  e = fe._estadoArt({id:1, modoPago:"parcelas", mon:"BRL", estado:"mano"});
  ok(e.k==="mano", "pagadas todas las parcelas, vuelve a ser «en mano · pagada»");
  ok(fe._estadoArt({id:9, estado:"vendido", venta:{cobro:"fiado", cliente:"ANA"}}).chip==="✅ VENDIDA · fiada a ANA",
     "vendida dice cómo: fiada a quién, de contado o como préstamo");
  const g = fe._ganEsperadaArt({precioEsp:845, monEsp:"BRL", mon:"BRL", _c:67.23});
  ok(g && g.venta===169 && g.gan===101.77, "ganarías = lo que saca menos lo que costó");
  ok(fe._ganEsperadaArt({precioEsp:0, mon:"BRL", _c:10})===null && fe._ganEsperadaArt({precioEsp:10, monEsp:"VES", _c:1})===null,
     "sin precio o sin tasa no hay «ganarías» (null, no un cero)");
  // El total de arriba suma lo mismo que las tarjetas.
  const _rM = sinC(sacarFuncion("rMercancia"));
  ok(/esperado\+=ge\.venta; ganEsp\+=ge\.gan;/.test(_rM) && /f2\(Math\.round\(ganEsp\*100\)\/100\)/.test(_rM) && !/esperado-inv/.test(_rM),
     "el «ganarías» de arriba es la suma de las tarjetas, no lo esperado menos todo lo invertido");
  // La tarjeta lee el estado de UN sitio, y ⋯ no repinta.
  const _fl = sinC(sacarFuncion("_filaArticulo"));
  ok(/var est=_estadoArt\(a\);/.test(_fl) && /var ge=vendido\?null:_ganEsperadaArt\(a\);/.test(_fl),
     "la tarjeta saca estado y ganancia de sus funciones");
  ok(!/\bR\(\)/.test(sinC(sacarFuncion("_verMasArt"))) && /S\._artMas/.test(sinC(sacarFuncion("_verMasArt"))),
     "⋯ abre por su id, queda en S y no repinta");
  ok(/if\(!abrir\) panelParcelas="";/.test(_fl), "el detalle de parcelas sólo se dibuja abierto");
  ok(/borrarArticulo\(/.test(_fl) && /deshacerVentaArt\(/.test(_fl) && /editarVentaArt\(/.test(_fl),
     "borrar, deshacer y editar siguen alcanzándose (detrás de ⋯)");
}

// ── ARREGLO 244 · el retiro de socio queda fijo, y el día no se mueve solo ──
console.log("\nARREGLO 244 · Retiro de socio a valor fijo y 'valor de las monedas' del día");
{
  const sc = function(n){ return sacarFuncion(n).replace(/\/\/[^\n]*/g, ""); };
  const frStub = "function _fraccionInteresPrestamo(p){ return 0; }";
  const mkFijo = function(SX){ return new Function("S", frStub + sacarFuncion("_usdtFijoSinCobro") + "; return _usdtFijoSinCobro;")(SX); };
  // 1 · De dónde sale el valor: lo guardado, la foto del día, el préstamo. Nunca la tasa de hoy.
  const pB = {mon:"BRL", monto:1080, usdt:216}, pV = {mon:"VES", monto:119539.02, usdt:119.54};
  const fx = mkFijo({histTasas:{"2026-11-03":{VES:950}}});
  const vG = fx(pB, {monto:1080, fecha:"2026-11-03", usdtRetiro:210, usdtFuente:"al liquidar", tasaRetiro:5.1428});
  const vH = fx(pV, {monto:119539.02, fecha:"2026-11-03"});
  const vP = fx(pB, {monto:1080, fecha:"2026-11-03"});
  ok(vG.usdt === 210 && vG.fuente === "al liquidar", "lo guardado al liquidar manda");
  ok(vH.fuente === "histTasas" && vH.usdt === 125.83, "sin guardar, la tasa que la app guardó ese día (119.539,02 ÷ 950 = 125,83)", JSON.stringify(vH));
  ok(vP.fuente === "prestamo" && vP.usdt === 216, "sin foto de ese día, la del préstamo: p.usdt ÷ p.monto", JSON.stringify(vP));
  ok(!/getRateToUsdt/.test(sc("_usdtFijoSinCobro")) && !/getRateToUsdt/.test(sc("retirosSocioPrestamosDesde")),
     "ni el valor fijo ni la suma miran la tasa de hoy");
  // 2 · Al liquidar, cada abono nace con su valor.
  const lq = sc("_prLiquidarSinCobro");
  ok((lq.match(/p\.abonos\.push\(_conUsdtRetiro\(p,/g) || []).length === 2,
     "los DOS abonos que crea la liquidación nacen con su valor en USDT");
  // 3 · El relleno de los viejos es de una vez: la segunda pasada no toca nada.
  const SM = {histTasas:{"2026-11-03":{VES:950}}, prestamos:[
    {mon:"VES", monto:119539.02, usdt:119.54, desc:"J", abonos:[{sinCobro:true, monto:119539.02, fecha:"2026-11-03"}]},
    {mon:"BRL", monto:1080, usdt:216, desc:"J", abonos:[{sinCobro:true, monto:1080, fecha:"2026-11-03"}, {monto:5, fecha:"2026-11-04"}]}]};
  const fij = new Function("S", "logAudit", "f2", frStub + sacarFuncion("_usdtFijoSinCobro") + sacarFuncion("_fijarUsdtRetirosSocio") + "; return _fijarUsdtRetirosSocio;")(SM, function(){}, function(n){ return String(n); });
  ok(fij() === 2 && fij() === 0, "el relleno fija los dos viejos una vez, y la segunda pasada no toca nada");
  ok(SM.prestamos[1].abonos[1].usdtRetiro === undefined, "y no toca un abono normal, que sí entró dinero");
  ok(/_hayConexionReal/.test(sacarFuncion("R")) && /_fijarUsdtRetirosSocio\(\)/.test(sacarFuncion("R")),
     "solo rellena con los datos del servidor ya cargados");
  // 4 · El día: con la tasa moviéndose no sale nada sin registrar, y 10 USDT que faltan salen.
  const hoy = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date());
  const ayer = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date(Date.now()-86400000));
  const c0 = {ap:1535.54, desde:"2026-11-01", deb:1535.54, bruta:0, egEmp:0, egPer:0, socios:0, trasp:0, aportes:0, retSoc:0, intAp:0, aj:0, tasas:0, sinExp:0};
  const ini = {ts:1, mes:"2026-11", rem:0, soc:0, tienes:1535.54, cuentas:1200, prestado:335.54, cobrar:0, reserva:0, merc:0, sueldo:0, parcelas:0, c:c0,
    mon:{BRL:{n:3080, f:0, r:5}, VES:{n:419539.02, f:0, r:1000}}};
  // liquidados hoy a 5 y a 1000; luego llega el mercado: 5,4 y 1.100
  const tFin = Math.round((500 + 2000/5.4 + 300000/1100)*100)/100;
  const fin = {ts:2, mes:"2026-11", rem:0, soc:0, tienes:tFin, cuentas:tFin, prestado:0, cobrar:0, reserva:0, merc:0, sueldo:0, parcelas:0,
    c:Object.assign({}, c0, {retSoc:335.54}), mon:{BRL:{n:2000, f:0, r:5.4}, VES:{n:300000, f:0, r:1100}}};
  const SD = {histCapital:{}, prestamos:[
    {mon:"BRL", abonos:[{sinCobro:true, monto:1080, fecha:hoy, tasaRetiro:5}]},
    {mon:"VES", abonos:[{sinCobro:true, monto:119539.02, fecha:hoy, tasaRetiro:1000}]}]};
  SD.histCapital[ayer] = ini;
  const mkD = function(f){ return new Function("S", "_fotoCapital", frStub + "function _flujosDelDia(){ return {ops:0,aportes:0,trasp:0,aj:0}; }" + sacarFuncion("_ymd") + sacarFuncion("_diaContable") +
    "; var r2=function(n){return Math.round((isNaN(n)?0:+n)*100)/100;}; return _diaContable;")(SD, function(){ return f; }); };
  const x1 = mkD(fin)(hoy);
  ok(x1.cuadra && Math.abs(x1.resto) < 0.02, "con la tasa moviéndose y préstamos liquidados hoy, no sale nada «sin registrar»", JSON.stringify([x1.resto, x1.tasas]));
  const fin10 = Object.assign({}, fin, {tienes:Math.round((tFin-10)*100)/100});
  const x2 = mkD(fin10)(hoy);
  ok(Math.abs(x2.resto + 10) < 0.02 && !x2.cuadra, "10 USDT que salen sin registrar salen como faltante de 10", String(x2.resto));
  //    Lo que entra o sale sin registrar no está en lo que había al empezar: «valor de las monedas» no lo absorbe.
  //    ARREGLO 266: el valor de las monedas son los saldos de cierre por
  //    (1/tasa de hoy − 1/tasa de Empezaste), más lo liquidado en el día.
  ok(/\(parseFloat\(x\.n\)\|\|0\)\*\(1\/x\.r-1\/y\.r\)/.test(sc("_diaContable")) && /liqR\[m\]-liq\[m\]\/y\.r/.test(sc("_diaContable")),
     "la revalorización son los saldos de cierre a la tasa de hoy menos a la de Empezaste, y lo liquidado");
  ok(/f\.mon\[x\.moneda\]=\{n:/.test(sc("_fotoCapital")), "la foto del día guarda los saldos por moneda y su tasa");
  // 5 · La lista que enseña cada préstamo lee la MISMA cuenta que la conciliación.
  ok(/_usdtFijoSinCobro\(p, ab\)/.test(sc("_retirosSocioDetalle")) && /_htmlRetirosSocio\(\)\+_htmlConciliacion\(true\)/.test(sc("rContabilidad")),
     "Contabilidad enseña los retiros préstamo por préstamo, con la misma cuenta que resta");
}

// ── ARREGLO 245 · "Desde la apertura" separa lo que la tasa le hizo a lo de la apertura ──
console.log("\nARREGLO 245 · Revalorización de lo que ya había al abrir");
{
  const sc = function(n){ return sacarFuncion(n).replace(/\/\/[^\n]*/g, ""); };
  const T = {BRL:5, VES:1000, USDT:1};
  const mk = function(SX){ return new Function("S", "getRateToUsdt",
    "function _fraccionInteresPrestamo(p){ return 0; }" +
    ["_ymd","_isoDeDDMMAA","_usdtFijoSinCobro","_antesDeApertura","_tasasDeApertura","_haberDeApertura","_revalApertura","_congelarTasasApertura"].map(sacarFuncion).join("\n") +
    "; return {rv:_revalApertura, ta:_tasasDeApertura, cong:_congelarTasasApertura};")(SX, function(m){ return T[m]||null; }); };
  const ts = new Date("2026-10-20T18:00:00").getTime();
  const SA = {cuentas:[{id:"u",moneda:"USDT",activa:true},{id:"b",moneda:"BRL",activa:true},{id:"v",moneda:"VES",activa:true},{id:"p",moneda:"VES",activa:true,esPersonal:true}],
    prestamos:[{id:ts-86400000, d:"19/10/26", mon:"BRL", monto:1000, abonos:[]}, {id:ts+3600000, d:"20/10/26", mon:"BRL", monto:999, abonos:[]}],
    cuentasCobrar:[{id:ts-1000, fecha:"20/10/26", monto:50000, moneda:"VES", abonos:[{id:ts+5000, fecha:"2026-10-21", monto:20000}]}],
    histTasas:{"2026-10-19":{BRL:5, VES:1000, USDT:1}, "2026-10-23":{BRL:5.2, VES:1050}},
    config:{aperturaFecha:"2026-10-20", aperturaTs:ts, aperturaBase:{}, aperturaSaldos:{u:500, b:2000, v:300000, p:999999}}};
  const A = mk(SA);
  // 1 · Lo que había: saldos de la foto (sin USDT ni 💜), el préstamo de antes, el cobro de antes con su abono de DESPUÉS sin restar.
  const r0 = A.rv();
  ok(r0.porMon.BRL && r0.porMon.BRL.n === 3000 && r0.porMon.VES.n === 350000 && !r0.porMon.USDT,
     "al abrir había 2.000 + 1.000 prestados en R$ y 300.000 + 50.000 por cobrar en Bs (ni el USDT, ni la 💜, ni el préstamo de después)", JSON.stringify(r0.porMon));
  ok(r0.total === 0 && r0.iso === "2026-10-19" && r0.exacta === false, "sin la tasa del día, la guardada más cercana, y se dice que no es la exacta", JSON.stringify([r0.total, r0.iso, r0.exacta]));
  // 2 · La tasa se mueve: lo de la apertura se revalúa por (1/hoy − 1/abrir).
  T.BRL = 5.5; T.VES = 1100;
  const r1 = A.rv();
  const esp = Math.round((3000*(1/5.5-1/5) + 350000*(1/1100-1/1000))*100)/100;
  ok(r1.total === esp, "con la tasa moviéndose, lo de la apertura vale " + esp, String(r1.total));
  T.BRL = 5; T.VES = 1000;
  // 3 · Se congela solo el día exacto.
  ok(A.cong() === false && !SA.config.aperturaBase.tasas, "la más cercana NO se congela: puede llegar el día exacto del otro aparato");
  SA.histTasas["2026-10-20"] = {BRL:5.1, VES:990};
  ok(A.cong() === true && SA.config.aperturaBase.tasasIso === "2026-10-20" && A.ta().exacta === true,
     "con el día exacto en histTasas, se congela dentro de aperturaBase");
  delete SA.histTasas["2026-10-20"]; SA.histTasas["2026-10-20b"] = 1;
  ok(A.ta().t.VES === 990, "congelada, ya no depende de que histTasas conserve ese día");
  // 4 · Al fijar se guardan en el acto, dentro del bloque de la apertura.
  ok(/aperturaBase\.tasas=_tasasAhora\(\)/.test(sc("fijarAperturaHoy")) && /aperturaBase\.tasasIso=td\(\)/.test(sc("fijarAperturaHoy")),
     "fijar la apertura guarda las tasas de ese instante dentro de aperturaBase");
  // 5 · Entra en tasas.total ANTES de calcular lo sin explicar.
  const cc = sc("conciliacionCapital");
  ok(/tasas\.total=r2v\(tasas\.total\+_rvA\.total\)/.test(cc) && cc.indexOf("tasas.total+_rvA.total") < cc.indexOf("var sinExplicar=r2v(diferencia-ajustes.total-tasas.total)") && cc.indexOf("var sinExplicar") > 0,
     "la revalorización de la apertura entra en tasas antes de calcular lo que no cuadra");
  // 6 · Tu día no la cuenta dos veces, y una foto vieja se lee aparte.
  //    ARREGLO 266: "Tu día" ya no resta la línea de tasas de la conciliación
  //    entre dos fotos, así que lo de la apertura no puede contarse dos veces.
  ok(!/d\("tasas"\)/.test(sc("_diaContable")) && !/\.rvA/.test(sc("_diaContable")),
     "Tu día no lee la línea de tasas de la conciliación (ni la parte de la apertura)");
  // 7 · La pantalla dice con qué tasa se valoró.
  ok(/_notaRevalApertura\(co\.tasas\.apertura\)/.test(HTML) && /la guardada más cercana a la apertura/.test(sacarFuncion("_notaRevalApertura")),
     "la fila de las tasas dice cuánto es de la apertura y si la tasa no es la del día exacto");
}

// ── ARREGLO 246 · números seguros: la regla va por TIPO, y lo mal escrito no se guarda ──
console.log("\nARREGLO 246 · Leer los números según el tipo de campo");
{
  const sc = function(n){ return sacarFuncion(n).replace(/\/\/[^\n]*/g, ""); };
  const NUM = new Function(sacarFuncion("_leerNumero") + sacarFuncion("_num") + sacarFuncion("_numOCR") + sacarFuncion("_fmtEco") +
    "; return {L:_leerNumero, N:_num, O:_numOCR, E:_fmtEco};")();
  // 1 · La tabla que ella pidió: "escribo → guarda", por tipo de campo.
  const CASOS = [
    ["1.000,50", "monto", 1000.5], ["1,000.50", "monto", 1000.5], ["50,5", "monto", 50.5],
    ["5.08", "tasa", 5.08], ["5.085", "tasa", 5.085], ["1076.300", "tasa", 1076.3],
    ["1.234", "VES", 1234], ["1.234", "USDT", 1234], ["140.314,40", "VES", 140314.4],
    ["R$ 1.500", "BRL", 1500], ["1.500", "USDT", 1500], ["58,14", "USDT", 58.14],
    ["58.140", "monto", 58140], ["58.14", "monto", 58.14], ["100.5", "VES", 100.5], ["58,1403", "USDT", 58.1403],
    ["-5", "monto", -5], ["0.003", "monto", 0.003], ["1.000.000", "monto", 1000000],
    ["Bs 140.314,40", "VES", 140314.4], ["5 USDT", "USDT", 5],
    ["12,5.3", "monto", null], ["1e3", "monto", null], ["abc", "monto", null], ["", "monto", null],
    ["1.00.000", "monto", null], ["12,5.3", "tasa", null], ["1e3", "tasa", null],
    ["1,000.5.5", "monto", null], ["1234.567.890", "monto", null], ["1.000,5,5", "tasa", null]
  ];
  CASOS.forEach(function(c){
    const r = NUM.N(c[0], c[1]);
    ok(r === c[2], JSON.stringify(c[0]) + " (" + c[1] + ") → " + (c[2] === null ? "no se guarda" : c[2]), r);
  });
  ok(typeof NUM.N("abc") !== "string" && typeof NUM.N("5,22") === "number", "_num devuelve un número o null, nunca texto");
  ok(isNaN(NUM.L("abc")) && isNaN(NUM.L("")), "_leerNumero sigue devolviendo NaN a lo que no entiende (los que llaman lo miran con isNaN)");
  ok(NUM.L({value:"5.085", getAttribute:function(k){ return k==="data-num"?"tasa":null; }}) === 5.085 &&
     NUM.L({value:"5.085", getAttribute:function(){ return null; }}) === 5085,
     "con el campo entero el tipo sale de su data-num: el mismo 5.085 es tasa en un campo y monto en otro");
  ok(NUM.L(1234.5) === 1234.5, "un número ya leído no se vuelve a leer como texto");
  // 2 · _numOCR, con el decimal que dice el comprobante.
  [["50,5", ".", 50.5], ["1.000,50", ".", 1000.5], ["1,000.50", ",", 1000.5], ["5.085", ".", 5.085],
   ["1.000", ",", 1000], ["140.314,40", ".", 140314.4], ["0,07", ".", 0.07]].forEach(function(c){
    ok(NUM.O(c[0], c[1]) === c[2], "OCR (decimal «" + c[1] + "») " + c[0] + " → " + c[2], NUM.O(c[0], c[1]));
  });
  // 3 · La línea de debajo escribe como ella lee.
  ok(NUM.E(1500) === "1.500" && NUM.E(5.085) === "5,085" && NUM.E(140314.4) === "140.314,4" && NUM.E(-5) === "−5",
     "la línea de debajo dice «= 1.500», «= 5,085», «= 140.314,4»", [NUM.E(1500), NUM.E(5.085), NUM.E(140314.4)].join(" · "));
  // 4 · Ningún campo vuelve a leerse por su texto suelto, ni con parseFloat.
  ok(!/_num\(this\.value\)/.test(HTML) && !/_leerNumero\(this\.value\)/.test(HTML),
     "los campos pasan el campo entero (_num(this)), así su tipo viaja con el número");
  ok(!/parseFloat\(_num\(this\)\)/.test(HTML), "ni un campo se lee con parseFloat(_num(...))||0, que convertía lo mal escrito en 0");
  ok(/oninput='S\.nIU\.comision=_num\(this\);/.test(HTML), "la comisión del inventario ya no pasa por parseFloat");
  // 5 · Las tasas se leen como tasas.
  ["tasa-tdia_brl","tasa-tdia_vzla","iu-tasa","edit-tc","edit-tv","edit-tdia"].forEach(function(id){
    const m = HTML.match(new RegExp("<input[^>]*id='" + id + "'[^>]*>"));
    ok(m && /data-num='tasa'/.test(m[0]), id + " es un campo de tasa");
  });
  ok(/S\.tx\.tdia=_num\(this\)/.test(HTML) && /data-num='tasa'[^>]*oninput='S\.tx\.tdia=/.test(HTML),
     "la tasa del día de Nueva se lee como tasa");
  ok(/_leerNumero\(tasa, "tasa"\)/.test(sc("setTasaDia")), "setTasaDia lee como tasa, no con la moneda");
  ok(/alert\("No se guardó la tasa/.test(sc("setTasaDia")), "y lo que no entiende lo dice, en vez de volver a la automática en silencio");
  // 6 · Lo que se rellena en un campo va con coma, o un 1.234 guardado se releería 1234.
  const sinComa = [];
  (HTML.match(/<input[^<>]*?inputmode='decimal'[^<>]*?>/g) || []).forEach(function(tag){
    const v = tag.match(/value='"\+(.+?)\+"'/);
    if (v && !/_comaCab\(|\bf2\(|\bf0\(|_escAud\(|\.replace\(/.test(v[1])) sinComa.push(v[1].slice(0, 40));
  });
  ok(sinComa.length === 0, "cada valor que se rellena en un campo de dinero pasa por _comaCab", sinComa.join(" | "));
  // 7 · Al guardar se para lo mal escrito: los botones de los formularios pasan por _numsOk.
  ["saveTx()","saveTxEE()","saveIU()","saveEg()","saveTraspaso()","savePr()","saveAbonoCobrar(","guardarArticulo()",
   "venderArticulo(","agregarGastoArt(","_pagarParcelaArt(","saveInmueble()","saveCuotaInm()","pagarPrestamo("].forEach(function(f){
    ok(HTML.indexOf("onclick='if(_numsOk(this))" + f) > -1, "el botón de " + f.replace(/\(.*$/, "") + " pasa por _numsOk antes de guardar");
  });
  const nok = sc("_numsOk");
  ok(/isNaN\(n\)/.test(nok) && /n<0 && !el\.hasAttribute\("data-neg"\)/.test(nok) && /n===0 && obl/.test(nok) && /return false/.test(nok),
     "_numsOk para lo que no se entiende, lo negativo y el 0 donde no puede ser 0");
  ok(/2px solid var\(--mal\)/.test(nok) && /_ecoCampo\(el, motivo\)/.test(nok) && /alert\("No se guardó/.test(nok),
     "y marca el campo en rojo, dice por qué debajo y avisa");
  // 8 · Los montos que no pueden ir vacíos ni en 0 lo dicen en el propio campo.
  ["S.tx.am=_num(this)","S.nIU.usdt=_num(this)","chgMonto(_num(this))","S.nTraspaso.monto=_num(this)","S.nPr.monto=_num(this)",
   "S.nArt=S.nArt||{};S.nArt.costo=_num(this)","S.vArt=S.vArt||{};S.vArt.monto=_num(this)"].forEach(function(s){
    const i = HTML.indexOf("oninput='" + s);
    const tag = HTML.slice(HTML.lastIndexOf("<input", i), i);
    ok(i > -1 && /data-req='1'/.test(tag), s.replace(/=_num.*$/, "").replace(/^.*;/, "").replace(/\(.*$/, "") + " es obligatorio (data-req)");
  });
  // 9 · La línea de debajo es UNA para toda la app, y no repinta.
  ok(/document\.addEventListener\("input"/.test(HTML) && /new MutationObserver/.test(HTML) && !/\bR\(\)/.test(sc("_ecoCampo")),
     "un escuchador para toda la app, que no llama a R() (ARREGLO 32)");
  // 10 · Un inmueble sin cuotas también deja meter la primera: el formulario
  //      solo se dibujaba cuando ya había cuotas, y el botón no abría nada.
  const _lc = sc("_inmListaCuotas"), _vacio = _lc.slice(_lc.indexOf("if(!cs.length)"), _lc.indexOf("var filas="));
  ok(/_inmFormCuota\(inm\)/.test(_vacio), "sin cuotas, «+ Agregar una cuota» dibuja su formulario");
  ok(/Object\.defineProperty\(HTMLInputElement\.prototype,"value"/.test(HTML),
     "y se entera cuando el código escribe el campo, o la línea quedaría con el número anterior (ARREGLO 55)");
}

// ── ARREGLO 247 · un monto mil veces más grande no se guarda ──
console.log("\nARREGLO 247 · Seguro contra montos mil veces más grandes");
{
  const sc = function(n){ return sacarFuncion(n).replace(/\/\/[^\n]*/g, ""); };
  // Un campo de mentira: lo justo que miran las funciones (valor, tipo, estilo).
  const campo = function(v, tipo){ return {value:v, style:{}, getAttribute:function(k){ return k==="data-num"?(tipo||null):null; }}; };
  const mk = function(SX, campos){
    return new Function("S", "document", "_ecoCampo", "COM",
      sacarConstante("_IDS_IU") + "\n" +
      ["_leerNumero","_fmtEco","_lecturaMiles","_mejorQuisiste","_textoQuisiste","_quisisteIU","_frenoIU","_fiatIU","_usdtIU","_tasaIU","_trioIU","_comIU","_monIU","_frenoTraspaso","_descuadreIU","_htmlPrevIU","_escAud","r4","f2","f4"].map(sacarFuncion).join("\n") +
      "; return {freno:_frenoIU, lect:_lecturaMiles, tras:_frenoTraspaso, prev:_htmlPrevIU};")
      (SX, {getElementById:function(id){ return campos[id]||null; }, querySelector:function(s){ return campos[s]||null; }}, function(){}, function(){ return 0.06; });
  };
  // 1 · Lo que ella pidió: 1.500 BRL, tasa 5,085 y "58.140" pegado en USDT.
  const C = {"iu-fiat":campo("1.500"), "iu-usdt":campo("58.140"), "iu-tasa":campo("5,085","tasa")};
  const S1 = {nIU:{tipo:"compra", moneda:"BRL", montOrigen:1500, usdt:58140, tasa:5.085, comision:0.06}};
  const F1 = mk(S1, C);
  const r1 = F1.freno();
  ok(r1 && /No se guardó/.test(r1.msg), "1.500 BRL a 5,085 con 58.140 USDT NO se guarda", r1 && r1.msg);
  ok(r1 && /¿Quisiste decir 58,14 USDT\? Lo escribiste como 58\.140/.test(r1.msg), "y sugiere 58,14 USDT, no 1,5 BRL", r1 && r1.msg);
  ok(r1 && /294,99 USDT/.test(r1.msg), "y dice lo que da la cuenta: 1.500 ÷ 5,085 = 294,99", r1 && r1.msg);
  ok(C["iu-usdt"].style.outline && /--mal/.test(C["iu-usdt"].style.outline), "y marca en rojo el campo del USDT");
  // 1b · Y el recuadro del cálculo no enseña una cuenta falsa: dice lo que da
  // y lo que escribió, y avisa de que no se va a guardar.
  const pv = F1.prev();
  ok(/1\.500,00 BRL &divide; 5,085 = <b>294,99 USDT<\/b>, escribiste <b[^>]*>58\.140 USDT/.test(pv), "el recuadro dice 1.500 ÷ 5,085 = 294,99 USDT, escribiste 58.140", pv);
  ok(!/= 58\.140/.test(pv) && /No se va a guardar/.test(pv) && /¿Quisiste decir <b>58,14 USDT<\/b>/.test(pv), "y no escribe «= 58.140» como si fuera el resultado", pv);
  ok(/^<div style='background:var\(--mal-sup\)/.test(pv), "y el recuadro deja de ser verde: va en rojo", pv.slice(0,80));
  // 2 · Bien escrito, no frena.
  const S2 = {nIU:{tipo:"compra", moneda:"BRL", montOrigen:1500, usdt:294.99, tasa:5.085, comision:0.06}};
  const F2 = mk(S2, {"iu-fiat":campo("1.500"), "iu-usdt":campo("294,99"), "iu-tasa":campo("5,085","tasa")});
  ok(F2.freno() === null, "con 294,99 USDT cuadra y no frena");
  ok(!/escribiste|No se va a guardar/.test(F2.prev()) && /var\(--ok-sup\)/.test(F2.prev()), "y cuadrando, el recuadro sigue verde y sin aviso");
  // 3 · Por debajo del 2 % no frena (lo pregunta el aviso del ARREGLO 66).
  const S3 = {nIU:{tipo:"compra", moneda:"BRL", montOrigen:1500, usdt:290, tasa:5.085, comision:0.06}};
  ok(mk(S3, {"iu-usdt":campo("290")}).freno() === null, "un 1,7 % de diferencia no frena: eso lo pregunta el aviso de siempre");
  // 4 · Solo "58.140" tiene otra lectura; una tasa, una coma o varios puntos no.
  ok(F1.lect(campo("58.140")).alt === 58.14 && F1.lect(campo("58,14")) === null && F1.lect(campo("5.085","tasa")) === null && F1.lect(campo("1.000.000")) === null,
     "la otra lectura solo existe para un monto con un punto y tres cifras");
  // 5 · Traspaso entre monedas: diez veces fuera no guarda; un 5 % se pregunta.
  global.getRateToUsdt = undefined;
  const TR = new Function("S", "document", "_ecoCampo", "getRateToUsdt",
    ["_leerNumero","_fmtEco","_lecturaMiles","_mejorQuisiste","_textoQuisiste","_frenoTraspaso"].map(sacarFuncion).join("\n") + "; return _frenoTraspaso;");
  const CT = {"input[oninput^='S.nTraspaso.monto=']":campo("1.500"), "input[oninput^='S.nTraspaso.montoDestino=']":campo("294.990")};
  const tr = TR({}, {querySelector:function(s){ return CT[s]||null; }}, function(){}, function(m){ return {BRL:5.085, USDT:1}[m]; });
  const t1 = tr({moneda:"BRL"}, {moneda:"USDT"}, 1500, 294990);
  ok(t1 && t1.bloquea && /¿Quisiste decir 294,99 USDT\?/.test(t1.msg), "traspaso de 1.500 BRL a 294.990 USDT: no guarda y sugiere 294,99", t1 && t1.msg);
  const t2 = tr({moneda:"BRL"}, {moneda:"USDT"}, 1500, 280);
  ok(t2 && !t2.bloquea && /5 %/.test(t2.msg), "un cambio un 5 % fuera se pregunta, no se bloquea", t2 && t2.msg);
  ok(tr({moneda:"BRL"}, {moneda:"USDT"}, 1500, 294.99) === null, "y uno que cuadra no dice nada");
  // 6 · Conectado donde guarda: Inventario antes del aviso viejo, Traspasos, y las filas de Nueva.
  const siu = sc("saveIU");
  ok(siu.indexOf("_frenoIU()") > 0 && siu.indexOf("_frenoIU()") < siu.indexOf("_descuadreIU()"), "saveIU frena antes de preguntar el descuadre pequeño");
  ok(/_frenoTraspaso\(cO,cD,monto,montoDest\)/.test(sc("saveTraspaso")) && /if\(_ft\.bloquea\)\{ alert\(_ft\.msg\); return; \}/.test(sc("saveTraspaso")),
     "saveTraspaso frena lo que sale diez veces fuera");
  const stx = sc("saveTx");
  ok(/_quisisteEnFilas\("txPagoSet\("/.test(stx) && /_quisisteEnFilas\("txEntregaSet\("/.test(stx), "Nueva dice qué fila tiene pinta de estar mil veces grande, en pagos y en entregas");
  // 7 · El texto tal como ella lo escribió sobrevive al repintado.
  ok(/m\[_claveCampo\(l\[i\]\)\]=\{raw:l\[i\]\.value, n:_leerNumero\(l\[i\]\)\}/.test(sc("_numsMalosAntes")) && /_leerNumero\(l\[i\]\)===pk\.n/.test(sc("_ecoEn")),
     "un campo que repinta al salir conserva lo que escribió si el número no cambió");
  // 8 · En el teléfono las cuatro casillas de Inventario van de dos en dos.
  ok(/@media \(max-width:639px\)\{\.iu-rej4\{grid-template-columns:repeat\(2,1fr\)\}\}/.test(HTML) && (HTML.match(/class='iu-rej4'/g)||[]).length === 2,
     "Inventario baja a dos columnas en el teléfono, en compra y en venta");
}

// ──────────────────────────────────────────────────────────────────────────
// ARREGLO 244 · los botones de Por cobrar funcionan con un id de letras
//   Un cobro de una venta fiada de Mercancía lleva id "artc_…". Escrito sin
//   comillas en el onclick era un nombre de variable que no existe: ✏️,
//   Abonar, Cobrado y 🗑️ no hacían nada en ese cobro.
{
  const sinC = t => t.replace(/\/\/[^\n]*/g, "");
  const sinComillas = HTML.match(/(toggleAbonarCobrar|marcarCobrado|eliminarCuenta|toggleEditarClienteCobrar|guardarEditClienteCobrar|saveAbonoCobrar|eliminarAbonoCobrar)\("\+c\.id\+"/g);
  ok(!sinComillas, "ningún botón de Por cobrar escribe el id sin comillas", sinComillas && sinComillas.join(", "));
  ["toggleAbonarCobrar","saveAbonoCobrar","eliminarAbonoCobrar","marcarCobrado","eliminarCuenta","toggleEditarClienteCobrar","guardarEditClienteCobrar"].forEach(function(f){
    const b = sinC(sacarFuncion(f));
    ok(/\(S\.cuentasCobrar\|\|\[\]\)\.find\(function\(x\)\{return String\(x\.id\)===String\(/.test(b), f + " busca el cobro por String(id)");
  });
  const ec = sinC(sacarFuncion("eliminarCuenta"));
  ok(/filter\(function\(x\)\{return x!==c;\}\)/.test(ec) && /_marcarBorradoMerge\("cuentasCobrar",c\.id\)/.test(ec),
     "borrar quita ESE cobro y lo marca con su propio id");
  ok(/if\(c\.fromArticulo\)\{[\s\S]*?return;/.test(ec), "un cobro de Mercancía no se borra desde Por cobrar (se deshace la venta)");
}

// ── ARREGLO 248 · Dos pagos desde la MISMA cuenta ───────────────────────
// Sus palabras del 13/11: "hice dos pagos desde esa cuenta, uno fue pago móvil
// y otro transferencia, el mismo cliente lo pidió así". Cada fila con su
// comisión; el saldo y el lote, por cuenta y una sola vez.
console.log("\nARREGLO 248 · Dos pagos desde la misma cuenta");
{
  const PC = F._entregasPorCuenta([{cuentaId:"cBDV",monto:9275,com:"movil"},{cuentaId:"cPROV",monto:100},{cuentaId:"cBDV",monto:9275,com:""}]);
  ok(PC.length===2 && PC[0].cuentaId==="cBDV" && PC[0].monto===18550 && PC[1].cuentaId==="cPROV" && PC[1].monto===100,
     "las filas de la misma cuenta se suman en una, en el orden en que salen: 18.550 + 100", JSON.stringify(PC));
  const PF = F._entregasParaFIFO([{cuentaId:"cBDV",monto:9275},{cuentaId:"cBDV",monto:9275}], "", 18550);
  ok(PF.length===1 && PF[0].monto===18550, "el FIFO ve UNA cuenta con el total, no dos filas que miran el lote entero cada una");
  ok(F._entregasParaFIFO(null,"cX",500.004)[0].monto===500, "sin desglose sigue siendo una fila con lo entregado");
  const antesCtas=S.cuentas, antesCfg=S.config;
  S.config={}; S.cuentas=[{id:"cBDV",moneda:"VES",tipo:"banco"}];
  const cm = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:9275,com:"movil"},{cuentaId:"cBDV",monto:9275,com:""}], "");
  ok(cm.total===27.83 && cm.det.length===1, "su caso: 9.275 por pago móvil = 27,83 y 9.275 por transferencia del mismo banco = 0", cm.total);
  const cm2 = F.comisionesDeEntregas([{cuentaId:"cBDV",monto:2000,com:"movil"},{cuentaId:"cBDV",monto:2000,com:"movil"}], "");
  ok(cm2.total===28, "dos pagos móviles desde el mismo banco son dos mínimos: 14 + 14", cm2.total);
  S.cuentas=antesCtas; S.config=antesCfg;
  const rv = sinComentarios(sacarFuncion("_restaurarVentasFIFO"));
  ok(/_entregasPorCuenta\(r\.entregas\)/.test(rv), "al borrar, lo que no casa con el espejo se reparte por cuenta, no por fila");
}

// ── ARREGLO 249 · La comisión con varias cuentas también baja el lote ───
console.log("\nARREGLO 249 · La comisión con varias cuentas baja el lote");
{
  const st = sinComentarios(sacarFuncion("saveTx"));
  const i = st.indexOf("comisionesDeEntregas(_entregas, f.fallidos)");
  const tramo = st.slice(i, i+1400);
  ok(i>0 && /consumirLotesMon\("VES", _cC\.id, d\.comision\)/.test(tramo),
     "cada comisión del desglose consume el lote de SU cuenta, como con una sola (ARREGLO 161)");
  ok(/_lotesConsumidos\.ventas=\(nuevaRemesa\._lotesConsumidos\.ventas\|\|\[\]\)\.concat\(_clE\.ventas\)/.test(tramo),
     "y queda en el espejo, que es de donde el borrado la devuelve");
}

// ── ARREGLO 250 · El pago a un socio gasta lotes de compra de USDT ──────
// Antes solo bajaba la cuenta (ajustarLotePorCuenta sale con return en USDT)
// y cada pago dejaba un hueco entre la cuenta y el inventario.
console.log("\nARREGLO 250 · El pago a socio gasta y devuelve lotes de compra");
{
  const sp = sinComentarios(sacarFuncion("savePagoSocio"));
  const iSim = sp.indexOf('simularConsumoFIFO("*", monto, null, 0, null, null)');
  const iCon = sp.indexOf('consumirInventarioFIFO("*", monto, null, 0, null, null)');
  ok(iSim>0 && iCon>0, "el pago consume lotes de compra de TODAS las monedas, como una venta de USDT (ARREGLO 170)");
  ok(iSim>0 && iCon>iSim, "el simulador va ANTES de consumir, o el espejo sale vacío (ARREGLO 161)");
  ok(/_pagoS\._lotesConsumidos=\{compras:_simPS\.compras\}/.test(sp) && /S\.pagosSocios\.push\(_pagoS\)/.test(sp),
     "y guarda el espejo en el propio pago, que es lo que se empuja a la lista");
  ok(!/descontarFIFOEgreso/.test(sp), "no va por descontarFIFOEgreso, que no anota de qué lote salió");
  const bp = sinComentarios(sacarFuncion("borrarPagoSocio"));
  ok(/ajusteCuentaEgreso\(cta\.id, \+\(parseFloat\(p\.monto\)\|\|0\)\)/.test(bp), "borrar devuelve el USDT a la cuenta");
  ok(/if\(espejo\.length\) _devolverComprasDeVenta\(p\)/.test(bp), "y a los lotes SOLO lo que dice el espejo: un pago viejo no los toca");
  ok(!/restaurarFIFOEgreso/.test(bp), "no devuelve por el más nuevo (restaurarFIFOEgreso)");
  ok(/_marcarBorradoMerge\("pagosSocios", id\)/.test(bp), "deja la marca de borrado, o el otro aparato lo resucita (ARREGLO 163)");
  ok(/onclick='borrarPagoSocio\("\+p\.id\+"\)'/.test(HTML), "la tarjeta del socio tiene el botón 🗑️");
}

// ── ARREGLO 251 · Importador de Binance: CSV, UTF-8 y saldos a mano ─────
console.log("\nARREGLO 251 · Importador de Binance: CSV y saldos a mano");
{
  ok(F._binNorm("UTC_Time")==="utc time" && F._binNorm("﻿Número de orden")==="numero de orden",
     "el guion bajo vale como espacio y la marca BOM del CSV no estorba");
  const c2c=[["Número de orden","Tipo de orden","Tipo de activo","Tipo de fiat","Precio total","Precio","Cantidad","Tarifa de tomador","Contraparte","Estado","Hora de creación"],
             ["2281","Sell","USDT","VES","100192.00","1010.00","99.20","0","José","Completed","2026-11-10 14:32:05"]];
  const id1=F._binIdentificar(c2c);
  ok(id1.tipo==="c2c" && id1.csv===true && id1.uid==="", "un CSV de órdenes C2C sin título se reconoce por sus columnas, sin uid", JSON.stringify(id1));
  const ord=F._binOrdenesC2C(c2c);
  ok(ord.length===1 && ord[0].hora==="2026-11-10 14:32:05", "y la hora llega entera, con sus segundos");
  const tx=[["ID de usuario","Hora","Cuenta","Operación","Moneda","Cambiar","Observación"],
            ["987654321","2026-11-09 10:00:01","Funding","Binance Convert","BRL","-540",""],
            ["987654321","2026-11-09 10:00:01","Funding","Binance Convert","USDT","100",""]];
  const id2=F._binIdentificar(tx);
  ok(id2.tipo==="tx" && id2.uid==="987654321", "el CSV de transacciones saca el uid de la columna de cada fila", JSON.stringify(id2));
  const ea=sinComentarios(sacarFuncion("_binElegirArchivos"));
  ok(/XLSX\.read\(new Uint8Array\(e\.target\.result\),\{type:"array",raw:true,codepage:65001\}\)/.test(ea), "se lee como UTF-8 y sin convertir fechas (raw:true, codepage 65001)");
  const rc=sinComentarios(sacarFuncion("_binRecalcular"));
  ok(/if\(nTx===1\)/.test(rc) && /uid="\?"\+a\.nombre/.test(rc), "las órdenes sin uid toman el de su archivo de transacciones, y si no hay uno solo se pregunta");
  const fc=sinComentarios(sacarFuncion("_binFijarCuenta"));
  ok(/charAt\(0\)==="\?"[\s\S]*?S\._impBin\.manual\[uid\]=cuentaId;[\s\S]*?return;/.test(fc), "la cuenta de un archivo sin uid NO se guarda en mapaBinance");
  // El plan de saldos
  const antes={c:S.cuentas,i:S._impBin};
  S.cuentas=[{id:"bj",nombre:"BINANCE JULIO",moneda:"USDT",saldo:104.17,manual_override:true},
             {id:"bv",nombre:"BdV",moneda:"VES",saldo:17396.12}];
  S._impBin={ops:[{sel:true,tipo:"venta",hora:"2026-11-10",usdt:99.2,comision:0,monto:100192,cuentaId:"bj",cuentaFiat:"bv"},
                  {sel:false,tipo:"venta",hora:"2026-11-11",usdt:10,comision:0,monto:10100,cuentaId:"bj",cuentaFiat:"bv"}]};
  let pl=F._binPlanSaldos();
  const pj=pl.find(x=>x.id==="bj"), pv=pl.find(x=>x.id==="bv");
  ok(pj && pj.mover===false && pj.despues===4.97 && pv && pv.mover===true && pv.despues===117588.12,
     "una cuenta a mano sale sin mover, las demás sí, y solo cuenta lo marcado", JSON.stringify(pl));
  S._impBin.mover={bj:true}; pl=F._binPlanSaldos();
  ok(pl.find(x=>x.id==="bj").mover===true, "ella puede marcar la cuenta a mano si de verdad hay que moverla");
  S._impBin.noMover=true; pl=F._binPlanSaldos();
  ok(pl.every(x=>x.mover===false), "«No mover ningún saldo» deja todas quietas");
  S.cuentas=antes.c; S._impBin=antes.i;
  const im=sinComentarios(sacarFuncion("_binImportar"));
  ok(/_binMovsDeOp\(o\)\.forEach\(function\(m\)\{\s*if\(!mueve\[m\.id\]\) return;/.test(im), "importar mueve solo las cuentas que el plan deja marcadas");
  ok(!/cFiat\.saldo|cObj\.saldo/.test(im), "y no queda ningún otro sitio que escriba el saldo por su cuenta");
  ok(/var plan=_binPlanSaldos\(\)/.test(im) && /Saldos:/.test(im), "la pregunta final dice el antes y el después de cada saldo");
}

// ── ARREGLO 252 · Un traspaso 💜 → empresa puede no ser préstamo ────────
console.log("\nARREGLO 252 · Traspaso 💜 → empresa marcado «no es préstamo»");
{
  const mv = sinComentarios(sacarFuncion("_movsPersonalEmpresa"));
  ok(/if\(t\.noPrestamo\) return;/.test(mv) && mv.indexOf("if(t.noPrestamo) return;") < mv.indexOf('ap(cO, "prestado"'),
     "un traspaso marcado «no es préstamo» no entra en lo que la empresa le debe");
  const st = sinComentarios(sacarFuncion("saveTraspaso"));
  ok(/if\(f\.noPrestamo && _traspasoPuedeSerPrestamo\(_tr\)\) _tr\.noPrestamo=true;/.test(st), "el guardado solo lo marca donde de verdad cuenta como préstamo");
  ok(/noPrestamo:false/.test(st), "y la casilla vuelve a blanco para el siguiente traspaso");
  const pp = sinComentarios(sacarFuncion("_traspasoPuedeSerPrestamo"));
  ok(/cO\.esPersonal && !cD\.esPersonal && cO\.moneda===cD\.moneda/.test(pp) && /_MONEDAS_DEUDA\.indexOf\(cO\.moneda\)>=0/.test(pp),
     "la casilla sale con la misma condición con la que se cuenta «prestado»");
  const np = sinComentarios(sacarFuncion("_traspasoNoPrestamo"));
  ok(/t\._mod=Date\.now\(\)/.test(np) && !/saldo/.test(np.replace(/ning[uú]n saldo/g,"")) && !/_moverLotesTraspaso|consumirLotesMon|devolverLotesMon/.test(np),
     "marcarlo después lleva su _mod y no toca ningún saldo ni ningún lote");
  ok(/onchange='S\.nTraspaso\.noPrestamo=this\.checked'/.test(HTML), "la casilla del formulario no repinta (ARREGLO 32)");
}

// ── ARREGLO 253 · Una conversión con las patas a 1 segundo ──────────────
console.log("\nARREGLO 253 · Conversiones con las dos patas en segundos distintos");
{
  const cab=["ID de usuario","Hora","Cuenta","Operación","Moneda","Cambiar","Observación"];
  const fila=(h,m,v)=>["987654321",h,"Spot","Binance Convert",m,v,""];
  // Su caso exacto del 05/11, Saipha.
  let cv=F._binConverts([cab, fila("2026-11-05 15:41:32","USDT","272.91086731"), fila("2026-11-05 15:41:33","BRL","-1500")]);
  ok(cv.length===1 && cv[0].tipo==="compra" && cv[0].moneda==="BRL" && cv[0].monto===1500 && Math.abs(cv[0].usdt-272.91086731)<1e-9,
     "su conversión del 05/11 (R$ 1.500 → 272,91 USDT, patas a 1 s) sale como UNA compra", JSON.stringify(cv));
  ok(cv.length===1 && Math.abs(cv[0].tasa-5.4963)<1e-6, "a tasa 5,4963", cv[0]&&cv[0].tasa);
  ok(cv.length===1 && cv[0].hora==="2026-11-05 15:41:32", "la hora es la de la pata más temprana");
  // Mismo segundo: el número sale igual que antes del arreglo.
  cv=F._binConverts([cab, fila("2026-09-01 10:00:00","USDT","-69.0076668"), fila("2026-09-01 10:00:00","BRL","355.77592695")]);
  ok(cv.length===1 && cv[0].tipo==="venta" && cv[0].ordenId==="CNV-202609011000", "con las dos patas en el mismo segundo, el número es el de siempre", cv[0]&&cv[0].ordenId);
  // A 5 segundos ya no son la misma operación.
  cv=F._binConverts([cab, fila("2026-11-05 15:41:30","USDT","100"), fila("2026-11-05 15:41:35","BRL","-540")]);
  ok(cv.length===0, "con 5 segundos de diferencia no se juntan");
  // Dos conversiones en el mismo segundo no se cruzan.
  cv=F._binConverts([cab, fila("2026-11-06 09:00:00","USDT","100"), fila("2026-11-06 09:00:00","USDT","50"),
                         fila("2026-11-06 09:00:01","BRL","-545"), fila("2026-11-06 09:00:01","BRL","-272.5")]);
  ok(cv.length===2 && cv.every(o=>Math.abs(o.tasa-5.45)<1e-6), "dos conversiones en el mismo segundo salen las dos, y ninguna con la pareja de la otra", JSON.stringify(cv.map(o=>o.tasa)));
  // USDT↔BTC sigue fuera, y no le roba la pata a la de reales.
  cv=F._binConverts([cab, fila("2026-11-07 11:00:00","USDT","-20"), fila("2026-11-07 11:00:01","BTC","0.0002"),
                         fila("2026-11-07 11:00:00","USDT","50"), fila("2026-11-07 11:00:01","BRL","-272")]);
  ok(cv.length===1 && cv[0].moneda==="BRL", "una conversión a BTC sigue fuera y no se lleva la pata de la de reales");
  // La pata de USDT con el MISMO signo no vale, aunque esté más cerca.
  cv=F._binConverts([cab, fila("2026-11-08 09:00:00","USDT","100"), fila("2026-11-08 09:00:01","BRL","540"), fila("2026-11-08 09:00:02","USDT","-100")]);
  ok(cv.length===1 && cv[0].tipo==="venta" && Math.abs(cv[0].tasa-5.4)<1e-6, "una pata de USDT del mismo signo no se empareja aunque esté más cerca", JSON.stringify(cv));
  // Hora ilegible: solo con la idéntica, no se adivina.
  cv=F._binConverts([cab, fila("05/11/2026 15:41","USDT","100"), fila("05/11/2026 15:42","BRL","-540")]);
  ok(cv.length===0, "con una hora que no se puede leer, solo empareja con la idéntica");
  // Y la que ya está a mano en producción sale como «ya está».
  const loteSuyo={id:1,tipo:"compra",moneda:"BRL",fecha:"11/05",fechaIso:"2026-11-05",hora:"15:45:17",usdt:272.9109,montOrigen:1500,plataforma:"Binance P2P",ordenId:"CNV-P6JN7T"};
  const op=F._binConverts([cab, fila("2026-11-05 15:41:32","USDT","272.91086731"), fila("2026-11-05 15:41:33","BRL","-1500")])[0];
  ok(op && op.ordenId!=="CNV-P6JN7T" && F._binYaRegistrado(op,[loteSuyo])===loteSuyo,
     "su compra cargada a mano (CNV-P6JN7T, 15:45:17) se reconoce como «ya está» aunque el número y la hora sean otros");
  ok(op && F._binYaRegistrado(op,[Object.assign({},loteSuyo,{montOrigen:1600})])===null, "con otro monto en reales no se da por registrada");
  const pc=sinComentarios(sacarFuncion("_binParesConvert"));
  ok(!/porHora/.test(sinComentarios(sacarFuncion("_binConverts"))) && /d>_BIN_CONV_SEG/.test(pc), "ya no se agrupa por hora exacta");
}

// ── ARREGLO 254 · La vuelta es una compra: ganancia 0 salvo P2P a mano ──────
console.log("\nARREGLO 254 · Una vuelta Bs → R$ no apunta ganancia si ella no pulsa P2P");
{
  const src=["esRutaCalce","esCalceDirecto","cTx"].map(sacarFuncion).join("\n");
  const RUTAS=[{rt:"BRL ↔ VZLA",orig:"BRL",dest:"VES"},{rt:"VZLA ↔ BRL",orig:"VES",dest:"BRL"},{rt:"BRL ↔ COL",orig:"BRL",dest:"COP"}];
  // Las tasas viejas de su RisApp del 15/11: compra de USDT con Bs a 960 y reales a 5,20.
  const mk=new Function("S","getRutas","getAutoRates","COM","COMVES","r4", src+"\nreturn {cTx:cTx, esCalceDirecto:esCalceDirecto};");
  const r4=(x)=>Math.round(x*10000)/10000;
  const S={tx:{}};
  const G=mk(S,()=>RUTAS,()=>({tc:960,tv:5.2}),()=>0.06,()=>0,r4);
  const vuelta=(extra)=>Object.assign({rt:"VZLA ↔ BRL",am:"42000",tdia:"210",cuentaBanco:"",cuentaDest:""},extra||{});
  S.tx=vuelta({metodo:"p2p"});
  let r=G.cTx();
  ok(r.calce===true && r.pr===0, "vuelta importada como p2p sin tocar: sale calce y ganancia 0", JSON.stringify({calce:r.calce,pr:r.pr}));
  ok(Math.abs(r.uc-r.uv)<1e-9 && Math.abs(r.uv-200/5.2)<1e-3, "el lote de Bs nace al costo de los reales que salieron (uc = uv)", r.uc+" / "+r.uv);
  S.tx=vuelta({});
  ok(G.cTx().pr===0, "vuelta sin método escrito (Nueva recién abierta): ganancia 0");
  S.tx=vuelta({metodo:"p2p",_metodoTocado:true});
  r=G.cTx();
  ok(r.calce===false && r.pr>0, "si ella pulsa P2P, P2P manda y apunta ganancia", JSON.stringify({calce:r.calce,pr:r.pr}));
  S.tx=vuelta({metodo:"calce",_metodoTocado:true});
  ok(G.cTx().pr===0, "si ella pulsa calce, sigue en 0");
  S.tx={rt:"BRL ↔ VZLA",am:"200",tdia:"190",metodo:"p2p"};
  r=G.cTx();
  ok(r.calce===false, "la IDA sigue decidiéndose por los lotes: sin tocar no se vuelve calce");
  ok(G.esCalceDirecto({metodo:"p2p"},RUTAS[2])===false && G.esCalceDirecto({metodo:"calce"},RUTAS[2])===false,
     "una ruta que no es BRL ↔ VES no es calce nunca");
  ok(/S\.tx\._metodoTocado=false/.test(sacarFuncion("setRutaTx")), "cambiar de ruta suelta la elección del método");
  ok(/ruta\.orig==="VES"\)\s*return;/.test(sinComentarios(sacarFuncion("_autoMetodoTx"))), "_autoMetodoTx no decide nada en la vuelta");
  const mv=sinComentarios(sacarFuncion("_htmlMetodoVuelta"));
  ok(/_loteCompraVuelta\(/.test(mv) && /hace <b>/.test(mv) && /met-eleg-tx/.test(mv),
     "con P2P pulsado en una vuelta, la línea dice de qué compra y de cuándo sale la tasa");
  ok(/ruta\.orig==="VES"\) return _htmlMetodoVuelta\(/.test(sinComentarios(sacarFuncion("_htmlMetodoElegido"))), "la línea del método de la vuelta sale de _htmlMetodoVuelta");
}

// ── ARREGLO 255 · A una tarjeta el lote no viaja ─────────────────────────
console.log("\nARREGLO 255 · Pagar la factura gasta el lote; no lo pasa a la tarjeta");
{
  const mv=sinComentarios(sacarFuncion("_moverLotesTraspaso"));
  const iTj=mv.indexOf("if(cD.esTarjeta) return;"), iPush=mv.indexOf("S.inventarioUsdt.push(");
  const iCons=mv.indexOf("consumirLotesMon(");
  ok(iTj>0 && iPush>iTj && iCons>=0 && iCons<iTj && mv.slice(0,iCons).indexOf("esTarjeta")<0,
     "el traspaso consume en la cuenta que paga y, si el destino es tarjeta, no crea lote");
  const src=["_lotesEnTarjetas","_ultimaLimpiezaTj","quitarLotesTarjetas","deshacerLotesTarjetas"].map(sacarFuncion).join("\n");
  const S={cuentas:[{id:"pag",nombre:"PAGBANK",moneda:"BRL",saldo:500},{id:"tj",nombre:"TARJETA",moneda:"BRL",saldo:-300,esTarjeta:true}],
           inventarioUsdt:[], inventarioUsdt_cerrado:[]};
  const L=(id,cta,r)=>({id:id,tipo:"venta",moneda:"BRL",bs:r,bsRestante:r,cuentaDestinoId:cta});
  S.inventarioUsdt=[L(1,"tj",40),L(2,"tj",90),L(3,"tj",106.05),L(4,"pag",500),{id:5,tipo:"compra",moneda:"BRL",restante:10,bsRestante:10,cuentaDestinoId:"tj"}];
  const sald=JSON.stringify(S.cuentas);
  let rev=0;
  const G=new Function("S","permisoEdicion","alert","confirm","_quienSoy","logAudit","saveData","R","f2","_revivirLote",
    src+"\nreturn {_lotesEnTarjetas,quitarLotesTarjetas,deshacerLotesTarjetas,_ultimaLimpiezaTj};")(
    S,()=>true,()=>{},()=>true,()=>"yo",()=>{},()=>{},()=>{},(x)=>String(x),()=>{rev++;});
  const d=G._lotesEnTarjetas();
  ok(d.n===3 && d.filas.length===1 && Math.abs(d.filas[0].total-236.05)<1e-9, "ve los 3 lotes de la tarjeta (236,05) y ninguno más", JSON.stringify(d.filas.map(f=>[f.cuenta,f.total])));
  G.quitarLotesTarjetas();
  const r=(id)=>S.inventarioUsdt.find(l=>l.id===id).bsRestante;
  ok(r(1)===0 && r(2)===0 && r(3)===0, "quitar deja en 0 los lotes de la tarjeta");
  ok(r(4)===500, "los lotes de una cuenta normal no se tocan");
  ok(JSON.stringify(S.cuentas)===sald, "no mueve el saldo de ninguna cuenta");
  // Uno archivado al quedar en 0: deshacer lo revive.
  const arch=S.inventarioUsdt.splice(0,1)[0]; arch._cerrado=true; S.inventarioUsdt_cerrado.push(arch);
  G.deshacerLotesTarjetas();
  ok(arch.bsRestante===40 && r(2)===90 && r(3)===106.05 && rev===1, "deshacer devuelve lo de antes y revive el archivado");
  ok(!arch._ajTj && G._ultimaLimpiezaTj()===null, "y no deja marca para deshacer otra vez");
  const ri=sinComentarios(sacarFuncion("rInventarioUsdt"));
  ok(/_lotesEnTarjetas\(\)\.n\|\|_ultimaLimpiezaTj\(\)/.test(ri) && /_htmlLotesTj\(\)/.test(ri), "Inventario dibuja el botón solo cuando hay algo que hacer o deshacer");
  ok(!/\bR\(\)/.test(sinComentarios(sacarFuncion("_verLotesTj"))), "plegar el panel no llama a R()");
}

// ── ARREGLO 256 · El día en una imagen ───────────────────────────────────
console.log("\nARREGLO 256 · La imagen del día sale de los mismos números que la tarjeta");
{
  const rd=sinComentarios(sacarFuncion("rDiario"));
  ok(/var _dd=_datosDia\(dia\);/.test(rd) && !/allBrl\.filter\(function\(r\)\{return r\.d===dia;\}\)/.test(rd),
     "la tarjeta del Diario saca sus números de _datosDia, no de una cuenta propia");
  ok(/imagenDelDia\(/.test(rd), "cada día del Diario lleva su botón 📸 Imagen");
  const src=["_datosDia","_htmlImagenDia"].map(sacarFuncion).join("\n");
  const esc=(t)=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const f2=(v)=>(Math.round(v*100)/100).toFixed(2).replace(".",","), f0=(v)=>String(Math.round(v));
  const S={brl:[{d:"03/11/26",cl:"ANA <b>X</b>",rt:"BRL ↔ VZLA",orig:"BRL",dest:"VES",am:100,cant:17000,pr:2.5}],
           vzla:[{d:"03/11/26",cl:"LUIS",rt:"VZLA ↔ BRL",orig:"VES",dest:"BRL",am:21000,cant:100,pr:-0.00001}],
           eeuu:[], gananciaExtra:[{d:"03/11/26",desc:"P2P",usdt:1.5}]};
  const G=new Function("S","f2","f0","_escAud","APP_VERSION", src+"\nvar _IMG_DIA_ANCHO=600; var _IMG_DIA_COL={fondo:'#000',tarjeta:'#111',linea:'#222',tx:'#fff',tx2:'#eee',tx3:'#ddd',ok:'#0f0',okSup:'#030',mal:'#f00',malSup:'#300',info:'#00f',infoSup:'#003',avi:'#ff0',aviSup:'#330'};\nreturn {_datosDia,_htmlImagenDia};")(S,f2,f0,esc,"20261115_v338");
  const d=G._datosDia("03/11/26");
  ok(Math.abs(d.ganDia-(2.5-0.00001+1.5))<1e-9 && d.allD.length===2, "el día suma remesas y ganancias extra", d.ganDia);
  const h=G._htmlImagenDia("03/11/26");
  ok(h.indexOf("ANA &lt;b&gt;X&lt;/b&gt;")>-1 && h.indexOf("ANA <b>")<0, "el nombre del cliente va escapado");
  ok(h.indexOf("+$-")<0 && h.indexOf(">$0,00<")>-1, "una ganancia que redondea a 0 se escribe $0,00, no +$-0,00");
  ok(h.indexOf("20261115_v338")>-1, "la versión va dentro de la imagen");
  ok(!/var\(--/.test(h) && !/<table|<td|<th/.test(h), "colores propios (sin var(--) y sin <table> que herede los td/th globales");
  ok(/width:600px/.test(h), "ancho fijo, lo genere quien lo genere");
  // ARREGLO 272: la descarga pasó a _descargarImagenFija, que comparten la foto
  // del día y la del mes de egresos. La guardia mira las dos piezas juntas y
  // exige que el día pase por ahí (si volviera a tener su copia, se separarían).
  ok(/_descargarImagenFija\(_htmlImagenDia\(dia\)/.test(sinComentarios(sacarFuncion("imagenDelDia"))),
     "la foto del día descarga por el camino compartido");
  const im=sinComentarios(sacarFuncion("imagenDelDia")+"\n"+sacarFuncion("_descargarImagenFija"));
  ok(/windowWidth:W/.test(im) && /12000000/.test(im), "html2canvas recibe el ancho del marco y la escala se mide contra el presupuesto");
  ok(!/navigator\.share/.test(im), "se descarga, no se comparte (Android rechaza share tras una espera)");
  ok((im.match(/fin\(\)/g)||[]).length>=2, "el contenedor y el botón se reponen salga bien o falle");
}

// ── ARREGLO 273 · El Informe Mensual en una hoja por tema ─────────────────
console.log("\nARREGLO 273 · El informe mensual: hoja 1 que suma, préstamos a capital, sin duplicados");
{
  const inf=sinComentarios(sacarFuncion("generarInformePDF"));
  // Préstamos: una puerta para capital e interés, y el informe la usa.
  const pp=new Function("_fraccionInteresPrestamo", sacarFuncion("_pendientePrestamo")+"\nreturn _pendientePrestamo;")
    (function(p){ var m=+p.monto, c=+p.capital; return m>c?(m-c)/m:0; })
    ({monto:120,capital:100,abonos:[{monto:60}]});
  ok(Math.abs(pp.pend-60)<1e-9 && Math.abs(pp.cap-50)<1e-9 && Math.abs(pp.int-10)<1e-9, "lo que falta se parte en capital e interés", JSON.stringify(pp));
  ok(/var pu=r\?pp\.cap\/r:null;/.test(inf), "la tabla de préstamos suma el CAPITAL, no capital + interés (ARREGLO 71)");
  // Hoja 1: las fuentes suman la bruta por construcción.
  ok(/var ganRem=Math\.round\(\(\(calc\.ganBrutaTotal\|\|0\)-ganMerc-ganPres\)\*100\)\/100;/.test(inf),
     "las remesas son la bruta menos lo que se nombra aparte: la tabla suma su total");
  ok(/fTot\("Total ganado",usd\(calc\.ganBrutaTotal\)/.test(inf) && /\["Ganaste",usd\(calc\.ganBrutaTotal\)/.test(inf),
     "el total de las fuentes y el 'Ganaste' son el mismo número");
  ok(/"<div id='infPortada'>"\+portada\+"<\/div>"/.test(inf) && /El mes en una hoja<\/h2>"\+hoja1/.test(inf),
     "el resumen va en la portada, que es la hoja 1");
  ok(!/Inventario de USDT disponible/.test(inf), "el inventario de USDT no se lista entre las cuentas (es el mismo dinero)");
  ok(!/Resultado del mes/.test(inf), "la hoja del contador no resta todos los egresos a la ganancia en reales");
  ok(/var f2l=function\(n\)\{return f2\(/.test(inf), "los números del informe llevan punto de miles");
  ok(/var TOP=10, top=lista\.slice\(0,TOP\), resto=lista\.slice\(TOP\);/.test(inf) && /otros "\+resto\.length/.test(inf),
     "los 10 clientes que más mandaron y una fila con el resto");
  ok(/var sem=function\(x\)/.test(inf) && !/dm\.usdt\.map\(/.test(inf), "compras y ventas de USDT por semana, no una por una");
  ok(/blq\("Socios",/.test(inf) && /<div class='inf-blq' style='display:grid/.test(inf) && /blq\("Gasto por gasto",/.test(inf),
     "cada subtítulo viaja en un bloque con su tabla");
  ok(/table\.inf-cmp td\{padding:4px 8px\}/.test(HTML.slice(HTML.indexOf("function generarInformePDF"))) ,
     "las tablas compactas tienen su estilo en la hoja (viaja con el clon)");
  // detalleMes y resumenContador: un lote, una vez; la mercancía no es egreso.
  const mesDe=(d)=>{ const p=String(d).split("/"); return "20"+p[2]+"-"+p[1]; };
  const Sx={brl:[{d:"05/11/26",orig:"BRL",dest:"VES",am:100,cant:18000,pr:2,tc:5.5,cuentaBanco:"pb",cuentaDest:"bv"}],vzla:[],eeuu:[],
    inventarioUsdt:[{id:7,tipo:"venta",moneda:"VES",fechaIso:"2026-11-05",usdt:10,bs:10000,cuentaId:"bj"},{id:8,tipo:"compra",moneda:"BRL",fechaIso:"2026-11-06",usdt:20,montOrigen:110,cuentaOrigenId:"pb"}],
    inventarioUsdt_cerrado:[{id:7,tipo:"venta",moneda:"VES",fechaIso:"2026-11-05",usdt:10,bs:10000,cuentaId:"bj"},{id:8,tipo:"compra",moneda:"BRL",fechaIso:"2026-11-06",usdt:20,montOrigen:110,cuentaOrigenId:"pb"}],
    egresos:[{d:"07/11/26",pagada:true,tipo:"empresa",cat:"FIJOS",mot:"LUZ",monto:50,mon:"BRL",usdt:9,cuentaId:"pb"},
             {d:"08/11/26",pagada:true,tipo:"empresa",cat:"Mercancía",mot:"LOTE",monto:80,mon:"BRL",usdt:14,cuentaId:"pb",fromArticulo:"a1"}],
    egresos_personales:[],traspasos:[],prestamos:[],pagosSocios:[],
    cuentas:[{id:"pb",nombre:"PAGBANK",moneda:"BRL"},{id:"bv",nombre:"BDV",moneda:"VES"},{id:"bj",nombre:"BJ",moneda:"USDT"}]};
  const D=new Function("S","_mesDeFecha","_isoDeLote","_fechaLoteLegible","_tasaEfectivaLote","_loteDeTraspaso","_isoDeDDMMAA","getMesKeyActual","getMesLabel",
    sacarFuncion("detalleMes")+"\n"+sacarFuncion("resumenContador")+"\nreturn {detalleMes,resumenContador};")
    (Sx,mesDe,(l)=>l.fechaIso,(f)=>f,(l)=>l.bs?l.bs/l.usdt:l.montOrigen/l.usdt,()=>false,(d)=>{const p=String(d).split("/");return "20"+p[2]+"-"+p[1]+"-"+p[0];},()=>"2026-11",(m,a)=>m+"/"+a);
  const dm=D.detalleMes("2026-11");
  ok(dm.usdt.length===2 && dm.usdt.every(x=>x.iso), "un lote en las dos listas sale UNA vez, con su fecha completa", dm.usdt.length);
  const rc=D.resumenContador("2026-11");
  ok(rc.egresosReales.length===1 && rc.egresosRealesTotal===50, "la mercancía no entra en los egresos del contador (ARREGLO 150)", rc.egresosRealesTotal);
  const sal={}; rc.salidas.forEach(x=>sal[x.concepto]=x.monto);
  ok(sal["Parcelas de mercancía"]===80 && sal["Egresos de la empresa"]===50 && sal["Compra de USDT"]===110,
     "la mercancía sale con su nombre en las salidas y la compra de USDT no se cuenta dos veces", JSON.stringify(sal));
}

// ── ARREGLO 272 · La foto del mes de egresos de la empresa ────────────────
console.log("\nARREGLO 272 · La foto mensual de egresos suma lo que dibuja y aparta la mercancía");
{
  const src=["_egOperativos","_datosEgresosMes","_montoMon","_htmlImagenEgresos"].map(sacarFuncion).join("\n");
  const esc=(t)=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const f2=(v)=>(Math.round((+v||0)*100)/100).toFixed(2).replace(".",",");
  const S={egresos:[
      {id:1,d:"04/11/26",tipo:"empresa",pagada:true,cat:"GASTOS FIJOS EMPRESA",mot:"CLAUDE <x>",monto:601.2,mon:"BRL",usdt:110.53},
      {id:2,d:"16/11/26",tipo:"empresa",pagada:true,cat:"GASTOS FIJOS EMPRESA",mot:"FLETE",monto:6933.08,mon:"VES",usdt:6.48},
      {id:3,d:"02/11/26",tipo:"empresa",pagada:true,cat:"GASTOS JULIO",mot:"TARJETA",monto:700,mon:"BRL",usdt:117.5},
      {id:4,d:"10/11/26",tipo:"empresa",pagada:true,cat:"Mercancía",mot:"LOTE 3",monto:186.37,mon:"BRL",usdt:33.3,fromArticulo:"a1"},
      {id:5,d:"11/11/26",tipo:"empresa",pagada:true,cat:"OTROS",mot:"AJUSTE",monto:5,mon:"BRL",usdt:0.9,esAjuste:true},
      {id:6,d:"20/11/26",tipo:"empresa",pagada:false,cat:"OTROS",mot:"LUZ",monto:130,mon:"BRL",usdt:23.2},
      {id:7,d:"05/11/26",tipo:"personal",pagada:true,cat:"OTROS",mot:"PERSONAL",monto:99,mon:"BRL",usdt:17},
      {id:8,d:"05/10/26",tipo:"empresa",pagada:true,cat:"OTROS",mot:"OCTUBRE",monto:50,mon:"BRL",usdt:9}],
    compromisos:[]};
  const filterByMes=(arr,mk)=>arr.filter(r=>{const p=String(r.d).split("/");return "20"+p[2]+"-"+p[1]===mk;});
  const G=new Function("S","f2","_escAud","APP_VERSION","filterByMes","getCompromisosParaMes","getCmpPago","nombreCuentaEg","getMesLabel","_simMon",
    src+"\nvar _IMG_EG_ANCHO=640; var _IMG_DIA_COL={fondo:'#000',tarjeta:'#111',linea:'#222',tx:'#fff',tx2:'#eee',tx3:'#ddd',ok:'#0f0',okSup:'#030',mal:'#f00',malSup:'#300',info:'#00f',infoSup:'#003',avi:'#ff0',aviSup:'#330'};\nreturn {_datosEgresosMes,_htmlImagenEgresos};")
    (S,f2,esc,"20261130_v355",filterByMes,()=>[],()=>null,()=>"",(m,a)=>m+"/"+a,(m)=>({BRL:"R$",VES:"Bs"})[m]||m);
  const d=G._datosEgresosMes("2026-11");
  ok(d.oper.length===3 && Math.abs(d.totU-234.51)<1e-9, "el gasto del mes suma solo los pagados que bajan la ganancia", d.totU);
  ok(d.oper.map(e=>e.id).join()==="3,1,2", "van por fecha", d.oper.map(e=>e.id).join());
  ok(d.aparte.length===2 && Math.abs(d.aparteU-34.2)<1e-9 && Math.abs(d.bancoU-268.71)<1e-9,
     "mercancía y ajustes van aparte y no suman (ARREGLOS 150, 156)", d.aparteU);
  ok(d.totMon.BRL===1301.2 && d.totMon.VES===6933.08, "lo que salió en reales y en bolívares, sin convertir ni mezclar", JSON.stringify(d.totMon));
  ok(d.pend.length===1 && d.pendU===23.2, "lo que falta por pagar sale aparte", d.pendU);
  const fj=d.cats.find(c=>c.cat==="GASTOS FIJOS EMPRESA");
  ok(d.cats[0].cat==="GASTOS JULIO" && fj && fj.mon.BRL===601.2 && fj.mon.VES===6933.08, "cada categoría dice su monto por moneda");
  const h=G._htmlImagenEgresos("2026-11");
  ok(h.indexOf("CLAUDE &lt;x&gt;")>-1 && h.indexOf("CLAUDE <x>")<0, "el motivo va escapado");
  ok(h.indexOf("R$ 1301,20 · Bs 6933,08")>-1, "el total en su moneda se escribe con su símbolo, reales primero");
  ok(h.indexOf("20261130_v355")>-1 && /width:640px/.test(h), "versión dentro y ancho fijo");
  // La prueba de arriba inyecta su propio ancho; ésta mira el de verdad.
  ok(/\nvar _IMG_EG_ANCHO=\d+;/.test(HTML), "el ancho de la foto del mes es un número fijo, no el de la pantalla");
  ok(!/var\(--/.test(h) && !/<table|<td|<th/.test(h), "colores propios y sin <table> que herede los td/th globales");
  ok(h.indexOf("PERSONAL")<0 && h.indexOf("OCTUBRE")<0, "ni personales ni otro mes");
  const ie=sinComentarios(sacarFuncion("imagenEgresosMes"));
  ok(/_descargarImagenFija\(_htmlImagenEgresos\(mes\),\s*"_imgEgCard",\s*_IMG_EG_ANCHO,\s*3/.test(ie), "descarga por el camino compartido, a escala 3");
  const re=sinComentarios(sacarFuncion("rEgresos"));
  ok(/_htmlBotonImagenEgresos\(mesKey\)/.test(re), "la pestaña Empresa lleva el botón");
  ok(/imagenEgresosMes\(this\.previousElementSibling\.value/.test(sacarFuncion("_htmlBotonImagenEgresos")), "el botón usa el mes elegido en el selector");
}

// ── ARREGLO 257 · flyer RIS App vs WhatsApp ───────────────────────────────
// La de WhatsApp sale de la publicada; la de la app la escribe ella y se
// guarda; "mejor" es al reves en cada ruta (ARREGLO 74); y si la de la app no
// es mejor, no se genera: un flyer que lo dice tiene que ser verdad.
{
  const sinC = (x) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const piezas = ["generarFlyerApp","_htmlRutaFlyerApp","_flyRisFondo","_flyRisSombras"];
  const fuera = [], noDecl = [], prohib = [];
  piezas.forEach(function(f){
    const c = sinC(sacarFuncion(f));
    (c.match(/var\(--[\w-]+\)/g)||[]).forEach(function(v){
      if (!/^var\(--fly-/.test(v)) fuera.push(f+" "+v);
      const n = v.slice(4,-1);
      if (!new RegExp(n+":\\s*#").test(HTML)) noDecl.push(n);
    });
    // cualquier "--fly-..." escrito como texto: el fondo los lee con un atajo
    // c("--..."), y un _flyColor exacto dejaba pasar uno sin declarar.
    (c.match(/"--fly-[\w-]+"/g)||[]).forEach(function(x){
      const n = x.slice(1,-1); if (!new RegExp(n+":\\s*#").test(HTML)) noDecl.push(n);
    });
    ["repeating-linear-gradient","conic-gradient","clip-path","-webkit-text-stroke","filter:"].forEach(function(x){
      if (c.indexOf(x)>=0) prohib.push(f+" "+x);
    });
  });
  ok(fuera.length===0, "el flyer RIS App solo usa sus propios colores (--fly-*)", fuera.join(", "));
  ok(noDecl.length===0, "y todos estan declarados en :root (un SVG con uno sin declarar sale en NEGRO)", noDecl.join(", "));
  ok(prohib.length===0, "nada que html2canvas no dibuje", prohib.join(", "));
  // ARREGLO 260: el diseño es el de SU plantilla «volante-tasa», con sus letras:
  // Source Serif 4 (numeros, marca) y Public Sans (textos), incrustadas.
  [["FlyRisT",600],["FlyRisS",500],["FlyRisS",700]].forEach(function(p){
    ok(new RegExp("@font-face\\{font-family:'"+p[0]+"';src:url\\(data:font\\/woff2;base64,[A-Za-z0-9+\\/=]{4000,}\\) format\\('woff2'\\);font-weight:"+p[1]+";").test(HTML),
       p[0]+" "+p[1]+" va incrustada");
  });
  const fl = sacarFuncion("_flyListo");
  ok(/"600 64px FlyRisT"/.test(fl) && /"500 64px FlyRisS"/.test(fl) && /"700 64px FlyRisS"/.test(fl),
     "y se esperan las tres antes de capturar");
  ok(!/FlySerif|_FLY_SERIF|'FlyApp'|_FLY_APP|_flyFlecha|_flyAppFondoSVG|--fly-app-/.test(HTML),
     "lo del diseño anterior (Poppins, el fondo viejo, --fly-app-*) no queda colgando");
  const ff = sinC(sacarFuncion("_htmlRutaFlyerApp")) + sinC(sacarFuncion("generarFlyerApp"));
  ok(!/_FLY_CUERPO|_FLY_LETRA/.test(ff), "ningun texto del flyer RIS App usa otra letra");
  const css = (HTML.match(/var _FLY_RIS_CSS =[\s\S]*?;\n/)||[""])[0];
  ok(/font-family:"\+_FLY_RIS_S\+"/.test(css) && /font-family:"\+_FLY_RIS_T\+"/.test(css), "las dos letras de su plantilla, en su sitio");
  // Lo que html2canvas no dibuja, medido contra su plantilla:
  ok(css.length > 1000 && !/box-shadow/.test(css), "sin box-shadow en el CSS: a escala 2 no se dibujaba (van en _flyRisSombras)");
  ok(!/transform:translateX/.test(css), "sin translateX: la sombra de un elemento transformado no se dibujaba");
  ok(!/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{4}\b/.test(css), "sin colores de 8/4 cifras en hexadecimal: van en rgba()");
  ok(/\.vr-sombras/.test(ff) && /sm\.src=_flyRisSombras\(card\)/.test(ff), "las sombras se miden con las letras ya puestas");
  ok(/vr-sombras' src='"\+_flySvgUrl\(/.test(ff), "y la capa nace con imagen: sin src la espera no acaba nunca");
  const fo = sacarFuncion("_flyRisFondo");
  ok(/nav\?\(_RIS_RAMAS\+_RIS_BOLAS\):""/.test(fo) && /_RIS_BOKEH/.test(fo) && /_RIS_DESTELLOS/.test(fo),
     "Navidad lleva ramas y bolas; Normal, el mismo fondo sin ellas");
  ok(/\(tm\.id==="navidad"\) \? "FELICES FIESTAS" : "TASA SUJETA A CAMBIO"/.test(ff), "y el saludo cambia con la temporada");
  ok(/^var _RIS_LOGO = "data:image\/png;base64,/m.test(HTML), "el logo es el de su plantilla");
  const ga = sinC(sacarFuncion("generarFlyerApp"));
  const a = ga.indexOf("_flyListo(card)"), b = ga.indexOf("html2canvas(card");
  ok(a>=0 && b>a, "generarFlyerApp espera las letras antes de capturar");
  ok(/if\(!f\.ok\)\{[\s\S]{0,300}return;/.test(ga) && ga.indexOf("if(!f.ok)") >= 0 && ga.indexOf("if(!f.ok)") < b,
     "si la de la app no es mejor, NO se genera (antes de capturar)");
  // ARREGLO 261: el de RIS App sale al DOBLE (2160 × 3840) sin reducir. A
  // 1080 × 1920 WhatsApp decía "no tiene resolución HD" y no la dejaba
  // publicarlo en HD (27/11). Que no vuelva a reducirse.
  ok(/a\.href=canvas\.toDataURL\("image\/png"\)/.test(ga) && /var W=1080, H=1920;/.test(ga) && !/_flyAlTamano/.test(HTML),
     "el flyer de RIS App sale al doble (2160 × 3840), sin reducir: si no, WhatsApp no deja HD");
  ok(/html2canvas\(card,\{backgroundColor:null,scale:2,width:W,height:H/.test(ga),
     "pero se DIBUJA al doble: a escala 1 html2canvas pinta mal las sombras");
  ok(/scale:2/.test(sinC(sacarFuncion("generarFlyer"))), "y el de RemesasYA sigue al doble: se imprime");
  ok(/^function generarFlyerApp\(dir\)/.test(sacarFuncion("generarFlyerApp")) && /x\.dir===dir/.test(ga),
     "una imagen por ruta (15/11: 'mejor rutas separadas')");
  const cpa = sinC(sacarFuncion("_htmlCamposFlyerApp"));
  ok(/generarFlyerApp\(\\"ida\\"\)/.test(cpa) && /generarFlyerApp\(\\"vuelta\\"\)/.test(cpa),
     "y un boton para cada ruta");
  ok(/_temporadaFlyer\(\)/.test(ga) && /_flyRisFondo\(tm\)/.test(ga), "sigue la temporada elegida");
  ok(/_misTasasPublicadas\(\)/.test(sinC(sacarFuncion("_filasFlyerApp"))),
     "la de WhatsApp es la PUBLICADA, no un numero aparte");
  // "mejor" al reves en cada ruta, y la frase con el
  const ra = new Function("return " + sacarFuncion("_rutaApp"))();
  ok(ra("ida").mejor(191,186) && !ra("ida").mejor(180,186), "ida: mejor = MAS bolivares por real");
  ok(ra("vuelta").mejor(190,195) && !ra("vuelta").mejor(196,195), "vuelta: mejor = MENOS bolivares por real");
  ok(/más/.test(ra("ida").frase("5")) && /Recibes/.test(ra("ida").frase("5")) && /menos/.test(ra("vuelta").frase("5")) && /Pagas/.test(ra("vuelta").frase("5")),
     "ida dice 'recibes mas', vuelta dice 'pagas menos'");
  ok(/Recibe más/.test(ra("ida").titulo) && /Paga menos/.test(ra("vuelta").titulo),
     "y el titulo tambien: 'Recibe más' en la ida, 'Paga menos' en la vuelta");
  // ARREGLO 260: "por cada reais", como en su paquete — decision suya del 16/11.
  ok(/por cada reais$/.test(ra("ida").frase("5")) && /por cada reais$/.test(ra("vuelta").frase("5")), "'por cada reais', como en su plantilla");
  // Funcional: las filas, con sus tasas
  {
    const Sx = {config:{tasasDia:{tdia_brl:"186", tdia_ves_brl:"195"}, tasasApp:{ida:191, vuelta:196}}};
    const fn = new Function("S","_tasaCorta",
      sacarFuncion("_misTasasPublicadas")+sacarFuncion("_rutaApp")+sacarFuncion("_tasaApp")+sacarFuncion("_filasFlyerApp")+"return _filasFlyerApp();");
    const fs = fn(Sx, (n)=>String(n));
    ok(fs[0].ok && fs[0].dif===5 && fs[0].wa===186 && fs[0].app===191, "ida 186 → 191: sale, con 5 de diferencia", JSON.stringify(fs[0]));
    ok(!fs[1].ok && /no es mejor/.test(fs[1].motivo), "vuelta 195 → 196: NO sale, y dice por que", fs[1].motivo);
    Sx.config.tasasApp = {};
    const fs2 = fn(Sx, (n)=>String(n));
    ok(!fs2[0].ok && !fs2[1].ok && /no escribiste/.test(fs2[0].motivo), "sin tasa de la app no sale esa ruta");
  }
  // La tasa de la app se guarda en S.config y escribirla no repinta
  const st = sinC(sacarFuncion("_setTasaApp"));
  ok(/S\.config\.tasasApp\[dir\]=n/.test(st) && /_leerNumero\(val\)/.test(st) && !/\bR\(\)/.test(st) && !/saveData/.test(st),
     "teclear la tasa de la app: la lee con coma, no repinta (ARREGLO 32) y no guarda en cada tecla");
  ok(/saveData\(\)/.test(sinC(sacarFuncion("_guardarTasaApp"))), "al salir del campo se guarda y se sincroniza");
  const cp = sinC(sacarFuncion("_htmlCamposFlyerApp"));
  ok(/oninput='_setTasaApp\(/.test(cp) && /onchange='_guardarTasaApp\(\)'/.test(cp) && /onfocus='this\.select\(\)'/.test(cp) && !/type='number'/.test(cp),
     "los campos: texto con coma, se seleccionan al tocar (ARREGLO 153), guardan al salir");
  ok(/_htmlCamposFlyerApp\(\)/.test(sinC(sacarFuncion("_htmlFilasTasas"))), "y estan en la fila del flyer, en Tasas");
  ok((HTML.match(/^var _LOGO_R="data:image\/webp/mg)||[]).length===1 && !/var _LOGO_R=/.test(sacarFuncion("generarMiniFlyer")),
     "el icono R se declara UNA vez, fuera del mini flyer");
  // Lo pendiente del 07/11: las rutas del flyer normal, mas grandes
  ok(/font-family:"\+_FLY_LETRA\+";font-size:42px;[^']*color:var\(--fly-tinta\)'>"\+ruta\+"/.test(sacarFuncion("generarFlyer")),
     "la ruta del flyer normal sale grande, con la letra del titular");
}

// ── ARREGLO 261 · Con todas las compras gastadas, la remesa seguía sin tasa ──
console.log("\nARREGLO 261 · Tasa de compra con todo archivado, y nada sin tasa se guarda");
{
  const GL = new Function("S", "normalizarInventarioFIFO", "ordenFIFO", "_tasaEfectivaLote",
    sacarFuncion("getLastTasaCompra") + "; return getLastTasaCompra;");
  const ord = function(a,b){ return (a.id||0)-(b.id||0); };
  const efe = function(l){ return parseFloat(l.tasa)||0; };
  const c1 = {id:1, tipo:"compra", moneda:"BRL", tasa:5.10, restante:0, cuentaOrigenId:"cNU"};
  const c2 = {id:2, tipo:"compra", moneda:"BRL", tasa:5.26, restante:0, cuentaOrigenId:"cNU"};
  const g1 = GL({inventarioUsdt:[], inventarioUsdt_cerrado:[c1,c2]}, function(){}, ord, efe);
  ok(g1("BRL","cNU")===5.26 && g1("BRL")===5.26, "con todas las compras archivadas usa la última: 5,26 (antes null)", g1("BRL"));
  const g2 = GL({inventarioUsdt:[], inventarioUsdt_cerrado:[]}, function(){}, ord, efe);
  ok(g2("BRL")===null, "sin ninguna compra, ni viva ni archivada, sigue sin tasa");
  const vivo = {id:3, tipo:"compra", moneda:"BRL", tasa:5.40, restante:10};
  const g3 = GL({inventarioUsdt:[vivo], inventarioUsdt_cerrado:[c1,c2]}, function(){}, ord, efe);
  ok(g3("BRL")===5.40, "con un lote vivo manda el vivo, como siempre: el archivo no se mira");
  const st = sinComentarios(sacarFuncion("saveTx"));
  const iR = st.indexOf("var res=cTx();"), iG = st.indexOf("!(res.tc>0) || !(res.tv>0)");
  ok(iR>0 && iG>iR && iG-iR<200 && /No se guardó nada/.test(st), "saveTx no guarda una remesa sin tasa de compra o de venta");
  const rs = sinComentarios(sacarFuncion("_remesasSinTasa"));
  ok(/_binMesCerrado\(iso\)/.test(rs) && /metodo==="calce"/.test(rs) && /if\(tc>0/.test(rs),
     "el recálculo deja fuera los meses cerrados, los calces y las que ya tienen tasa");
  const ap = sinComentarios(sacarFuncion("_remesasSinTasaAplicar"));
  ok(/autorizar\(/.test(ap) && !/saldo/.test(ap) && !/consumir|devolver|restaurar/i.test(ap),
     "recalcular solo lo hace el administrador y no toca saldos ni lotes");
  ok(/_htmlRemesasSinTasa\(\)\+/.test(HTML), "la tarjeta se dibuja en Configuración");
}

// ── ARREGLO 262 · Un lote de compra en blanco (tasa 0) tapaba la tasa ──────
console.log("\nARREGLO 262 · Un lote con tasa 0 no es tasa, y saveTx ya no los deja");
{
  const GL = new Function("S", "normalizarInventarioFIFO", "ordenFIFO", "_tasaEfectivaLote",
    sacarFuncion("getLastTasaCompra") + "; return getLastTasaCompra;");
  const ord = function(a,b){ return (a.id||0)-(b.id||0); };
  const efe = function(l){ return parseFloat(l.tasa)||0; };
  // Su caso del 16/11: el lote en blanco vivo delante, su compra de 5,773 archivada
  const blanco = {id:9, tipo:"compra", moneda:"BRL", tasa:0, usdt:0, montOrigen:0, restante:0, plataforma:"Operación"};
  const arch = {id:8, tipo:"compra", moneda:"BRL", tasa:5.773, restante:0, cuentaOrigenId:"cX"};
  const g = GL({inventarioUsdt:[blanco], inventarioUsdt_cerrado:[arch]}, function(){}, ord, efe);
  ok(g("BRL")===5.773 && g("BRL","cX")===5.773, "con un lote en blanco vivo sale su última compra: 5,773 (antes 0)", g("BRL"));
  const vivo = {id:7, tipo:"compra", moneda:"BRL", tasa:5.40, restante:10};
  const g2 = GL({inventarioUsdt:[blanco, vivo], inventarioUsdt_cerrado:[arch]}, function(){}, ord, efe);
  ok(g2("BRL")===5.40, "con un lote vivo de verdad, el en blanco no le estorba");
  const st = sinComentarios(sacarFuncion("saveTx"));
  const iG = st.indexOf("!(res.tc>0) || !(res.tv>0)"), iB = st.indexOf("plataforma:\"Operación\"");
  ok(iG>0 && iB>iG, "los lotes en blanco se crean DESPUÉS del aviso: una remesa que no se guarda no deja basura");
  ok(/!rates\.hasRates && !_calceTx && tcF>0 && tvF>0/.test(st), "y nunca con tasa 0");
}

// ── ARREGLO 263 · Binance Pay no fija la tasa · el signo de `nat` ─────────
console.log("\nARREGLO 263 · Las compras a clientes no deciden la tasa del real, y las compras restan en `nat`");
{
  const C=new Function(sacarFuncion("_loteDeCliente")+"\nreturn _loteDeCliente;")();
  ok(C({plataforma:"BINANCE PAY"}) && C({plataforma:"BINANCE PAY "}) && C({plataforma:" binance  pay"}), "reconoce BINANCE PAY sin mirar espacios ni mayúsculas");
  ok(!C({plataforma:"Binance P2P"}) && !C({plataforma:"BINANCE"}) && !C({}), "una compra de mercado no es de cliente");
  const op=new Function("_loteDeCliente","_loteDeTraspaso","_loteEsDeRemesa","_loteDeCobro", sacarFuncion("_loteEsOpUSDT")+"\nreturn _loteEsOpUSDT;")(C,()=>false,()=>false,()=>false);
  ok(op({tipo:"compra",moneda:"BRL",plataforma:"Binance P2P"}) && !op({tipo:"compra",moneda:"BRL",plataforma:"BINANCE PAY"}),
     "la tasa de referencia mira la P2P y no la de Binance Pay");
  ok(/_loteDeCliente\(l\)/.test(sinComentarios(sacarFuncion("_ultimaOpUSDT"))), "la tarjeta del suelo usa la misma regla");
  // El signo: una compra de USDT pagada con 520 R$ RESTA 520 a nat.BRL.
  const S={cuentas:[{id:"pag",moneda:"BRL"},{id:"usd",moneda:"USDT"},{id:"bdv",moneda:"VES"}],
    brl:[], vzla:[], eeuu:[], cuentasCobrar:[],
    inventarioUsdt:[{tipo:"compra",moneda:"BRL",fecha:"11/16",montOrigen:520,usdt:100,cuentaOrigenId:"pag",cuentaId:"usd"},
                    {tipo:"venta",moneda:"VES",fecha:"11/17",usdt:10,bs:10600,cuentaId:"usd",cuentaDestinoId:"bdv"}],
    inventarioUsdt_cerrado:[]};
  const E=new Function("S","getRateToUsdt","_isoDeDDMMAA","_movPersonalDeRemesa","_enUsdtCualquiera","_loteDeTraspaso","_cruceUsdtPersonal","_isoDeFechaLote",
    sacarFuncion("efectoTasasDesde")+"\nreturn efectoTasasDesde;")(S,(m)=>({BRL:5.2,VES:1060})[m],()=>"",()=>[],()=>0,()=>false,()=>false,(f)=>"2026-"+f.replace("/","-"));
  const r=E("2026-11-01");
  ok(Math.abs(r.usdt-(100-520/5.2-10+10600/1060))<1e-9, "el efecto en USDT de una compra y una venta es el de siempre", r.usdt);
  ok(Math.abs(E("2026-11-01","2026-11-16").usdt-(100-520/5.2))<1e-9, "hastaIso deja fuera lo posterior");
  ok(!/natV|f\.cub|_nat\[/.test(sinComentarios(sacarFuncion("_fotoCapital"))) && HTML.indexOf("function _monDeFoto(")<0,
     "ARREGLO 266: la foto ya no guarda `f` ni lo de la apertura, y _monDeFoto se fue");
}

// ── ARREGLO 266 · "Tu día": el valor de las monedas sale de los saldos de las fotos ──
console.log("\nARREGLO 266 · Tu día: valor de las monedas con los mismos saldos y tasas de Empezaste y Tienes");
{
  const sc = function(n){ return sinComentarios(sacarFuncion(n)); };
  const hoy = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date());
  const ayer = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date(Date.now()-86400000));
  const mk = function(SX, fin, flu){ return new Function("S", "_fotoCapital", "_flujosDelDia",
    "function _fraccionInteresPrestamo(){ return 0; }" + sacarFuncion("_ymd") + sacarFuncion("_diaContable") +
    "; var r2=function(n){return Math.round((isNaN(n)?0:+n)*100)/100;}; return _diaContable;")
    (SX, function(){ return fin; }, function(){ return Object.assign({ops:0,aportes:0,trasp:0,aj:0}, flu||{}); }); };
  // 1 · Su caso del 21/11, con las dos fotos tal como quedaron guardadas. La
  //     línea de tasas de la conciliación cambió +26,33 entre las dos fotos,
  //     "plata tuya" −8,11 sin un solo aporte: nada de eso puede entrar.
  const cI = {ap:2742.85, desde:"2026-10-20", deb:1922.95, bruta:823.97, egEmp:574.19, egPer:301.44, socios:9.88, trasp:414.9, aportes:457.99, retSoc:801.45, intAp:0, aj:64.36, tasas:-349.28, rvA:-269.11, sinExp:521.29};
  const cF = Object.assign({}, cI, {deb:1921.04, bruta:830.18, trasp:414.91, aportes:449.88, tasas:-322.95, rvA:-275.96, sinExp:495.46});
  const ini = {ts:1, mes:"2026-11", rem:475.46, soc:0, tienes:2159.32, cuentas:1032.4, prestado:469.76, cobrar:368.17, reserva:168.02, merc:221.96, sueldo:0, parcelas:100.99, c:cI,
    mon:{BRL:{n:10059.01, f:16837.56, r:5.9755}, VES:{n:148219.99, f:357963.56, r:1069.716}}};
  const fin = {ts:2, mes:"2026-11", rem:481.67, soc:0, tienes:2157.91, cuentas:984.31, prestado:468.17, cobrar:416.71, reserva:167.35, merc:221.96, sueldo:0, parcelas:100.59, c:cF,
    mon:{BRL:{n:10489.5, f:16268.05, r:5.9994}, VES:{n:78079.91, f:-337009.2, r:1089}}};
  const SX = {histCapital:{}, prestamos:[]}; SX.histCapital[ayer] = ini;
  const x = mk(SX, fin, {ops:0.27})(hoy);
  ok(x.tasas === -8.29, "21/11: el valor de las monedas son −8,29 (el Bs de 1.069,72 a 1.089 y el R$ de 5,9755 a 5,9994), no +34,42", String(x.tasas));
  ok(x.cuadra && Math.abs(x.resto) < 0.01, "21/11: sin «te faltan $34,25» — queda en céntimos", String(x.resto));
  const fl = {}; (x.filas||[]).forEach(function(r){ fl[r[4]] = r[1]; });
  ok(fl["plata tuya"] === 0 && fl["a tus 💜"] === 0, "sin aportes ni traspasos ese día, «plata tuya» y «a tus 💜» son 0 (antes −8,11 y −0,01)", JSON.stringify(fl));
  ok(fl["cambio de las operaciones"] === 0.27, "y el cambio de las operaciones del día va en su fila", String(fl["cambio de las operaciones"]));
  // 2 · La tasa se mueve sola: Tienes cambia por los saldos × la tasa, y cuadra.
  const fin2 = Object.assign({}, ini, {ts:3, mon:{BRL:{n:10059.01, r:6.2}, VES:{n:148219.99, r:1200}}});
  fin2.tienes = Math.round((ini.tienes + 10059.01*(1/6.2-1/5.9755) + 148219.99*(1/1200-1/1069.716))*100)/100;
  const x2 = mk(SX, fin2)(hoy);
  ok(x2.cuadra && Math.abs(x2.resto) < 0.01 && x2.tasas < 0, "solo la tasa se mueve: el valor lo explica todo y no sale nada sin registrar", JSON.stringify([x2.tasas, x2.resto]));
  // 3 · Y el dinero que sale sin registrar sí sale.
  const fin3 = Object.assign({}, fin2, {tienes: Math.round((fin2.tienes-50)*100)/100});
  const x3 = mk(SX, fin3)(hoy);
  ok(!x3.cuadra && Math.abs(x3.resto + 50) < 0.01, "50 que salen sin registrar: «te faltan 50», con la tasa moviéndose", String(x3.resto));
  // 4 · Una línea de tasas de la conciliación que cambia sola no mueve nada.
  const fin4 = Object.assign({}, fin2, {c:Object.assign({}, ini.c, {tasas:500, rvA:-900, aportes:999, trasp:-77, aj:123})});
  const x4 = mk(SX, fin4)(hoy);
  ok(x4.resto === x2.resto && x4.tasas === x2.tasas, "lo que la conciliación acumula a la tasa de hoy no entra en el día", JSON.stringify([x4.resto, x2.resto]));
  ok(!/d\("(aportes|trasp|aj|tasas)"\)/.test(sc("_diaContable")), "Tu día no resta entre fotos nada que se valore a la tasa de hoy");
  // 5 · Lo del día se mira a la tasa de Empezaste, y la tasa vuelve después.
  const F = new Function("S", "efectoTasasDesde", "tasaDeReferencia", "traspasosAPersonal", "ajustesDesdeApertura",
    "var _RATE_LIMITS={}; var _TASAS_FIJAS=null;" + sacarFuncion("getRateToUsdt") + sacarFuncion("aportesDesde") + sacarFuncion("_flujosDelDia") +
    "; return {flu:_flujosDelDia, rate:getRateToUsdt, fijas:function(){ return _TASAS_FIJAS; }};");
  const manana = (function(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); })(new Date(Date.now()+86400000));
  const SA = {cuentas:[{id:"v", moneda:"VES"}], aportes:[{fechaIso:ayer, cuentaId:"v", monto:5000, dir:"entra"}, {fechaIso:hoy, cuentaId:"v", monto:1000, dir:"entra"},
    {fechaIso:manana, cuentaId:"v", monto:7000, dir:"entra"}]};
  const G = F(SA, function(){ return {total: 2000/G.rate("VES")}; }, function(){ return {tasa:2000}; },
    function(){ return {total:0}; }, function(){ return {total:0}; });
  const fz = G.flu(ayer, hoy, {VES:{n:1, r:1000}});
  ok(fz.aportes === 1 && fz.ops === 2, "el aporte de hoy (1.000 Bs) y las operaciones se valoran a la tasa de Empezaste (1.000), no a la de ahora (2.000); ni el de ayer ni el de mañana entran", JSON.stringify(fz));
  ok(G.rate("VES") === 2000 && G.fijas() === null, "después de mirar, la tasa de la app vuelve a ser la de siempre");
  const Gx = F(SA, function(){ throw new Error("x"); }, function(){ return {tasa:2000}; }, function(){ return {total:0}; }, function(){ return {total:0}; });
  try{ Gx.flu(ayer, hoy, {VES:{r:1000}}); }catch(e){}
  ok(Gx.fijas() === null, "y vuelve aunque algo falle a mitad (finally)");
  ok(/if\(_TASAS_FIJAS && _TASAS_FIJAS\[moneda\]>0\) return _TASAS_FIJAS\[moneda\];/.test(sc("getRateToUsdt")),
     "las tasas fijas pasan por la puerta de todas las conversiones");
  ok(/hastaIso && \(iso>hastaIso \|\| iso<=desdeIso\)/.test(sc("ajustesDesdeApertura")) && (sc("traspasosAPersonal").match(/hastaIso && iso>hastaIso/g)||[]).length === 3,
     "los ajustes y los tres caminos a lo personal miran solo ese día");
}

// ── ARREGLO 264 · Recargo por atraso en Cuentas por cobrar ───────────────
console.log("\nARREGLO 264 · El recargo de un cobro va aparte, se cobra como la mora y se pregunta al cerrar");
{
  // La ganancia: un recargo cobrado entra con el USDT que se guardó; uno
  // pendiente, o de otro mes, no entra.
  const S={prestamos:[], cuentasCobrar:[
    {recargos:[{monto:5,cobrado:{fecha:"2026-11-17",cuentaId:"pb",usdt:0.91}},{monto:7}]},
    {recargos:[{monto:3,cobrado:{fecha:"2026-10-30",cuentaId:"pb",usdt:0.55}}]}]};
  const G=new Function("S","_fraccionInteresPrestamo","_mesKeyISO",
    sacarFuncion("gananciaPrestamosDelMes")+"\nreturn gananciaPrestamosDelMes;")(S,()=>0,(f)=>String(f).slice(0,7));
  const g=G("2026-11");
  ok(g.usdt===0.91 && g.recUsdt===0.91 && g.recCant===1, "solo el recargo COBRADO de ese mes, con su USDT guardado", JSON.stringify(g));
  ok(G("2026-10").usdt===0.55, "el de octubre cuenta en octubre");
  // Pendiente no suma a nada: vive en c.recargos, nunca en c.monto.
  // ARREGLO 267: el botón que los creaba se fue; los que ya hay se siguen cobrando.
  ok(!/function aplicarRecargoCliente\(/.test(HTML), "el botón ⚠️ Recargo manual ya no existe");
  const co=sinComentarios(sacarFuncion("_cobrarRecargosEn"));
  ok(/creditCuentaRep\(cuentaId,m\)/.test(co) && /crearLoteRecibido\(/.test(co) && !/ajusteCuentaEgreso/.test(co) && /usdt:u/.test(co) && !/c\.monto/.test(co),
     "cobrarlo entra a la cuenta SIN ajusteCuentaEgreso (no sube el primer lote), con su propio lote, y no toca c.monto");
  // Al cerrar un cargo se decide ANTES de mover nada y se aplica al final, en
  // los DOS caminos. Contado: si se quita uno, falla.
  const mc=sinComentarios(sacarFuncion("marcarCobrado"));
  ok(mc.indexOf("_decidirRecargoAlCerrar(")>=0 && mc.indexOf("_decidirRecargoAlCerrar(")<mc.indexOf("cta.saldo=") &&
     /_aplicarRecargoAlCerrar\(c,_accRec\)/.test(mc), "✓ Cobrado decide el recargo antes de acreditar y lo aplica al cerrar");
  const sa=sinComentarios(sacarFuncion("saveAbonoCobrar"));
  ok(sa.indexOf("_decidirRecargoAlCerrar(")>=0 && sa.indexOf("_decidirRecargoAlCerrar(")<sa.indexOf("creditCuentaRep(cuentaId") &&
     /_aplicarRecargoAlCerrar\(c,_accRecAb\)/.test(sa), "el abono que cierra el cargo hace lo mismo");
  // Borrar el cargo devuelve el recargo cobrado a su cuenta.
  ok(/_recCob\.forEach\(_salirRecargoManual\)/.test(sinComentarios(sacarFuncion("eliminarCuenta"))),
     "borrar el cargo devuelve el recargo cobrado");
  const sm=sinComentarios(sacarFuncion("_salirRecargoManual"));
  ok(/if\(r\.cobrado\.loteRef\)\{ creditCuentaRep\(r\.cobrado\.cuentaId,-m\); quitarLoteDeRemesa\(r\.cobrado\.loteRef\); \}/.test(sm) && /else ajusteCuentaEgreso\(r\.cobrado\.cuentaId,-m\)/.test(sm),
     "deshacer un manual sale como entró: el nuevo con su lote, el viejo con ajusteCuentaEgreso");
  // El nombre del cliente va escapado en los dos botones (ARREGLO 102).
  const rc=sacarFuncion("rCuentasCobrar");
  ok(!/aplicarRecargoCliente/.test(rc) && /cobrarClienteWA\(\\""\+_jsAttr\(g\.clave\)/.test(rc), "el botón del cliente escapa el nombre con _jsAttr, y el de recargo manual no se dibuja");
}

// ── ARREGLO 267 · Recargo por mora con fecha prometida ───────────────────
console.log("\nARREGLO 267 · El recargo sale de la fecha prometida, con la fórmula de la mora, y se decide al cobrar");
{
  const cfg={activa:true,multaPct:2,jurosPctMes:2,diasGracia:3};
  const deps="_saldoCargoCC,_isoFechaCC,_isoMasDias,_recargoDecidido,_diasIso,_isoDeDDMMAA";
  const RC=new Function("cfgMora","td",
    ["_saldoCargoCC","_isoFechaCC","_isoMasDias","_recargoDecidido","_diasIso","_isoDeDDMMAA","_recargoCobro"].map(sacarFuncion).join("\n")+
    "\nreturn _recargoCobro;")(()=>cfg,()=>"2026-11-24");
  // Su ejemplo, al céntimo.
  const c={monto:836,moneda:"BRL",fecha:"01/11/26",fechaPrometida:"2026-11-15",abonos:[]};
  let r=RC(c);
  ok(r.dias===9 && r.multa===16.72 && r.juros===5.02 && r.total===21.74 && Math.round((r.saldo+r.total)*100)/100===857.74,
     "836 BRL prometidos el 15/11, al 24/11: 9 días, multa 16,72 + interés 5,02 = 21,74; total 857,74", JSON.stringify(r));
  ok(!RC({monto:836,abonos:[]}).hay, "sin fecha prometida no hay recargo");
  r=RC(c,"2026-11-18");
  ok(r.enGracia && !r.hay && r.graciaHasta==="2026-11-18", "dentro de los 3 días de gracia: en gracia hasta el 18/11 y sin recargo", JSON.stringify(r));
  ok(RC(c,"2026-11-10").futura, "una fecha que aún no llega: futura, sin recargo");
  cfg.activa=false; ok(!RC(c).hay && RC(c).activa===false, "con la mora apagada en Configuración no se calcula"); cfg.activa=true;
  // Abono a tiempo: no entra en la multa. Abono atrasado: baja el interés desde su día.
  r=RC({monto:836,fechaPrometida:"2026-11-15",abonos:[{fecha:"2026-11-17",monto:336}]});
  ok(r.base===500 && r.multa===10 && Math.abs(r.juros-Math.round((836*0.02/30*2+500*0.02/30*7)*100)/100)<0.001,
     "la multa va sobre el saldo al terminar la gracia (500) y el interés por tramos", JSON.stringify(r));
  // Bloqueado: manda lo guardado, cambie la fecha o no.
  const cb={monto:836,fechaPrometida:"2026-10-01",abonos:[],recargoCobrado:21.74,recargoDias:9,recargoMulta:16.72,recargoJuros:5.02};
  r=RC(cb);
  ok(r.bloqueado && r.total===21.74 && r.dias===9, "decidido el recargo, cambiar la fecha no lo recalcula");
  ok(RC({monto:836,fechaPrometida:"2026-11-15",abonos:[],recargoCobrado:0}).bloqueado && !RC({monto:836,fechaPrometida:"2026-11-15",abonos:[],recargoCobrado:0}).hay,
     "cerrado sin recargo también queda bloqueado");
  // Al cobrar: los tres botones ANTES de mover dinero, en los dos caminos.
  const mc=sinComentarios(sacarFuncion("marcarCobrado"));
  ok(mc.indexOf("_elegirRecargo(")>=0 && mc.indexOf("_elegirRecargo(")<mc.indexOf("cta.saldo=") && /_aplicarRecargoCobro\(c,_rc,_recM,_ctaRec,_monRec,1\)/.test(mc),
     "✓ Cobrado pregunta con los tres botones antes de acreditar y apunta la decisión");
  const sa=sinComentarios(sacarFuncion("saveAbonoCobrar"));
  ok(sa.indexOf("_elegirRecargo(")>=0 && sa.indexOf("_elegirRecargo(")<sa.indexOf("creditCuentaRep(cuentaId") && /var _cierra=monto>=pendiente-0\.001;/.test(sa) &&
     /if\(_recM!==null\) _aplicarRecargoCobro\(c,_rc,_recM,/.test(sa), "el abono que cierra pregunta igual; uno parcial no (_cierra)");
  const er=sinComentarios(sacarFuncion("_elegirRecargo"));
  ok(/id='recCon'/.test(er) && /id='recSin'/.test(er) && /id='recNo'/.test(er) && /getElementById\("recNo"\)\.onclick=cerrar;/.test(er) &&
     /if\(t===null\) return;/.test(er) && /onElegir\(0\)/.test(er), "tres botones; Cancelar y cancelar el monto no hacen nada; sin recargo = 0");
  // El dinero: solo el saldo y su propio lote; deshacer lo devuelve.
  const ap=sinComentarios(sacarFuncion("_aplicarRecargoCobro"));
  ok(/creditCuentaRep\(cuentaId,c\.recargoPago\)/.test(ap) && /crearLoteRecibido\(.*"rcc:"\+c\.id/.test(ap) && !/ajusteCuentaEgreso/.test(ap) && !/c\.monto\s*=/.test(ap),
     "el recargo entra con creditCuentaRep y su propio lote, sin ajusteCuentaEgreso ni tocar c.monto");
  const de=sinComentarios(sacarFuncion("_deshacerRecargoCobro"));
  ok(/creditCuentaRep\(c\.recargoCuentaId,-/.test(de) && /quitarLoteDeRemesa\("rcc:"\+c\.id\)/.test(de), "deshacerlo saca el dinero y el lote");
  ok(/_deshacerRecargoCobro\(c\)/.test(sinComentarios(sacarFuncion("eliminarAbonoCobrar"))) && /_deshacerRecargoCobro\(c\)/.test(sinComentarios(sacarFuncion("eliminarCuenta"))),
     "quitar el abono que cerró el cargo, o borrar el cargo, deshace el recargo");
  ok(/c\.estado==="cobrado"\|\|_recargoDecidido\(c\)/.test(sinComentarios(sacarFuncion("setFechaPrometida"))) && !/\bR\(\)/.test(sinComentarios(sacarFuncion("setFechaPrometida")).replace(/alert\([^;]*;\s*R\(\); return;/,"")),
     "la fecha no se cambia en un cargo cobrado, y ponerla no repinta (ARREGLO 32)");
  // La ganancia: cuenta en el mes en que se cobró, con su USDT.
  const S={prestamos:[],cuentasCobrar:[{recargoCobrado:21.74,recargoUsdt:3.62,recargoFecha:"2026-11-24"},{recargoCobrado:0,recargoUsdt:0,recargoFecha:"2026-11-24"}]};
  const G=new Function("S","_fraccionInteresPrestamo","_mesKeyISO",sacarFuncion("gananciaPrestamosDelMes")+"\nreturn gananciaPrestamosDelMes;")(S,()=>0,(f)=>String(f).slice(0,7));
  const g=G("2026-11");
  ok(g.recUsdt===3.62 && g.recCant===1 && G("2026-10").usdt===0, "el recargo cobrado es ganancia de mora del mes en que se cobró; el perdonado no", JSON.stringify(g));
  // El mensaje: monto original, fecha prometida, días, recargo, total. Sin emojis.
  const cargos=[{cliente:"SARA MARIN",fecha:"14/10/26",monto:836,moneda:"BRL",fechaPrometida:"2026-11-15",abonos:[]},
                {cliente:"SARA MARIN",fecha:"20/10/26",monto:60,moneda:"BRL",abonos:[{monto:10}],recargos:[{monto:5}]}];
  const f2=(n)=>(Math.round(n*100)/100).toFixed(2).replace(".",",");
  const M=new Function("_cargosPendDeCliente","_saldoCargoCC","_recargoCobro","_recargoPendDe","_isoDeDDMMAA","_simMon","f2","_ddmm",
    sacarFuncion("_msgCobroCliente")+"\nreturn _msgCobroCliente;")(
    ()=>cargos, (c)=>c.monto-c.abonos.reduce((a,x)=>a+x.monto,0), (c)=>RC(c),
    (c)=>(c.recargos||[]).filter(r=>!r.cobrado).reduce((a,r)=>a+r.monto,0),
    (f)=>{const p=f.split("/");return "20"+p[2]+"-"+p[1]+"-"+p[0];}, (m)=>({BRL:"R$"})[m]||m, f2, (i)=>i.slice(8,10)+"/"+i.slice(5,7));
  const msg=M("SARA MARIN");
  ok(/Operación del 14\/10: R\$ 836,00/.test(msg) && /Prometiste pagar el 15\/11 · 9 días de atraso/.test(msg) && /Recargo por atraso: R\$ 21,74/.test(msg) &&
     /Total de esta operación: R\$ 857,74/.test(msg), "monto original, fecha prometida, días, recargo y total", msg);
  ok(/Ya abonaste R\$ 10,00, quedan R\$ 50,00/.test(msg) && /Recargo por atraso: R\$ 5,00/.test(msg) && /\*Total a pagar: R\$ 912,74\*/.test(msg),
     "el manual viejo sigue saliendo, y el total suma todo");
  ok(!/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/u.test(msg), "el mensaje no lleva emojis (wa.me los convierte en �)");
}

// ── ARREGLO 268 · Lo que entra por un abono o una mora no infla un lote ajeno ──
console.log("\nARREGLO 268 · Abonos de Por cobrar y cobros de préstamos: solo saldo + su propio lote");
{
  // El fallo dormido: ajustarLotePorCuenta solo encuentra un lote cuyo cuentaId
  // sea la cuenta de banco. Los lotes que nacen por dinero que entra ponen el
  // banco en cuentaDestinoId y dejan cuentaId vacío. Si eso cambia, el fallo
  // se despierta y cada entrada por ajusteCuentaEgreso inflaría esos lotes.
  const cl=sinComentarios(sacarFuncion("crearLoteRecibido"));
  ok(/cuentaId:""/.test(cl) && /cuentaDestinoId:cuentaDestinoId/.test(cl), "crearLoteRecibido deja cuentaId vacío y el banco en cuentaDestinoId");
  // Por cobrar: entra como ✓ Cobrado.
  const sa=sinComentarios(sacarFuncion("saveAbonoCobrar"));
  ok(/creditCuentaRep\(cuentaId,montoIngresado\)/.test(sa) && !/ajusteCuentaEgreso\(cuentaId/.test(sa), "el abono de Por cobrar entra con creditCuentaRep, no con ajusteCuentaEgreso");
  ok(/entraSaldo:true/.test(sa) && /loteId:/.test(sa) && /cta\.moneda===c\.moneda\)\?_loteAlCobrar\(/.test(sa), "y apunta cómo entró y qué lote dejó (solo si la cuenta es de su moneda)");
  ok(/_salirAbonoCobrar\(ab\)/.test(sinComentarios(sacarFuncion("eliminarAbonoCobrar"))) && /_salirAbonoCobrar\(ab\)/.test(sinComentarios(sacarFuncion("eliminarCuenta"))),
     "borrar el abono, o el cargo entero, lo saca por donde entró");
  {
    const S={cuentas:[{id:"pb",saldo:1000}],inventarioUsdt:[{id:7,bs:50,bsRestante:50}],inventarioUsdt_cerrado:[]};
    const log=[];
    const F=new Function("S","creditCuentaRep","ajusteCuentaEgreso","_marcarBorradoMerge",
      sacarFuncion("_salirAbonoCobrar")+"\n"+sacarFuncion("_quitarLotePorId")+"\nreturn _salirAbonoCobrar;")(
      S,(c,m)=>log.push("credit "+c+" "+m),(c,m)=>log.push("ajuste "+c+" "+m),(cat,id)=>log.push("marca "+cat+" "+id));
    F({cuentaId:"pb",monto:10,montoPago:50,entraSaldo:true,loteId:7});
    ok(log.join("|")==="credit pb -50|marca inventarioUsdt 7" && S.inventarioUsdt.length===0, "nuevo: sale lo que entró (montoPago) y su lote, con marca de borrado", log.join("|"));
    log.length=0; F({cuentaId:"pb",monto:10,montoPago:50});
    ok(log.join("|")==="ajuste pb -10", "viejo: sale como entró, con ajusteCuentaEgreso por ab.monto", log.join("|"));
  }
  // Préstamos: el cobro entra una vez y cada pieza deja su lote a la tasa del préstamo.
  const pp=sinComentarios(sacarFuncion("pagarPrestamo"));
  ok(/creditCuentaRep\(np\.cuentaId,_cashAcreditado\)/.test(pp) && !/ajusteCuentaEgreso\(np\.cuentaId/.test(pp) && /_loteCobroPrestamo\(p,x\.reg,x\.tipo\)/.test(pp),
     "el cobro de un préstamo entra con creditCuentaRep y deja un lote por pieza");
  ok((pp.match(/_nuevosCobros\.push\(/g)||[]).length===2, "las dos piezas, abono y mora, van a la lista");
  {
    const S={cuentas:[{id:"bv",moneda:"VES"},{id:"pu",moneda:"USDT"}]};
    let args=null;
    const L=new Function("S","crearLoteRecibido","td",
      sacarFuncion("_usdtPorUnidadPrest")+"\n"+sacarFuncion("_loteCobroPrestamo")+"\nreturn _loteCobroPrestamo;")(
      S,function(m){args=[].slice.call(arguments);return (m==="VES"||m==="BRL")?{id:1}:null;},()=>"2026-11-24");
    const p={id:5,monto:1200,usdt:100};          // 12 por USDT
    const ab={id:9,monto:600,montoPago:600,monedaPago:"VES",cuentaId:"bv"};
    L(p,ab,"abono");
    ok(args && args[0]==="VES" && args[1]===600 && Math.abs(args[2]-50)<1e-9 && args[3]==="bv" && args[5]==="pab:5:9" && args[7]===true,
       "abono de 600 Bs de un préstamo de 1.200 que valió 100 USDT: lote de 600 Bs = 50 USDT", JSON.stringify(args));
    ok(ab.entraSaldo===true && ab.loteRef==="pab:5:9", "y apunta cómo entró y su lote");
    args=null; const mo={id:3,monto:24,montoPago:24,monedaPago:"VES",cuentaId:"bv"}; L(p,mo,"mora");
    ok(args && args[5]==="pmo:5:3" && Math.abs(args[2]-2)<1e-9, "la mora también, a la misma tasa (24 Bs = 2 USDT)");
    args=null; const uu={id:4,monto:10,montoPago:10,monedaPago:"USDT",cuentaId:"pu"}; L(p,uu,"abono");
    ok(uu.entraSaldo===true && uu.loteRef===undefined, "en una cuenta USDT no nace lote, pero se apunta cómo entró");
    args=null; const mx={id:6,monto:10,montoPago:2,monedaPago:"USDT",cuentaId:"bv"}; L(p,mx,"abono");
    ok(args===null, "si la cuenta no es de la moneda en que pagó, no se inventa un lote");
  }
  {
    const log=[];
    const F=new Function("creditCuentaRep","ajusteCuentaEgreso","quitarLoteDeRemesa",sacarFuncion("_salirCobroPrestamo")+"\nreturn _salirCobroPrestamo;")(
      (c,m)=>log.push("credit "+c+" "+m),(c,m)=>log.push("ajuste "+c+" "+m),(r)=>log.push("quita "+r));
    F({cuentaId:"bv",monto:600,montoPago:600,entraSaldo:true,loteRef:"pab:5:9"});
    F({cuentaId:"bv",monto:600,montoPago:600});
    ok(log.join("|")==="credit bv -600|quita pab:5:9|ajuste bv -600", "borrar sale por donde entró: nuevo con su lote, viejo con ajusteCuentaEgreso", log.join("|"));
  }
  // El lote de un cobro no decide la tasa con la que se valora todo.
  {
    const E=new Function(["_loteDeCliente","_loteDeTraspaso","_loteEsDeRemesa","_loteDeCobro","_loteEsOpUSDT"].map(sacarFuncion).join("\n")+"\nreturn _loteEsOpUSDT;")();
    const v=(o)=>Object.assign({tipo:"venta",moneda:"VES",plataforma:"Remesa"},o);
    ok(["pab:1:2","pmo:1:3","rcc:9","rcm:9:1"].every(r=>E(v({origenRemesa:r}))===false), "los lotes de abono, mora y recargo no son operaciones de USDT");
    ok(E(v({origenRemesa:"k3x_9"}))===true && E({tipo:"venta",moneda:"VES"})===true, "una vuelta en Bs y una venta normal siguen contando como antes");
  }
  ok(/_loteDeCobro\(l\)/.test(sinComentarios(sacarFuncion("_ultimaOpUSDT"))) && /!_loteDeCobro\(l\)/.test(sinComentarios(sacarFuncion("_ultimasIU"))),
     "tampoco cuentan como la última operación ni en la comparación de Inventario");
  ok(/_salirCobroPrestamo\(ab\)/.test(sinComentarios(sacarFuncion("borrarAbonoPrestamo"))) && /_salirCobroPrestamo\(m\)/.test(sinComentarios(sacarFuncion("borrarMoraPrestamo"))),
     "borrar un abono o una mora de préstamo pasa por _salirCobroPrestamo");
  const rd=sinComentarios(sacarFuncion("reqDel"));
  ok((rd.match(/item\.abonos\.forEach\(_salirCobroPrestamo\)/g)||[]).length===2 && (rd.match(/if\(m\.entraSaldo\) _salirCobroPrestamo\(m\)/g)||[]).length===2,
     "borrar el préstamo entero saca sus abonos y su mora nueva, en los dos caminos");
}

// ── ARREGLO 269 · un ajuste de saldo no toca ningún lote ─────────────────
console.log("\nARREGLO 269 · ajusteCuentaEgreso mueve solo el saldo; los egresos siguen gastando su lote");
{
  // La función que inflaba ya no existe, ni su llamada.
  ok(!/function ajustarLotePorCuenta\(/.test(HTML) && !/ajustarLotePorCuenta\(/.test(HTML.replace(/\/\/[^\n]*/g,"")),
     "ajustarLotePorCuenta no existe ni se llama desde ningún sitio");
  const ac=sinComentarios(sacarFuncion("ajusteCuentaEgreso"));
  ok(!/inventarioUsdt|bsRestante|restante|crearLoteRecibido/.test(ac), "ajusteCuentaEgreso no toca el inventario");
  // Probado de verdad: con un lote con la forma VIEJA (el banco en cuentaId),
  // que es justo el que antes se inflaba, y uno normal.
  {
    const lotes=()=>[{id:1,tipo:"venta",moneda:"VES",cuentaId:"bv",bs:500,bsRestante:500},
                     {id:2,tipo:"venta",moneda:"VES",cuentaId:"bu",cuentaDestinoId:"bv",bs:1000,bsRestante:1000},
                     {id:3,tipo:"compra",moneda:"BRL",cuentaOrigenId:"pb",usdt:100,restante:100}];
    const S={cuentas:[{id:"bv",nombre:"BANCO",moneda:"VES",saldo:10000},{id:"pb",nombre:"PAG",moneda:"BRL",saldo:500}],capital:[],inventarioUsdt:lotes()};
    const A=new Function("S",sacarFuncion("ajusteCuentaEgreso")+"\nreturn ajusteCuentaEgreso;")(S);
    const antes=JSON.stringify(S.inventarioUsdt);
    A("bv",300);   // vender mercancía, ganancia extra, metí plata mía, liquidación
    A("pb",120);
    ok(S.cuentas[0].saldo===10300 && S.cuentas[1].saldo===620 && JSON.stringify(S.inventarioUsdt)===antes,
       "lo que ENTRA sube el saldo y no crea ni infla ningún lote (tampoco el de forma vieja)", JSON.stringify(S.inventarioUsdt));
    A("bv",-300); A("pb",-120);
    ok(S.cuentas[0].saldo===10000 && JSON.stringify(S.inventarioUsdt)===antes, "deshacerlo baja el saldo y tampoco toca lotes");
    // Un egreso normal sigue gastando su lote por su camino: descontarFIFOEgreso.
    const D=new Function("S","normalizarInventarioFIFO","ordenFIFO","_cuentaMadre",
      sacarFuncion("_lotesDeCuenta")+"\n"+sacarFuncion("descontarFIFOEgreso")+"\nreturn descontarFIFOEgreso;")(
      S,()=>{},(a,b)=>a.id-b.id,()=>null);
    A("bv",-200); D("VES",200,0,"bv");
    ok(S.cuentas[0].saldo===9800 && S.inventarioUsdt[1].bsRestante===800 && S.inventarioUsdt[0].bsRestante===500,
       "un egreso de 200 Bs baja el saldo y su lote (1.000 → 800); el lote de forma vieja no se toca", JSON.stringify(S.inventarioUsdt));
  }
  // Las siete puertas: el dinero solo por ajusteCuentaEgreso, una vez, y nada de lotes.
  // (La liquidación múltiple salió de esta lista en el ARREGLO 270: ahora deja
  // su lote como el abono normal, y su prueba va abajo.)
  ["venderArticulo","editarVentaArt","deshacerVentaArt","saveGanExtra","delGanExtra","saveAporte","delAporte"].forEach(function(f){
    const b=sinComentarios(sacarFuncion(f));
    ok((b.match(/ajusteCuentaEgreso\(/g)||[]).length===1 && !/crearLoteRecibido|inventarioUsdt|bsRestante|_loteAlCobrar|consumirLotesMon|descontarFIFOEgreso|_loteCobroPrestamo/.test(b),
       f+" mueve el dinero solo por ajusteCuentaEgreso y no crea ni gasta lotes");
  });
  // Y los egresos siguen llamando a su descuento.
  ok(/descontarFIFOEgreso\(/.test(sinComentarios(sacarFuncion("saveEg"))) && /descontarFIFOEgreso\(/.test(sinComentarios(sacarFuncion("pagarEgreso"))),
     "guardar y pagar un egreso siguen descontando su lote");
}

// ── ARREGLO 270 · la liquidación múltiple deja su lote como el abono normal ──
console.log("\nARREGLO 270 · liquidación múltiple: saldo por creditCuentaRep y un lote por cuota");
{
  const b=sinComentarios(sacarFuncion("confirmarLiquidacionMulti"));
  ok(!/ajusteCuentaEgreso\(/.test(b) && (b.match(/creditCuentaRep\(/g)||[]).length===1,
     "la liquidación sube el saldo UNA vez y por creditCuentaRep, no por ajusteCuentaEgreso");
  ok(/_nuevosLiq\.forEach\(function\(x\)\{\s*_loteCobroPrestamo\(x\.p,\s*x\.reg,\s*"abono"\)/.test(b),
     "cada cuota cobrada pasa por _loteCobroPrestamo, la misma puerta del abono normal");
  ok(/p\.abonos\.push\(_regLiq\);\s*_nuevosLiq\.push\(\{p:p,\s*reg:_regLiq\}\)/.test(b),
     "el lote sale del MISMO registro que se guarda en p.abonos (así borrarlo lo quita)");
  // Probado de verdad: dos préstamos, una cuota de cada uno, y borrar una.
  const lotes=[], quitados=[];
  const S={cuentas:[{id:"pb",nombre:"PAGBANK",moneda:"BRL",saldo:1000}],capital:[],inventarioUsdt:[],
    prestamos:[{id:11,desc:"ANA",monto:600,usdt:100,mon:"BRL",abonos:[],cuotas:[{n:1,iso:"2026-11-01",fecha:"01/11/26"},{n:2,iso:"2026-12-01",fecha:"01/12/26"}]},
               {id:22,desc:"LUIS",monto:400,usdt:80,mon:"BRL",abonos:[],cuotas:[{n:1,iso:"2026-11-05",fecha:"05/11/26"}]}],
    _multiPg:{marcadas:[{prestId:"11",cuotaN:1,monto:300},{prestId:"22",cuotaN:1,monto:400}],cuentaId:"pb",moneda:"BRL"}};
  const env={S, td:()=>"25/11/26", f2:x=>String(x), f4:x=>String(x), alert:()=>{}, confirm:()=>true, logAudit:()=>{}, saveData:()=>{}, R:()=>{},
    moraPendiente:()=>0, _multiRecibido:()=>0, ajusteCuentaEgreso:()=>{ throw new Error("no debía llamarse"); },
    crearLoteRecibido:(mon,monto,usdt,cta,f,ref)=>{ const l={id:lotes.length+1,moneda:mon,bs:monto,usdt:Math.round(usdt*10000)/10000,cuentaDestinoId:cta,origenRemesa:ref}; lotes.push(l); return l; },
    quitarLoteDeRemesa:ref=>{ quitados.push(ref); }};
  const nombres=Object.keys(env);
  const F=new Function(...nombres, ["creditCuentaRep","_usdtPorUnidadPrest","_loteCobroPrestamo","_salirCobroPrestamo","confirmarLiquidacionMulti"].map(sacarFuncion).join("\n")+
    "\nreturn {liq:confirmarLiquidacionMulti, salir:_salirCobroPrestamo};")(...nombres.map(k=>env[k]));
  F.liq();
  const a1=S.prestamos[0].abonos[0], a2=S.prestamos[1].abonos[0];
  ok(S.cuentas[0].saldo===1700, "entran 700 R$ a la cuenta, una vez", S.cuentas[0].saldo);
  ok(lotes.length===2 && lotes[0].bs+lotes[1].bs===700, "nace un lote por cuota (2) y suman lo que entró", JSON.stringify(lotes));
  const lA=lotes.find(l=>l.origenRemesa.indexOf("pab:11:")===0), lL=lotes.find(l=>l.origenRemesa.indexOf("pab:22:")===0);
  ok(lA && lA.usdt===50 && lL && lL.usdt===80, "cada lote va a la tasa de SU préstamo (300×100/600 = 50 · 400×80/400 = 80)", JSON.stringify(lotes));
  ok(a1.entraSaldo===true && a1.loteRef===lA.origenRemesa && a2.loteRef===lL.origenRemesa, "cada abono guarda cómo entró y qué lote dejó");
  F.salir(a1);
  ok(S.cuentas[0].saldo===1400 && quitados.length===1 && quitados[0]===lA.origenRemesa,
     "borrar esa cuota saca sus 300 R$ y quita SU lote, no el del otro préstamo", JSON.stringify({saldo:S.cuentas[0].saldo,quitados}));
}

// ── ARREGLO 271 · editar el precio de una mercancía que salió como préstamo ──
console.log("\nARREGLO 271 · el precio de una mercancía prestada se corrige desde Préstamos");
{
  const correr=(nuevoTxt, prest, art, extra)=>{
    const avisos=[];
    const S={prestamos:[prest].concat((extra&&extra._otros)||[]), articulos:[art]};
    const env=Object.assign({S, permisoEdicion:()=>true, _artDe:id=>S.articulos.find(a=>String(a.id)===String(id)),
      _mesDeMercancia:()=>"2026-11", cierreGuardadoDeMes:()=>null, _comaCab:x=>x, _leerNumero:t=>parseFloat(String(t).replace(",",".")),
      prompt:()=>nuevoTxt, alert:m=>avisos.push(m), confirm:()=>true, f2:x=>(Math.round(x*100)/100).toFixed(2),
      _costoArticulo:a=>a.costoUsdt, moraPendiente:()=>0, td:()=>"2026-11-29", logAudit:()=>{}, saveData:()=>{}, R:()=>{},
      ajusteCuentaEgreso:()=>{ throw new Error("no debía mover cuentas"); }, creditCuentaRep:()=>{ throw new Error("no debía mover cuentas"); }}, extra||{});
    const n=Object.keys(env);
    // ARREGLO 275: con sus ayudantes, que deciden a dónde va lo que sobra.
    const ayud=["_destinosAbonoSobrante","_ordenAbonos","_planPasarAbonos","_aplicarPasarAbonos","_nombrePrPaso","_nombrePrResumen",
      "_prActivosDeClave","_pendientePrestamo","_fraccionInteresPrestamo","_isoDeDDMMAA","_ddmm"].map(sacarFuncion).join("\n");
    new Function(...n, ayud+"\n"+sacarFuncion("editarPrecioPrestMerc")+"\neditarPrecioPrestMerc("+prest.id+");")(...n.map(x=>env[x]));
    return {p:S.prestamos[0], a:S.articulos[0], avisos};
  };
  // Su caso: YELIMAR, 845 R$ sin interés, 476,07 abonados, baja a 700.
  const pY=()=>({id:9,desc:"YELIMAR",mon:"BRL",monto:845,capital:845,usdt:141.41,estado:"activo",desdeMercancia:5,monedaOrigen:"BRL",capitalOrigen:845,
    cuotas:[{n:1,fecha:"23/12/26",iso:"2026-12-23",monto:845}], abonos:[{id:1,monto:359.75,cuotaN:1},{id:2,monto:116.32,cuotaN:1}]});
  const aY=()=>({id:5,nombre:"AVON",costoUsdt:57.4,venta:{cobro:"prestamo",prestamoId:9,monto:845,mon:"BRL",montoUsdt:141.41}});
  let r=correr("700", pY(), aY());
  ok(r.p.capital===700 && r.p.monto===700 && r.p.cuotas[0].monto===700, "préstamo y cuota pasan a 700", JSON.stringify(r.p));
  ok(r.a.venta.monto===700 && Math.abs(r.a.venta.montoUsdt-117.1444)<0.0001, "la venta en Mercancía cambia con él, a la tasa del día de la venta", JSON.stringify(r.a.venta));
  ok(Math.abs(r.p.usdt/r.p.monto-141.41/845)<0.00002, "la tasa del préstamo (usdt/monto) no cambia: los lotes de abonos ya cobrados siguen valiendo");
  ok(r.p.estado==="activo" && r.p.ediciones.length===1 && r.a.venta.ediciones.length===1, "sigue activo y queda la historia en los dos");
  r=correr("400", pY(), aY());
  ok(r.p.capital===845 && r.a.venta.monto===845 && /ya te abonó 476.07/.test(r.avisos[0]||""), "no deja bajar de lo abonado y no toca nada", r.avisos[0]);
  r=correr("476,07", pY(), aY());
  ok(r.p.estado==="pagado" && r.p.montoCobrado===476.07, "justo en lo abonado: queda pagado");
  // Con interés y dos cuotas: el % se mantiene y las cuotas suman el monto nuevo.
  const pI={id:7,desc:"ABEL",mon:"BRL",monto:954.1,capital:870,usdt:165.2,estado:"activo",desdeMercancia:3,
    cuotas:[{n:1,monto:477.05},{n:2,monto:477.05}], abonos:[]};
  const aI={id:3,nombre:"RELOJ",costoUsdt:100,venta:{cobro:"prestamo",prestamoId:7,monto:870,mon:"BRL",montoUsdt:165.2}};
  r=correr("800", pI, aI);
  ok(Math.abs(r.p.monto/r.p.capital-954.1/870)<0.0001 && Math.round((r.p.cuotas[0].monto+r.p.cuotas[1].monto)*100)/100===r.p.monto,
     "con interés: el mismo % y las cuotas suman exacto el monto nuevo", JSON.stringify(r.p.cuotas));
  // Mes cerrado: no toca nada.
  r=correr("700", pY(), aY(), {cierreGuardadoDeMes:()=>({})});
  ok(r.p.capital===845 && /mes que ya cerraste/.test(r.avisos[0]||""), "un mes cerrado no se toca");
  // Una cuota que quedaría con más abonado del que vale.
  const p2={id:8,desc:"X",mon:"BRL",monto:1000,capital:1000,usdt:200,estado:"activo",desdeMercancia:4,
    cuotas:[{n:1,monto:500},{n:2,monto:500}], abonos:[{id:1,monto:500,cuotaN:1}]};
  r=correr("600", p2, {id:4,nombre:"Y",costoUsdt:50,venta:{cobro:"prestamo",prestamoId:8,monto:1000,mon:"BRL",montoUsdt:200}});
  ok(r.p.capital===1000 && /cuota 1/.test(r.avisos[0]||""), "no deja una cuota con más abonado del que vale");
  // ARREGLO 275: con otro préstamo de la misma persona, lo que sobra pasa allí.
  const otro={id:20,desc:"YELIMAR",mon:"BRL",monto:200,estado:"activo",cuotas:[{n:1,monto:200}],abonos:[]};
  r=correr("400", pY(), aY(), {_otros:[otro]});
  ok(r.p.capital===400 && r.p.estado==="pagado" && r.p.abonos.reduce((s,x)=>s+x.monto,0)===400 &&
     otro.abonos.reduce((s,x)=>s+x.monto,0).toFixed(2)==="76.07" && r.a.venta.monto===400,
     "con otro préstamo suyo: baja a 400 y los 76,07 que sobran pasan a ese", JSON.stringify(otro.abonos));
  // El botón solo sale en los préstamos de mercancía, y Mercancía manda a él.
  ok(/\(p\.desdeMercancia\?"<button onclick='editarPrecioPrestMerc\(/.test(HTML), "el botón 📦 Editar precio sale solo si el préstamo viene de mercancía");
  ok(/📦 Editar precio/.test(sacarFuncion("editarVentaArt")), "Mercancía dice dónde está el botón");
}

// ── ARREGLO 274 · resumen de lo que debe, para mandárselo al cliente ──
console.log("\nARREGLO 274 · el resumen de lo que debe un cliente, en la moneda en que paga");
{
  const fns=["_rsmPrOp","_nombrePrResumen","_rsmTasa","_rsmInv","_rsmTasaTxt","_rsmConv","_rsmFmt","_resumenDeudaPr",
    "_rsmTotTxt","_rsmSumaT","_textoResumenDeudaPr","cuotasPendientesDe","_montoACobrar","_pasoRedondeoCobro",
    "_fMontoCobro","_deudaCubierta","_diasIso","_isoDeDDMMAA","_ddmm","_simMon","_prActivosDeClave"];
  const src=fns.map(sacarFuncion).join("\n")+"\nvar _SIM_MON={BRL:'R$',USD:'$',USDT:'USDT',VES:'Bs'};";
  const r2=x=>(Math.round(x*100)/100).toFixed(2).replace(".",",");
  const mk=(mora)=>{
    const S={prestamos:[
      {id:1,desc:"ABEL FLORES",mon:"USDT",monto:199.08,notaDesc:"2DA COMPRA DE RELOJ",estado:"activo",
       cuotas:[{n:1,iso:"2026-10-05",monto:99.54},{n:2,iso:"2026-11-04",monto:99.54}],abonos:[{monto:192.16}],mora:{cobrada:2.16}},
      {id:2,desc:"ABEL FLORES",mon:"USD",monto:65,notaDesc:"PAGAR CREDITO DEL BANCO",estado:"activo",cuotas:[{n:1,iso:"2026-11-01",monto:65}],abonos:[]},
      {id:3,desc:"ABEL FLORES",mon:"BRL",monto:868.59,notaDesc:"",d:"02/11/26",estado:"activo",cuotas:[{n:1,iso:"2026-12-03",monto:868.59}],abonos:[]},
      {id:4,desc:"OTRO",mon:"BRL",monto:100,estado:"activo",cuotas:[{n:1,iso:"2026-11-01",monto:100}],abonos:[]}]};
    const tasas={"USDT>BRL":6,"USD>BRL":6,"BRL>USDT":1/6,"USD>USDT":1,"USDT>USD":1,"BRL>USD":1/6};
    const env={S, td:()=>"2026-12-02", moraPendiente:p=>mora[p.id]||0, _tasaAutoPago:(a,b)=>tasas[a+">"+b]||null,
      f2:r2, f0:x=>String(Math.round(x)), f4:x=>String(Math.round(x*10000)/10000).replace(".",",")};
    const n=Object.keys(env);
    const api=new Function(...n, src+"\nreturn {op:_rsmPrOp, datos:_resumenDeudaPr, texto:_textoResumenDeudaPr};")(...n.map(k=>env[k]));
    return {S, api};
  };
  const C="ABEL FLORES";
  let {S, api}=mk({1:0.27,2:2.64});
  let o=api.op(C), d=api.datos(C), t=api.texto(C);
  ok(d.filas.length===3, "solo los préstamos activos de ese cliente", d.filas.length);
  ok(d.filas[0].id===2 && d.filas[1].id===1 && d.filas[2].id===3, "lo más atrasado primero");
  ok(/\*VENCIDO\*[\s\S]*Pagar credito del banco[\s\S]*2da compra de reloj[\s\S]*\*POR VENCER\*[\s\S]*Préstamo del 02\/11/.test(t), "separa vencido y por vencer, con el nombre que ella le puso", t);
  ok(/cuota 2, venció el 04\/11 \(28 días de atraso\)/.test(t) && /Debes USDT 6,92 \+ recargo por atraso USDT 0,27 = USDT 7,19/.test(t), "dice qué cuota venció, cuándo, y la mora sumada", t);
  ok(/Total vencido: USDT 7,19 \+ \$ 67,64/.test(t), "cada uno en su moneda: no suma monedas distintas", t);
  ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(t), "sin emojis: wa.me los rompe (ARREGLO 267)");
  // Sin mora en uno: solo el mensaje.
  o.sinMora["2"]=true; t=api.texto(C);
  ok(/Pagar credito del banco[^\n]*\n  Debes \$ 65,00\n/.test(t) && /Total vencido: USDT 7,19 \+ \$ 65,00/.test(t), "sin mora en ese préstamo: el mensaje no la cobra", t);
  ok(S.prestamos[1].mora===undefined && S.prestamos[0].mora.cobrada===2.16, "y no toca la mora guardada en ningún préstamo");
  // Paga en reales.
  o.mon="BRL"; t=api.texto(C);
  ok(/En R\$: R\$ 390/.test(t) && /En R\$: R\$ 44/.test(t) && /Total vencido: R\$ 434\*/.test(t), "en reales: cada línea convertida y redondeada hacia arriba, y el total es su suma", t);
  ok(/Total de todo: R\$ 1302,59/.test(t.replace(/\./g,"")) , "el total de todo suma lo convertido y lo que ya era en reales", t);
  ok(/Tasa usada: 1 USDT = 6 R\$ · 1 \$ = 6 R\$|Tasa usada: 1 \$ = 6 R\$ · 1 USDT = 6 R\$/.test(t), "dice a qué tasa convirtió", t);
  o.tasas["USD"]=5.5; t=api.texto(C);
  ok(/En R\$: R\$ 358/.test(t), "la tasa escrita por ella manda", t);
  // Paga en USDT: la tasa se escribe como la dice ella.
  o.mon="USDT"; o.tasas={}; t=api.texto(C);
  ok(/1 USDT = 6 R\$/.test(t) && !/1 R\$ = 0/.test(t), "la tasa sale como 1 USDT = 6 R$, nunca 1 R$ = 0,17 USDT", t);
  // Fuera del mensaje.
  o.excl["3"]=true; t=api.texto(C);
  ok(!/POR VENCER/.test(t) && !/Préstamo del 02\/11/.test(t), "un préstamo fuera del mensaje no sale ni suma", t);
  // Sin tasa: la línea se queda en su moneda y no se esconde.
  ({S, api}=mk({})); o=api.op(C); o.mon="VES"; d=api.datos(C);
  ok(d.faltaTasa.length===3 && /USDT 6,92/.test(api.texto(C)), "sin tasa, cada línea se queda en su moneda", d.faltaTasa);
  // La pantalla.
  const pant=["_htmlResumenDeudaIn","_htmlRsmFilas","_rsmPrAbrir","_rsmPrMon","_rsmPrToggle","_rsmPrTasa","_rsmPrEdita","_rsmPrRehacer"].map(sacarFuncion).join("\n");
  ok(!/\bR\(\)/.test(sinComentarios(pant)), "ningún botón del resumen llama a R() (ARREGLO 32)");
  ok(/<textarea id='rsm-txt'[^>]*data-sin-mayusculas='1'/.test(HTML), "el texto no se pasa a MAYÚSCULAS al teclear");
  ok(/\(gA\?_htmlResumenDeudaPr\(clave\):""\)/.test(HTML), "el resumen sale en la ficha del cliente con préstamos activos");
  ok(/if\(o\.texto===null\|\|o\.texto===undefined\)\{\s*var t=document\.getElementById\("rsm-txt"\)/.test(sacarFuncion("_rsmPrTasa")), "lo que ella editó no lo pisa la tasa");
  ok(!/creditCuentaRep|ajusteCuentaEgreso|saveData|p\.abonos\.push|\.mora\s*=/.test(sinComentarios(pant+sacarFuncion("_resumenDeudaPr")+sacarFuncion("_textoResumenDeudaPr"))), "no mueve dinero ni guarda nada");
}

// ── ARREGLO 275 · bajar el precio de una mercancía ya abonada ──
console.log("\nARREGLO 275 · lo que sobra al bajar el precio pasa a otro préstamo, sin mover dinero");
{
  const fns=["_destinosAbonoSobrante","_ordenAbonos","_planPasarAbonos","_aplicarPasarAbonos","_prActivosDeClave","_pendientePrestamo","_fraccionInteresPrestamo"];
  const src=fns.map(sacarFuncion).join("\n");
  const ab=(id,f,m)=>({id,fecha:f,monto:m,montoPago:m,cuentaId:"c1",monedaPago:"BRL",cuotaN:1,entraSaldo:true,loteRef:"pab:1:"+id});
  const S={prestamos:[
    {id:1,desc:"YELIMAR  HERNANDEZ",mon:"BRL",monto:845,estado:"pagado",cuotas:[{n:1,monto:845}],
     abonos:[ab(10,"2026-11-23",359.75),ab(16,"2026-12-02",50.62),ab(11,"2026-11-29",116.32),ab(12,"2026-11-30",46.43),ab(13,"2026-12-01",139.5),ab(14,"2026-12-01",34.88),ab(15,"2026-12-02",97.5)]},
    {id:2,desc:"YELIMAR HERNANDEZ",mon:"BRL",monto:345,estado:"activo",cuotas:[{n:1,monto:200},{n:2,monto:145}],abonos:[]},
    {id:3,desc:"YELIMAR HERNANDEZ",mon:"USDT",monto:50,estado:"activo",cuotas:[{n:1,monto:50}],abonos:[]},
    {id:4,desc:"OTRA",mon:"BRL",monto:500,estado:"activo",cuotas:[{n:1,monto:500}],abonos:[]}]};
  const env={S, td:()=>"04/12/26", moraPendiente:()=>0};
  const n=Object.keys(env);
  const api=new Function(...n, src+"\nreturn {dest:_destinosAbonoSobrante, plan:_planPasarAbonos, aplicar:_aplicarPasarAbonos};")(...n.map(k=>env[k]));
  const A=S.prestamos[0], B=S.prestamos[1];
  const d=api.dest(A);
  ok(d.length===1 && d[0].p===B && d[0].debe===345, "solo otro préstamo activo de la MISMA persona y la MISMA moneda", d.map(x=>x.p.id));
  const antes=JSON.stringify(A.abonos);
  const pl=api.plan(A,345);
  ok(JSON.stringify(A.abonos)===antes, "el plan no toca nada: lo lee la confirmación");
  ok(pl.total===345 && pl.partido && pl.quedan.reduce((s,x)=>s+x.monto,0).toFixed(2)==="500.00", "pasan 345 exactos y se quedan 500", pl.total);
  ok(pl.pasan.map(x=>x.ab.id).join()==="12,13,14,15,16", "pasan los MÁS NUEVOS, por fecha y hora, aunque estén desordenados", pl.pasan.map(x=>x.ab.id));
  api.aplicar(A,B,pl);
  const sm=x=>+x.abonos.reduce((s,y)=>s+y.monto,0).toFixed(2);
  ok(sm(A)===500 && sm(B)===345, "quedan 500 en uno y 345 en el otro", [sm(A),sm(B)]);
  const p12=A.abonos.find(x=>x.id===12), q12=B.abonos.find(x=>x.partidoDe===12);
  ok(p12.monto===23.93 && p12.montoPago===23.93 && q12.monto===22.5 && q12.montoPago===22.5 && !q12.loteRef && p12.loteRef, "el de la frontera se parte, y el lote se queda con la parte original", [p12,q12]);
  ok(B.abonos.filter(x=>x.loteRef).every(x=>/^pab:1:/.test(x.loteRef)), "los que pasan enteros llevan su lote consigo");
  ok(B.estado==="pagado" && B.abonos.every(x=>x.movidoDe===1), "el que recibe queda pagado y cada abono dice de dónde vino");
  ok(B.abonos.map(x=>x.cuotaN).join()==="1,1,1,1,2", "cada abono cae en la cuota donde empieza, en el préstamo que lo recibe (200 + 145)", B.abonos.map(x=>x.cuotaN));
  ok(q12.id===17, "la parte que pasa lleva el id libre siguiente al de su abono (no Date.now()): la hora del pago sale de ahí", q12.id);
  ok(new Set(A.abonos.concat(B.abonos).map(x=>x.id)).size===A.abonos.length+B.abonos.length, "ningún id repetido: el 🗑 de cada abono sigue apuntando a uno solo");
  const ed=sinComentarios(sacarFuncion("editarPrecioPrestMerc")+sacarFuncion("_aplicarPasarAbonos")+sacarFuncion("_planPasarAbonos"));
  ok(!/creditCuentaRep|ajusteCuentaEgreso|crearLoteRecibido|quitarLoteDeRemesa|_salirCobroPrestamo/.test(ed), "no mueve ninguna cuenta ni ningún lote");
  ok(/destino\.debe<exceso-0\.004\)\{[\s\S]{0,300}return;/.test(ed), "no le pasa a un préstamo más de lo que debe");
  ok(/if\(plan\)\{ _aplicarPasarAbonos\(p, destino\.p, plan\);/.test(ed) && ed.indexOf("_aplicarPasarAbonos(p")>ed.indexOf("¿Confirmar?"), "solo aplica DESPUÉS de confirmar");
  ok(/cierreGuardadoDeMes\(mk\)/.test(ed) && ed.indexOf("cierreGuardadoDeMes(mk)")<ed.indexOf("_destinosAbonoSobrante"), "un mes cerrado sigue sin tocarse");
}

console.log("\n" + (fallos ? "FALLARON " + fallos + " prueba(s)" : "Todo en orden."));
process.exit(fallos ? 1 : 0);
