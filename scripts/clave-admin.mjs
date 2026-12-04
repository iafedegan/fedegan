// Genera el SQL para crear (o cambiar la clave de) un administrador del portal. La clave se escribe aquí, no se ve en
// pantalla ni queda en archivos; pegue el SQL que sale en el editor SQL de Supabase.
// Uso: node scripts/clave-admin.mjs correo@fedegan.org.co "Nombre"
import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline";

const [correo, nombre = "Administrador"] = process.argv.slice(2);
if (!correo?.includes("@")) {
  console.error('Uso: node scripts/clave-admin.mjs correo@dominio "Nombre"');
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let oculto = false;
const escribir = rl._writeToOutput.bind(rl);
rl._writeToOutput = (s) => { if (!oculto) escribir(s); };
const preguntar = (q) => new Promise((ok) => {
  rl.question(q, (r) => { oculto = false; process.stdout.write("\n"); ok(r); });
  oculto = true;
});

const clave = await preguntar("Contraseña nueva (mínimo 12 caracteres): ");
const repetida = await preguntar("Repítala: ");
rl.close();
if (clave.length < 12 || clave !== repetida) {
  console.error(clave.length < 12 ? "Muy corta." : "No coinciden.");
  process.exit(1);
}
const sal = randomBytes(16);
const hash = `${sal.toString("base64")}:${scryptSync(clave, sal, 64).toString("base64")}`;
const q = (s) => `'${s.replace(/'/g, "''")}'`;
console.log(`
insert into public.portal_admins (email, nombre, password_hash)
values (${q(correo.trim().toLowerCase())}, ${q(nombre)}, ${q(hash)})
on conflict (email) do update set password_hash = excluded.password_hash, activo = true, failed_count = 0, locked_until = null;
`);
