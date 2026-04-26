import './components/fudie-checkbox-grid.js';
import './components/fudie-toolbar.js';
import './components/fudie-button.js';

const gridCheckbox = document.querySelector('#grid-checkboxes');
const toolbar = document.querySelector('#barra-herramientas');
const logLista = document.querySelector('#log-lista');

function anadirLog(mensaje) {
  const li = document.createElement('li');
  const hora = new Date().toLocaleTimeString();
  li.textContent = `${hora} - ${mensaje}`;
  logLista.prepend(li);
}

document.addEventListener('checkbox-cambio', (evento) => {
  const seleccionados = evento.detail.seleccionados.map(i => i + 1).join(', ');
  anadirLog(`Checkboxes seleccionados: ${seleccionados || 'ninguno'}`);
});

document.addEventListener('toolbar-accion', (evento) => {
  const { etiqueta, indice } = evento.detail;
  anadirLog(`Toolbar: se hizo clic en "${etiqueta}" (posicion ${indice})`);
});

document.addEventListener('boton-click', (evento) => {
  const { etiqueta } = evento.detail;
  anadirLog(`Boton clickeado: "${etiqueta}"`);
});
