"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, KeyRound, Pencil, Trash2, UserPlus } from "lucide-react";
import { borrarUsuarioGcd, crearUsuarioGcd, editarUsuarioGcd, restablecerClaveGcd } from "@/lib/gcd/admin-actions";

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
