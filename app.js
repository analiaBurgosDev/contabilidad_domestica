const tabs = document.querySelectorAll(".tab-btn");
const sections = document.querySelectorAll(".tab");

tabs.forEach(btn => {
  btn.addEventListener("click", () => {
    tabs.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    sections.forEach(sec => sec.classList.remove("active"));
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// === LocalStorage Helpers ===
const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// === Ingresos ===
const formIngresos = document.getElementById("formIngresos");
const listaIngresos = document.getElementById("listaIngresos");
formIngresos.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = getData("ingresos");
  data.push({
    fecha: fechaIngreso.value,
    concepto: conceptoIngreso.value,
    monto: +montoIngreso.value,
    tipo: tipoIngreso.value
  });
  setData("ingresos", data);
  formIngresos.reset();
  mostrarIngresos();
});

function mostrarIngresos() {
  const data = getData("ingresos");
  listaIngresos.innerHTML = "";
  data.forEach((item, i) => {
    const li = document.createElement("li");
    li.innerHTML = `${item.fecha} - ${item.concepto} (${item.tipo}) <span>$${item.monto}</span>`;
    const btn = document.createElement("button");
    btn.textContent = "✖";
    btn.className = "borrar";
    btn.onclick = () => {
      data.splice(i, 1);
      setData("ingresos", data);
      mostrarIngresos();
    };
    li.appendChild(btn);
    listaIngresos.appendChild(li);
  });
}

// === Gastos ===
const formGastos = document.getElementById("formGastos");
const listaGastos = document.getElementById("listaGastos");
formGastos.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = getData("gastos");
  data.push({
    fecha: fechaGasto.value,
    concepto: conceptoGasto.value,
    monto: +montoGasto.value,
    categoria: categoriaGasto.value
  });
  setData("gastos", data);
  formGastos.reset();
  mostrarGastos();
});

function mostrarGastos() {
  const data = getData("gastos");
  listaGastos.innerHTML = "";
  data.forEach((item, i) => {
    const li = document.createElement("li");
    li.innerHTML = `${item.fecha} - ${item.concepto} (${item.categoria}) <span>$${item.monto}</span>`;
    const btn = document.createElement("button");
    btn.textContent = "✖";
    btn.className = "borrar";
    btn.onclick = () => {
      data.splice(i, 1);
      setData("gastos", data);
      mostrarGastos();
    };
    li.appendChild(btn);
    listaGastos.appendChild(li);
  });
}

// === Resumen ===
const resumenDatos = document.getElementById("resumenDatos");
function mostrarResumen() {
  const ingresos = getData("ingresos");
  const gastos = getData("gastos");

  const totales = {
    ingreso: 0,
    gasto_produccion: 0,
    diezmo: 0,
    alimentos: 0,
    varios: 0,
    cuentas: 0
  };

  ingresos.forEach(i => totales[i.tipo] += i.monto);
  gastos.forEach(g => totales[g.categoria] += g.monto);

  const totalGastos = totales.gasto_produccion + totales.diezmo + totales.alimentos + totales.varios + totales.cuentas;
  const disponible = totales.ingreso - totalGastos;

  resumenDatos.innerHTML = `
    <p>💰 Ingresos: <strong>$${totales.ingreso}</strong></p>
    <p>🏭 Gasto Producción: <strong>$${totales.gasto_produccion}</strong></p>
    <p>⛪ Diezmo: <strong>$${totales.diezmo}</strong></p>
    <p>🥦 Alimentos: <strong>$${totales.alimentos}</strong></p>
    <p>🧾 Varios: <strong>$${totales.varios}</strong></p>
    <p>💡 Cuentas: <strong>$${totales.cuentas}</strong></p>
    <hr/>
    <p>💵 <b>Disponible: $${disponible}</b></p>
  `;
}

document.querySelector("[data-tab='resumen']").addEventListener("click", mostrarResumen);

// === Cerrar mes ===
document.getElementById("cerrarMes").addEventListener("click", () => {
  const mes = new Date().toISOString().slice(0,7);
  const historia = getData("historia");
  historia.push({
    mes,
    ingresos: getData("ingresos"),
    gastos: getData("gastos")
  });
  setData("historia", historia);
  localStorage.removeItem("ingresos");
  localStorage.removeItem("gastos");
  mostrarIngresos();
  mostrarGastos();
  mostrarHistorial();
  alert("📦 Mes cerrado y guardado en el historial.");
});

function mostrarHistorial() {
  const historia = getData("historia");
  const div = document.getElementById("historial");
  div.innerHTML = "<h3>📚 Historial</h3>";
  historia.forEach(item => {
    const p = document.createElement("p");
    p.textContent = `Mes: ${item.mes} — ${item.ingresos.length} ingresos / ${item.gastos.length} gastos`;
    div.appendChild(p);
  });
}

mostrarIngresos();
mostrarGastos();
mostrarHistorial();

// === Service Worker ===
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}
