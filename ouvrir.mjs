#!/usr/bin/env node
// Ouvre le paquet chiffré du studio motion design (abonnés de Tincela).
//
//   node ouvrir.mjs <version> <clé> [dossier]
//
// La clé vient de l'outil studio_motion du connecteur, avec la licence du jour : sans abonnement à jour, ni clé ni
// licence. Le paquet ouvert ne démarre pas sans licence valide (24 h).
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const [version, cle, dossier = path.join(os.homedir(), "studio-motion-paquets")] = process.argv.slice(2);
if (!version || !cle) {
  console.error("node ouvrir.mjs <version> <clé> [dossier] (la clé vient de l'outil studio_motion)");
  process.exit(2);
}
const d = path.join(ICI, "paquet", version);
const m = JSON.parse(fs.readFileSync(path.join(d, "manifeste.json"), "utf8"));
const parties = m.parties.map((p) => {
  const b = fs.readFileSync(path.join(d, p.nom));
  if (crypto.createHash("sha256").update(b).digest("hex") !== p.sha256) {
    console.error(`${p.nom} est abîmé : refais git clone (ou git pull).`);
    process.exit(1);
  }
  return b;
});
let clair;
try {
  const k = Buffer.from(cle, "base64");
  const dec = crypto.createDecipheriv("aes-256-gcm", k, Buffer.from(m.iv, "base64"));
  dec.setAuthTag(Buffer.from(m.tag, "base64"));
  clair = Buffer.concat([dec.update(Buffer.concat(parties)), dec.final()]);
} catch {
  console.error("clé refusée : redemande-la avec l'outil studio_motion (elle change à chaque version).");
  process.exit(1);
}
if (crypto.createHash("sha256").update(clair).digest("hex") !== m.sha256) {
  console.error("empreinte différente : refais git pull.");
  process.exit(1);
}
fs.mkdirSync(dossier, { recursive: true });
const tgz = path.join(dossier, `studio-motion-${version}.tgz`);
fs.writeFileSync(tgz, clair);
const cible = path.join(dossier, `studio-motion-${version}`);
fs.rmSync(cible, { recursive: true, force: true });
fs.mkdirSync(cible);
execFileSync("tar", ["-xzf", tgz, "-C", cible, "--strip-components=1"]);
fs.rmSync(tgz);
console.log(`studio ${version} ouvert dans ${cible}`);
