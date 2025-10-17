import React, { useMemo, useState } from "react";
import { icons } from "lucide-react"; // catálogo de ~1500+ iconos
import { renderToStaticMarkup } from "react-dom/server";

/**
 * Mini clon de “Conversor SVG” orientado a exportar SVGs para Power BI.
 * - Busca iconos (Lucide)
 * - Ajusta color, tamaño y grosor de trazo
 * - Copia como SVG crudo o como data URI (Image URL) para Power BI
 *
 * Despliegue rápido:
 * 1) npx vite@latest svg-lab -- --template react
 * 2) cd svg-lab && npm i lucide-react
 * 3) sustituye App.jsx por este archivo
 * 4) npm run dev (local) / npm run build y súbelo a Netlify
 */

const allIconNames = Object.keys(icons).sort();

function buildSVG({ name, color, size, strokeWidth }) {
  const Cmp = icons[name];
  const jsx = (
    <Cmp color={color} size={size} strokeWidth={strokeWidth} />
  );
  let svg = renderToStaticMarkup(jsx);
  // Quitar atributos innecesarios y forzar fill="none"
  svg = svg
    .replace(/xmlns:xlink="[^"]+"/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/fill="none"/g, "fill=\"none\"")
    .trim();
  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return { svg, dataUri };
}

export default function App() {
  const [query, setQuery] = useState("");
  const [color, setColor] = useState("#605BFF");
  const [size, setSize] = useState(32);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [selected, setSelected] = useState("Activity");
  const filtered = useMemo(() =>
    allIconNames.filter(n => n.toLowerCase().includes(query.toLowerCase()))
  , [query]);

  const { svg, dataUri } = useMemo(() => buildSVG({ name: selected, color, size, strokeWidth }), [selected, color, size, strokeWidth]);

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); alert("¡Copiado!"); } catch(e) { console.error(e); }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl grid place-items-center bg-indigo-100">⚡</div>
          <h1 className="text-xl font-semibold">SVG Icon Lab</h1>
          <div className="ml-auto text-sm text-gray-500">React + lucide-react • Export para Power BI</div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 grid grid-cols-12 gap-6">
        {/* Panel izquierdo: buscador + lista de iconos */}
        <aside className="col-span-12 lg:col-span-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
            <div className="mb-3">
              <label className="text-sm font-medium">Buscar iconos</label>
              <input
                placeholder="search…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="text-xs text-gray-500 mb-2">{filtered.length} iconos</div>
            <div className="grid grid-cols-6 gap-2 max-h-[480px] overflow-auto pr-1">
              {filtered.map(name => {
                const C = icons[name];
                const active = name === selected;
                return (
                  <button
                    key={name}
                    title={name}
                    onClick={() => setSelected(name)}
                    className={`group aspect-square rounded-xl border text-xs flex items-center justify-center relative ${active ? "border-indigo-500 ring-2 ring-indigo-200" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <C size={22} color={active ? "#4f46e5" : "#64748b"} />
                    <span className="absolute bottom-1 left-1 right-1 truncate text-[10px] text-gray-400 group-hover:text-gray-600">{name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Panel derecho: controles + previsualización + export */}
        <section className="col-span-12 lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
            <h2 className="text-base font-semibold mb-3">Ajustes</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Color</label>
                <div className="mt-2 flex items-center gap-2">
                  <input type="color" value={color} onChange={e => setColor(e.target.value)} />
                  <input
                    value={color}
                    onChange={e => setColor(e.target.value)}
                    className="w-28 border rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Tamaño (px)</label>
                <input type="range" min={16} max={128} value={size} onChange={e => setSize(+e.target.value)} className="w-full" />
                <div className="text-xs text-gray-500">{size}px</div>
              </div>
              <div>
                <label className="text-sm font-medium">Grosor (stroke)</label>
                <input type="range" min={1} max={4} step={0.5} value={strokeWidth} onChange={e => setStrokeWidth(+e.target.value)} className="w-full" />
                <div className="text-xs text-gray-500">{strokeWidth}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center gap-8">
            <div className="w-36 h-36 grid place-items-center rounded-2xl border border-gray-200">
              {React.createElement(icons[selected], { size, color, strokeWidth })}
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-600 mb-2">Icono seleccionado</div>
              <div className="font-semibold text-lg mb-4">{selected}</div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => copy(svg)} className="px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Copiar SVG crudo</button>
                <button onClick={() => copy(dataUri)} className="px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-black">Copiar Data URI (Power BI)</button>
                <a
                  download={`${selected}.svg`}
                  href={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
                  className="px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50"
                >Descargar .svg</a>
              </div>
              <p className="mt-3 text-xs text-gray-500">Para Power BI: crea una columna o medida con el formato <em>Image URL</em> y pega el <strong>Data URI</strong>.</p>
            </div>
          </div>

          <details className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
            <summary className="cursor-pointer font-medium">Ver SVG generado</summary>
            <pre className="mt-3 p-3 bg-gray-50 rounded-xl overflow-auto text-xs">{svg}</pre>
          </details>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-10 text-xs text-gray-500">
        Hecho con React + lucide-react. Íconos bajo licencia ISC de Lucide. Comprueba licencias si exportas colecciones de terceros.
      </footer>
    </div>
  );
}
