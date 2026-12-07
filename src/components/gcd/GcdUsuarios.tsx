"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, FileSpreadsheet, KeyRound, Pencil, Trash2, UserPlus } from "lucide-react";
import { borrarUsuarioGcd, crearUsuarioGcd, crearUsuariosGcdLote, type ResultadoLote, editarUsuarioGcd, restablecerClaveGcd } from "@/lib/gcd/admin-actions";

export type UsuarioGcd = { id: string; email: string; nombre: string; cargo: string | null; activo: boolean; ultimo_ingreso: string | null; locked_until: string | null; created_at: string };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString("es-CO", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Nunca");

/** Muestra una sola vez la contraseña asignada, para entregarla a la persona. */
function AvisoClave({ email, clave, onCerrar }: { email: string; clave: string; onCerrar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="ad-card flex flex-col gap-3 border-l-4 border-[#165a43] p-5">
      <p className="font-semibold">Contraseña de {email}</p>
      <p className="text-sm text-[#5d6e65]">Entréguela a la persona por un canal privado. No se vuelve a mostrar; si se pierde, restablézcala.</p>
      <div className="flex flex-wrap items-center gap-3">
        <code className="rounded-lg bg-[#f1efe6] px-3 py-2 text-lg font-bold tracking-wide">{clave}</code>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(`Usuario: ${email}\nContraseña: ${clave}\nIngreso: ${location.origin}/gcd`); setCopiado(true); } catch {} }}>
          <Copy size={15} /> {copiado ? "Copiado" : "Copiar datos de ingreso"}
        </button>
        <button type="button" className="ad-btn" onClick={onCerrar}>Listo</button>
      </div>
    </div>
  );
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Lee las filas de un Excel/CSV: busca las columnas de nombre, correo y cargo por su encabezado (o el correo por su forma). */
function personasDe(filas: unknown[][]) {
  const txt = (v: unknown) => String(v ?? "").trim();
  const cab = (filas[0] ?? []).map((c) => txt(c).toLowerCase());
  const col = (re: RegExp) => cab.findIndex((c) => re.test(c));
  const iCorreo = col(/correo|e-?mail/);
  const iNombre = col(/nombre/);
  const iCargo = col(/cargo|[áa]rea|dependencia/);
  const datos = iCorreo >= 0 || iNombre >= 0 ? filas.slice(1) : filas;
  return datos.flatMap((f) => {
    const celdas = f.map(txt);
    const correo = iCorreo >= 0 ? celdas[iCorreo] : celdas.find((c) => CORREO.test(c)) ?? "";
    if (!correo) return [];
    const nombre = iNombre >= 0 ? celdas[iNombre] : celdas.find((c) => c && c !== correo && !/^\d/.test(c)) ?? "";
    return [{ email: correo, nombre, cargo: iCargo >= 0 ? celdas[iCargo] : "" }];
  });
}

function descargarAccesos(r: ResultadoLote[]) {
  const cel = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const filas = [["Nombre", "Usuario", "Contraseña temporal", "Ingreso"], ...r.filter((x) => x.estado === "creado").map((x) => [x.nombre, x.email, x.clave ?? "", `${location.origin}/gcd`])];
  const url = URL.createObjectURL(new Blob(["\ufeff" + filas.map((f) => f.map(cel).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `accesos-gcd-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Alta masiva: se sube un Excel o CSV con nombre y correo; al final se descargan los accesos (no se vuelven a mostrar). */
function CargaMasiva({ alTerminar }: { alTerminar: () => void }) {
  const [personas, setPersonas] = useState<{ email: string; nombre: string; cargo: string }[]>([]);
  const [archivo, setArchivo] = useState("");
  const [inicial, setInicial] = useState("");
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<ResultadoLote[] | null>(null);
  const [pend, start] = useTransition();
  const leer = async (f: File | undefined) => {
    setError(""); setResultado(null); setPersonas([]);
    if (!f) return;
    try {
      let filas: unknown[][];
      if (/\.xlsx$/i.test(f.name)) {
        const { default: leerExcel } = await import("read-excel-file/browser");
        const hojas = (await leerExcel(f)) as unknown;
        filas = (Array.isArray(hojas) && hojas[0] && !Array.isArray(hojas[0]) ? (hojas[0] as { data: unknown[][] }).data : (hojas as unknown[][]));
      } else {
        const t = (await f.text()).replace(/^\ufeff/, "");
        const sep = (t.split("\n")[0] ?? "").split(";").length > (t.split("\n")[0] ?? "").split(",").length ? ";" : ",";
        filas = t.split(/\r?\n/).map((l) => l.split(sep).map((c) => c.replace(/^"|"$/g, "")));
      }
      const p = personasDe(filas);
      if (!p.length) return setError("No encontré correos en el archivo. Debe tener una columna «Correo» y otra «Nombre».");
      setPersonas(p);
      setArchivo(f.name);
    } catch {
      setError("No se pudo leer el archivo. Use Excel (.xlsx) o CSV.");
    }
  };
  const crear = () =>
    start(async () => {
      const r = await crearUsuariosGcdLote(personas, inicial);
      if (!r.ok) return setError(r.error);
      setResultado(r.resultados);
      setPersonas([]);
      if (!inicial && r.resultados.some((x) => x.estado === "creado")) descargarAccesos(r.resultados);
      alTerminar();
    });
  const n = (e: ResultadoLote["estado"]) => resultado?.filter((x) => x.estado === e).length ?? 0;
  return (
    <div className="ad-card flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-semibold"><FileSpreadsheet size={17} /> Dar de alta desde un Excel</p>
          <p className="text-sm text-[#5d6e65]">Suba un Excel o CSV con las columnas «Nombre» y «Correo». Cada persona recibe una contraseña temporal; al terminar se descarga un archivo con los accesos para entregarlos.</p>
        </div>
        <label className="ad-btn ad-btn-ghost cursor-pointer"><FileSpreadsheet size={15} /> Elegir archivo<input type="file" accept=".xlsx,.csv" className="sr-only" onChange={(e) => { void leer(e.target.files?.[0]); e.target.value = ""; }} /></label>
      </div>
      {personas.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl bg-[#f6f8f2] p-3">
          <p className="text-sm"><b>{personas.length}</b> personas en «{archivo}». Las que ya tengan usuario se omiten (su contraseña no cambia).</p>
          <ul className="max-h-48 overflow-y-auto text-xs text-[#5d6e65]">{personas.map((p) => <li key={p.email}>{p.nombre || "(sin nombre)"} · {p.email}</li>)}</ul>
          <label className="flex flex-col gap-1 text-sm font-semibold">Contraseña inicial para todos <span className="font-normal text-[#8a978f]">(opcional, mínimo 8; cada persona deberá cambiarla al entrar. Vacío = una temporal distinta para cada una)</span>
            <input className="ad-input max-w-xs" value={inicial} onChange={(e) => setInicial(e.target.value)} autoComplete="off" />
          </label>
          <div className="flex gap-2">
            <button type="button" className="ad-btn ad-btn-primary" disabled={pend || (inicial.length > 0 && inicial.length < 8)} onClick={crear}><UserPlus size={15} /> {pend ? "Creando…" : `Crear ${personas.length} usuarios`}</button>
            <button type="button" className="ad-btn" onClick={() => setPersonas([])}>Cancelar</button>
          </div>
        </div>
      )}
      {resultado && (
        <div className="flex flex-col gap-2 rounded-xl border-l-4 border-[#165a43] bg-[#f6f8f2] p-3 text-sm">
          <p><b>{n("creado")}</b> creados · {n("existia")} ya existían · {n("invalido")} con datos incompletos</p>
          {n("creado") > 0 && resultado.some((x) => x.clave) && (
            <>
              <p className="text-[#5d6e65]">El archivo con los accesos se descargó. Entréguelo por un canal privado y bórrelo después: las contraseñas no se vuelven a mostrar.</p>
              <button type="button" className="ad-btn ad-btn-ghost self-start" onClick={() => descargarAccesos(resultado)}><Download size={15} /> Descargar accesos otra vez</button>
            </>
          )}
          {n("invalido") > 0 && <p className="text-[#a2271c]">Sin crear (falta nombre o el correo no es válido): {resultado.filter((x) => x.estado === "invalido").map((x) => x.email || x.nombre).join(", ")}</p>}
        </div>
      )}
      {error && <p role="alert" className="text-sm text-[#a2271c]">{error}</p>}
    </div>
  );
}

export function GcdUsuarios({ usuarios }: { usuarios: UsuarioGcd[] }) {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [cargo, setCargo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState<{ email: string; clave: string } | null>(null);
  const [editando, setEditando] = useState<string | null>(null);
  const [edNombre, setEdNombre] = useState("");
  const [edCargo, setEdCargo] = useState("");
  const [pend, start] = useTransition();

  const crear = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await crearUsuarioGcd({ nombre, email, cargo, clave });
      if (!r.ok) return setError(r.error);
      setAviso({ email: email.trim().toLowerCase(), clave: r.clave ?? "" });
      setNombre(""); setEmail(""); setCargo(""); setClave("");
      router.refresh();
    });
  };
  const accion = (f: () => Promise<{ ok: boolean; error?: string; clave?: string }>, despues?: (r: { clave?: string }) => void) =>
    start(async () => {
      const r = await f();
      if (!r.ok) return setError(r.error ?? "No se pudo.");
      despues?.(r);
      router.refresh();
    });

  const activos = usuarios.filter((u) => u.activo).length;

  return (
    <div className="flex flex-col gap-5">
      {aviso && <AvisoClave {...aviso} onCerrar={() => setAviso(null)} />}

      <CargaMasiva alTerminar={() => router.refresh()} />

      <form onSubmit={crear} className="ad-card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_1fr_1fr_auto] lg:items-end">
        <label className="flex flex-col gap-1 text-sm font-semibold">Nombre completo<input className="ad-input" value={nombre} onChange={(e) => setNombre(e.target.value)} required /></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Correo<input className="ad-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Cargo o área <span className="font-normal text-[#8a978f]">(opcional)</span><input className="ad-input" value={cargo} onChange={(e) => setCargo(e.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Contraseña <span className="font-normal text-[#8a978f]">(vacío = se genera)</span><input className="ad-input" value={clave} onChange={(e) => setClave(e.target.value)} minLength={8} autoComplete="new-password" /></label>
        <button type="submit" disabled={pend} className="ad-btn ad-btn-primary"><UserPlus size={16} /> Dar de alta</button>
        {error && <p role="alert" className="text-sm text-[#a2271c] sm:col-span-2 lg:col-span-5">{error}</p>}
      </form>

      <div className="ad-card overflow-x-auto">
        <p className="border-b border-[#eceae0] px-5 py-3 text-sm text-[#5d6e65]">{usuarios.length} usuarios · {activos} activos</p>
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead>
            <tr className="border-b border-[#eceae0] text-xs font-bold uppercase tracking-[0.12em] text-[#8a978f]">
              <th className="px-5 py-3">Usuario</th><th className="px-5 py-3">Cargo</th><th className="px-5 py-3">Estado</th><th className="px-5 py-3">Último ingreso</th><th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-[#8a978f]">Todavía no hay usuarios. Dé de alta el primero arriba.</td></tr>}
            {usuarios.map((u) => {
              const bloqueado = u.locked_until && new Date(u.locked_until) > new Date();
              return (
                <tr key={u.id} className="border-b border-[#eceae0] last:border-0">
                  <td className="px-5 py-3">
                    {editando === u.id ? <input className="ad-input" value={edNombre} onChange={(e) => setEdNombre(e.target.value)} /> : <p className="font-semibold">{u.nombre}</p>}
                    <p className="text-xs text-[#8a978f]">{u.email}</p>
                  </td>
                  <td className="px-5 py-3">{editando === u.id ? <input className="ad-input" value={edCargo} onChange={(e) => setEdCargo(e.target.value)} /> : u.cargo || "—"}</td>
                  <td className="px-5 py-3">
                    <button type="button" disabled={pend} onClick={() => accion(() => editarUsuarioGcd(u.id, { activo: !u.activo }))} className={`ad-pill ${u.activo ? "ad-pill-ok" : "ad-pill-off"}`} title={u.activo ? "Desactivar" : "Activar"}>
                      {u.activo ? (bloqueado ? "Bloqueado 10 min" : "Activo") : "Inactivo"}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-[#5d6e65]">{fmt(u.ultimo_ingreso)}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      {editando === u.id ? (
                        <>
                          <button type="button" className="ad-btn ad-btn-primary" disabled={pend} onClick={() => accion(() => editarUsuarioGcd(u.id, { nombre: edNombre, cargo: edCargo }), () => setEditando(null))}>Guardar</button>
                          <button type="button" className="ad-btn" onClick={() => setEditando(null)}>Cancelar</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="ad-icon-btn" title="Editar" aria-label="Editar" onClick={() => { setEditando(u.id); setEdNombre(u.nombre); setEdCargo(u.cargo ?? ""); }}><Pencil size={15} /></button>
                          <button type="button" className="ad-icon-btn" title="Restablecer contraseña" aria-label="Restablecer contraseña" disabled={pend} onClick={() => { if (confirm(`¿Generar una contraseña nueva para ${u.email}?`)) accion(() => restablecerClaveGcd(u.id), (r) => setAviso({ email: u.email, clave: r.clave ?? "" })); }}><KeyRound size={15} /></button>
                          <button type="button" className="ad-icon-btn" title="Eliminar" aria-label="Eliminar" disabled={pend} onClick={() => { if (confirm(`¿Eliminar a ${u.email}? Ya no podrá entrar.`)) accion(() => borrarUsuarioGcd(u.id)); }}><Trash2 size={15} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
