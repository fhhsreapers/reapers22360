// Encrypts the admin handoff (plain markdown) into data/handoff.enc.json.
// Usage: node tools/handoff/encrypt.mjs HANDOFF.md data/handoff.enc.json
// Asks for the username and password (or reads HANDOFF_USER / HANDOFF_PASS).
// Never commit the plaintext file or the login.
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { webcrypto as C } from "node:crypto";

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error("usage: node encrypt.mjs <plain.md> <out.json>"); process.exit(1); }
const ask = async q => { const r = createInterface({ input: process.stdin, output: process.stdout }); const a = await r.question(q); r.close(); return a; };
const user = process.env.HANDOFF_USER ?? await ask("Username: ");
const pass = process.env.HANDOFF_PASS ?? await ask("Password: ");
if (pass.length < 16) { console.error("Use a password of at least 16 random characters."); process.exit(1); }

const ITER = 600000, enc = new TextEncoder(), b64 = u => Buffer.from(u).toString("base64");
const salt = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12));
const base = await C.subtle.importKey("raw", enc.encode(user.trim().toLowerCase() + "\n" + pass), "PBKDF2", false, ["deriveKey"]);
const key = await C.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITER }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const ct = await C.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(readFileSync(src, "utf8")));
writeFileSync(out, JSON.stringify({ v: 1, kdf: "PBKDF2-SHA256", iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) }) + "\n");
console.log("Wrote " + out);
