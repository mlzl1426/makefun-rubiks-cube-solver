import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const FACES = 'URFDLB';
const CF = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const EF = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const CC = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const EC = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const QM = [
{ cp:[3,0,1,2,4,5,6,7], co:[0,0,0,0,0,0,0,0], ep:[3,0,1,2,4,5,6,7,8,9,10,11], eo:[0,0,0,0,0,0,0,0,0,0,0,0] },
{ cp:[4,1,2,0,7,5,6,3], co:[2,0,0,1,1,0,0,2], ep:[8,1,2,3,11,5,6,7,4,9,10,0], eo:[0,0,0,0,0,0,0,0,0,0,0,0] },
{ cp:[1,5,2,3,0,4,6,7], co:[1,2,0,0,2,1,0,0], ep:[0,9,2,3,4,8,6,7,1,5,10,11], eo:[0,1,0,0,0,1,0,0,1,1,0,0] },
{ cp:[0,1,2,3,5,6,7,4], co:[0,0,0,0,0,0,0,0], ep:[0,1,2,3,5,6,7,4,8,9,10,11], eo:[0,0,0,0,0,0,0,0,0,0,0,0] },
{ cp:[0,2,6,3,4,1,5,7], co:[0,1,2,0,0,2,1,0], ep:[0,1,10,3,4,5,9,7,8,2,6,11], eo:[0,0,0,0,0,0,0,0,0,0,0,0] },
{ cp:[0,1,3,7,4,5,2,6], co:[0,0,1,2,0,0,2,1], ep:[0,1,2,11,4,5,6,10,8,9,3,7], eo:[0,0,0,1,0,0,0,1,0,0,1,1] },
];
const MV = [];
for (let f = 0; f < 6; f++) {
let cur = { cp:[0,1,2,3,4,5,6,7], co:[0,0,0,0,0,0,0,0], ep:[0,1,2,3,4,5,6,7,8,9,10,11], eo:[0,0,0,0,0,0,0,0,0,0,0,0] };
for (let p = 0; p < 3; p++) {
const q = QM[f], nx = { cp:[], co:[], ep:[], eo:[] };
for (let i = 0; i < 8; i++) { nx.cp[i] = cur.cp[q.cp[i]]; nx.co[i] = (cur.co[q.cp[i]] + q.co[i]) % 3; }
for (let i = 0; i < 12; i++) { nx.ep[i] = cur.ep[q.ep[i]]; nx.eo[i] = (cur.eo[q.ep[i]] + q.eo[i]) % 2; }
cur = nx; MV.push(cur);
}
}
const invMove = (m) => ((m / 3) | 0) * 3 + (m % 3 === 1 ? 1 : 2 - (m % 3));
const _tcp = new Int8Array(8), _tco = new Int8Array(8), _tep = new Int8Array(12), _teo = new Int8Array(12);
function applyTo(st, m) {
const q = MV[m];
_tcp.set(st.cp); _tco.set(st.co); _tep.set(st.ep); _teo.set(st.eo);
for (let i = 0; i < 8; i++) { st.cp[i] = _tcp[q.cp[i]]; st.co[i] = (_tco[q.cp[i]] + q.co[i]) % 3; }
for (let i = 0; i < 12; i++) { st.ep[i] = _tep[q.ep[i]]; st.eo[i] = (_teo[q.ep[i]] + q.eo[i]) % 2; }
}
function fromFacelets(s) {
const st = { cp:[], co:[], ep:[], eo:[] };
for (let i = 0; i < 8; i++) {
let o = 0; while (s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
const a = s[CF[i][o]], b = s[CF[i][(o + 1) % 3]], c = s[CF[i][(o + 2) % 3]];
st.cp[i] = CC.findIndex((x) => x[0] === a && x[1] === b && x[2] === c); st.co[i] = o;
}
for (let i = 0; i < 12; i++) {
const a = s[EF[i][0]], b = s[EF[i][1]];
let j = EC.findIndex((x) => x[0] === a && x[1] === b), o = 0;
if (j < 0) { j = EC.findIndex((x) => x[0] === b && x[1] === a); o = 1; }
st.ep[i] = j; st.eo[i] = o;
}
return st;
}
function inverseOf(st) {
const r = { cp:[], co:[], ep:[], eo:[] };
for (let i = 0; i < 8; i++) { r.cp[st.cp[i]] = i; r.co[st.cp[i]] = (3 - st.co[i]) % 3; }
for (let i = 0; i < 12; i++) { r.ep[st.ep[i]] = i; r.eo[st.ep[i]] = st.eo[i]; }
return r;
}
function faceletGeom() {
const g = [];
for (let i = 0; i < 54; i++) {
const f = (i / 9) | 0, r = ((i % 9) / 3) | 0, c = i % 3;
if (f === 0) g.push([[c - 1, 1, r - 1], [0, 1, 0]]);
else if (f === 1) g.push([[1, 1 - r, 1 - c], [1, 0, 0]]);
else if (f === 2) g.push([[c - 1, 1 - r, 1], [0, 0, 1]]);
else if (f === 3) g.push([[c - 1, -1, 1 - r], [0, -1, 0]]);
else if (f === 4) g.push([[-1, 1 - r, c - 1], [-1, 0, 0]]);
else g.push([[1 - c, 1 - r, -1], [0, 0, -1]]);
}
return g;
}
const GEOM = faceletGeom();
const FACE_DIR = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
function rotation(rot) {
const perm = [], faceMap = [];
for (let i = 0; i < 54; i++) {
const p = rot(GEOM[i][0]), n = rot(GEOM[i][1]);
perm[i] = GEOM.findIndex((g) => g[0][0] === p[0] && g[0][1] === p[1] && g[0][2] === p[2] && g[1][0] === n[0] && g[1][1] === n[1] && g[1][2] === n[2]);
}
for (let f = 0; f < 6; f++) {
const d = FACE_DIR[f];
faceMap[f] = FACE_DIR.findIndex((x) => { const y = rot(x); return y[0] === d[0] && y[1] === d[1] && y[2] === d[2]; });
}
const colorMap = [];
faceMap.forEach((g, f) => { colorMap[g] = f; });
return { perm, faceMap, colorMap };
}
const ROTS = [
{ perm: Array.from({ length: 54 }, (_, i) => i), faceMap: [0, 1, 2, 3, 4, 5], colorMap: [0, 1, 2, 3, 4, 5] },
rotation(([x, y, z]) => [x, -z, y]),
rotation(([x, y, z]) => [-y, x, z]),
];
function rotateState(facelets, rot) {
const out = new Array(54);
for (let i = 0; i < 54; i++) out[rot.perm[i]] = FACES[rot.colorMap[FACES.indexOf(facelets[i])]];
return out.join('');
}
const CNK = [];
for (let n = 0; n < 13; n++) { CNK.push([]); for (let k = 0; k < 13; k++) CNK[n][k] = k > n ? 0 : (k === 0 || k === n) ? 1 : (CNK[n - 1][k - 1] + CNK[n - 1][k]); }
const twistOf = (co) => { let t = 0; for (let i = 0; i < 7; i++) t = t * 3 + co[i]; return t; };
const flipOf = (eo) => { let t = 0; for (let i = 0; i < 11; i++) t = t * 2 + eo[i]; return t; };
const sliceOf = (ep) => { let s = 0, k = 0; for (let i = 0; i < 12; i++) if (ep[i] >= 8) { s += CNK[i][k + 1]; k++; } return s; };
function permRank(p, n) { let r = 0; for (let i = 0; i < n; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (p[j] < p[i]) c++; r = r * (n - i) + c; } return r; }
function permUnrank(r, n) {
const p = new Array(n), avail = Array.from({ length: n }, (_, i) => i);
const fact = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
for (let i = 0; i < n; i++) { const f = fact[n - 1 - i], k = (r / f) | 0; r -= k * f; p[i] = avail.splice(k, 1)[0]; }
return p;
}
const P2MOVES = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16];
const TW = new Uint16Array(2187 * 18), FL = new Uint16Array(2048 * 18), SL = new Uint16Array(495 * 18);
const CM = new Uint16Array(40320 * 18), EM = new Uint16Array(40320 * 10), SM = new Uint16Array(24 * 10);
for (let t = 0; t < 2187; t++) {
const co = new Array(8); let x = t, sum = 0;
for (let i = 6; i >= 0; i--) { co[i] = x % 3; sum += co[i]; x = (x / 3) | 0; }
co[7] = (3 - (sum % 3)) % 3;
for (let m = 0; m < 18; m++) { const q = MV[m], n = new Array(8); for (let i = 0; i < 8; i++) n[i] = (co[q.cp[i]] + q.co[i]) % 3; TW[t * 18 + m] = twistOf(n); }
}
for (let t = 0; t < 2048; t++) {
const eo = new Array(12); let x = t, sum = 0;
for (let i = 10; i >= 0; i--) { eo[i] = x % 2; sum += eo[i]; x = (x / 2) | 0; }
eo[11] = sum % 2;
for (let m = 0; m < 18; m++) { const q = MV[m], n = new Array(12); for (let i = 0; i < 12; i++) n[i] = (eo[q.ep[i]] + q.eo[i]) % 2; FL[t * 18 + m] = flipOf(n); }
}
for (let s = 0; s < 495; s++) {
const ep = new Array(12).fill(-1); let x = s;
for (let k = 4; k >= 1; k--) { let i = k - 1; while (CNK[i + 1][k] <= x) i++; ep[i] = 7 + k; x -= CNK[i][k]; }
let v = 0; for (let i = 0; i < 12; i++) if (ep[i] < 0) ep[i] = v++;
for (let m = 0; m < 18; m++) { const q = MV[m], n = new Array(12); for (let i = 0; i < 12; i++) n[i] = ep[q.ep[i]]; SL[s * 18 + m] = sliceOf(n); }
}
for (let c = 0; c < 40320; c++) {
const cp = permUnrank(c, 8);
for (let m = 0; m < 18; m++) { const q = MV[m], n = new Array(8); for (let i = 0; i < 8; i++) n[i] = cp[q.cp[i]]; CM[c * 18 + m] = permRank(n, 8); }
const ep = permUnrank(c, 8);
for (let k = 0; k < 10; k++) { const q = MV[P2MOVES[k]], n = new Array(8); for (let i = 0; i < 8; i++) n[i] = ep[q.ep[i]]; EM[c * 10 + k] = permRank(n, 8); }
}
for (let s = 0; s < 24; s++) {
const p = permUnrank(s, 4);
for (let k = 0; k < 10; k++) { const q = MV[P2MOVES[k]], n = new Array(4); for (let i = 0; i < 4; i++) n[i] = p[q.ep[8 + i] - 8]; SM[s * 10 + k] = permRank(n, 4); }
}
function bfs(size, goal, next) {
const dist = new Uint8Array(size).fill(255), q = new Int32Array(size);
dist[goal] = 0; q[0] = goal; let head = 0, tail = 1;
while (head < tail) { const cur = q[head++], d = dist[cur] + 1; next(cur, (n) => { if (dist[n] === 255) { dist[n] = d; q[tail++] = n; } }); }
return dist;
}
const TS = bfs(2187 * 495, 494, (cur, emit) => { const t = (cur / 495) | 0, s = cur % 495; for (let m = 0; m < 18; m++) emit(TW[t * 18 + m] * 495 + SL[s * 18 + m]); });
const FS = bfs(2048 * 495, 494, (cur, emit) => { const t = (cur / 495) | 0, s = cur % 495; for (let m = 0; m < 18; m++) emit(FL[t * 18 + m] * 495 + SL[s * 18 + m]); });
const TF = bfs(2187 * 2048, 0, (cur, emit) => { const t = (cur / 2048) | 0, f = cur % 2048; for (let m = 0; m < 18; m++) emit(TW[t * 18 + m] * 2048 + FL[f * 18 + m]); });
const CS = bfs(40320 * 24, 0, (cur, emit) => { const c = (cur / 24) | 0, s = cur % 24; for (let k = 0; k < 10; k++) emit(CM[c * 18 + P2MOVES[k]] * 24 + SM[s * 10 + k]); });
const ES = bfs(40320 * 24, 0, (cur, emit) => { const c = (cur / 24) | 0, s = cur % 24; for (let k = 0; k < 10; k++) emit(EM[c * 10 + k] * 24 + SM[s * 10 + k]); });
const CO = bfs(40320, 0, (cur, emit) => { for (let k = 0; k < 10; k++) emit(CM[cur * 18 + P2MOVES[k]]); });
const CMIN = new Uint8Array(40320 * 9);
for (let c = 0; c < 40320; c++) CMIN[c * 9] = CO[c];
for (let r = 1; r < 9; r++) for (let c = 0; c < 40320; c++) {
let mn = CMIN[c * 9 + r - 1];
for (let m = 0; m < 18; m++) { const v = CMIN[CM[c * 18 + m] * 9 + r - 1]; if (v < mn) mn = v; }
CMIN[c * 9 + r] = mn;
}
const posMove12 = [];
for (let q = 0; q < 12; q++) { posMove12.push([]); for (let m = 0; m < 18; m++) posMove12[q].push(MV[m].ep.indexOf(q)); }
function rank4(p) {
let r = 0;
for (let i = 0; i < 4; i++) { let c = p[i]; for (let j = 0; j < i; j++) if (p[j] < p[i]) c--; r = r * (12 - i) + c; }
return r;
}
const PT4 = new Int32Array(11880 * 18);
for (let rank = 0; rank < 11880; rank++) {
let x = rank; const used = new Array(12).fill(false), cs = new Array(4), p = new Array(4);
for (let i = 3; i >= 0; i--) { cs[i] = x % (12 - i); x = (x / (12 - i)) | 0; }
for (let i = 0; i < 4; i++) { let c = cs[i], q = 0; while (true) { if (!used[q]) { if (c === 0) break; c--; } q++; } p[i] = q; used[q] = true; }
for (let m = 0; m < 18; m++) PT4[rank * 18 + m] = rank4(p.map((q) => posMove12[q][m]));
}
function buildGE(EO4) {
const T = new Uint8Array(11880 * 495).fill(255);
const buckets = Array.from({ length: 26 }, () => []);
for (let r4 = 0; r4 < 11880; r4++) if (EO4[r4] < 26) { T[r4 * 495 + 494] = EO4[r4]; buckets[EO4[r4]].push(r4 * 495 + 494); }
const invM = Array.from({ length: 18 }, (_, m) => invMove(m));
for (let d = 0; d <= 24; d++) {
const b = buckets[d];
for (let bi = 0; bi < b.length; bi++) {
const cur = b[bi];
if (T[cur] !== d) continue;
const r4 = (cur / 495) | 0, s = cur % 495;
for (let m = 0; m < 18; m++) {
const im = invM[m];
const p = PT4[r4 * 18 + im] * 495 + SL[s * 18 + im];
if (T[p] > d + 1) { T[p] = d + 1; if (d < 24) buckets[d + 1].push(p); }
}
}
}
return T;
}
const EO4U = new Uint8Array(11880).fill(99), EO4D = new Uint8Array(11880).fill(99), EO4S = new Uint8Array(11880).fill(99);
for (let e = 0; e < 40320; e++) {
const perm = permUnrank(e, 8), pos = new Array(8);
for (let i = 0; i < 8; i++) pos[perm[i]] = i;
const rU = rank4([pos[0], pos[1], pos[2], pos[3]]), rD = rank4([pos[4], pos[5], pos[6], pos[7]]);
for (let sp = 0; sp < 24; sp++) {
const v = ES[e * 24 + sp];
if (v < EO4U[rU]) EO4U[rU] = v;
if (v < EO4D[rD]) EO4D[rD] = v;
}
}
for (let sp = 0; sp < 24; sp++) {
const perm = permUnrank(sp, 4), pos = new Array(4);
for (let i = 0; i < 4; i++) pos[perm[i]] = 8 + i;
const rS = rank4(pos);
for (let e = 0; e < 40320; e++) if (ES[e * 24 + sp] < EO4S[rS]) EO4S[rS] = ES[e * 24 + sp];
}
const GE4 = buildGE(EO4U), GE4D = buildGE(EO4D), GE4S = buildGE(EO4S);
function p4of(ep, base) {
const p = [0, 0, 0, 0];
for (let i = 0; i < 12; i++) if (ep[i] >= base && ep[i] < base + 4) p[ep[i] - base] = i;
return rank4(p);
}
const HSIZE = 1 << 24, HMASK = HSIZE - 1;
const HKEY = new Float64Array(HSIZE).fill(-1), HVAL = new Int32Array(HSIZE);
const p2key = (c, e, s) => c * 967680 + e * 24 + s;
function hslot(c, e, s) {
let i = (Math.imul(c, 2654435761) ^ Math.imul(e, 2246822519) ^ Math.imul(s, 3266489917)) & HMASK;
const key = c * 967680 + e * 24 + s;
while (HKEY[i] !== -1 && HKEY[i] !== key) i = (i + 1) & HMASK;
return i;
}
{
const qk = [0], qc = [1];
const s0 = hslot(0, 0, 0); HKEY[s0] = 0; HVAL[s0] = 1;
for (let head = 0; head < qk.length; head++) {
const key = qk[head], code = qc[head];
if (code >= 100000000) continue;
const s = key % 24, e = Math.floor(key / 24) % 40320, c = Math.floor(key / 967680);
const prevK = code % 10, prevF = code === 1 ? -1 : (P2MOVES[prevK] / 3) | 0, prevA = prevF % 3;
for (let k = 0; k < 10; k++) {
const m = P2MOVES[k], f = (m / 3) | 0, ax = f % 3;
if (f === prevF || (ax === prevA && f < prevF)) continue;
const nc = CM[c * 18 + m], ne = EM[e * 10 + k], ns = SM[s * 10 + k];
const slot = hslot(nc, ne, ns);
if (HKEY[slot] === -1) { HKEY[slot] = p2key(nc, ne, ns); HVAL[slot] = code * 10 + k; qk.push(p2key(nc, ne, ns)); qc.push(code * 10 + k); }
}
}
}
const P2INV = [2, 1, 0, 5, 4, 3, 6, 7, 8, 9];
function tablePath(code) {
const digits = [];
while (code > 1) { digits.push(code % 10); code = (code / 10) | 0; }
return digits.map((k) => P2MOVES[P2INV[k]]);
}
const TABLE_DEPTH = 8;
const PASS1_BUDGET = 600000;
const EXTRA_BUDGET = 4000000;
const WINDOW_BUDGET = 200000;
let nodesLeft = 0, bestLen = 99, bestMoves = null;
const p2path = [];
let p2sol = null, p2best = 0, p2cap = 0, p2capped = false;
const p2M = Array.from({ length: 40 }, () => new Int8Array(10)), p2H = Array.from({ length: 40 }, () => new Int8Array(10));
function tableDist(c, e, s) {
const slot = hslot(c, e, s);
if (HKEY[slot] === -1) return -1;
let d = 0, x = HVAL[slot]; while (x > 1) { d++; x = (x / 10) | 0; }
return d;
}
function dfs2(c, e, s, used, frontLimit, prevFace, prevAxis) {
if (nodesLeft-- <= 0 || p2cap-- <= 0) { if (p2cap <= 0) p2capped = true; return; }
const d = tableDist(c, e, s);
if (d >= 0) {
if (used + d < p2best) { p2best = used + d; p2sol = p2path.concat(tablePath(HVAL[hslot(c, e, s)])); }
return;
}
const h = Math.max(CS[c * 24 + s], ES[e * 24 + s], TABLE_DEPTH + 1);
if (used + h >= p2best || used >= frontLimit) return;
const cM = p2M[used], cH = p2H[used];
let n = 0;
for (let k = 0; k < 10; k++) {
const m = P2MOVES[k], f = (m / 3) | 0, ax = f % 3;
if (f === prevFace || (ax === prevAxis && f < prevFace)) continue;
const nc = CM[c * 18 + m], ne = EM[e * 10 + k], ns = SM[s * 10 + k];
const cd = tableDist(nc, ne, ns);
const ch = cd >= 0 ? cd : Math.max(CS[nc * 24 + ns], ES[ne * 24 + ns], TABLE_DEPTH + 1);
if (used + 1 + ch >= p2best) continue;
let j = n++;
while (j > 0 && cH[j - 1] > ch) { cH[j] = cH[j - 1]; cM[j] = cM[j - 1]; j--; }
cH[j] = ch; cM[j] = k;
}
for (let i = 0; i < n; i++) {
const k = cM[i], m = P2MOVES[k], f = (m / 3) | 0;
p2path.push(m);
dfs2(CM[c * 18 + m], EM[e * 10 + k], SM[s * 10 + k], used + 1, frontLimit, f, f % 3);
p2path.pop();
if (nodesLeft <= 0) return;
}
}
function solvePhase2(c, e, s, maxDepth, cap) {
if (maxDepth > 30) maxDepth = 30;
const lb = Math.max(CS[c * 24 + s], ES[e * 24 + s]);
if (lb > maxDepth) return null;
p2best = maxDepth + 1; p2sol = null; p2path.length = 0;
p2cap = cap === undefined ? 100000000 : cap; p2capped = false;
dfs2(c, e, s, 0, Math.max(0, maxDepth - TABLE_DEPTH), -1, -1);
return p2sol;
}
const p1path = [];
let work = null, stopAtFirst = false, foundFirst = false, boundB = 0, improved = false;
const h1of = (t, f, s) => Math.max(TS[t * 495 + s], FS[f * 495 + s], TF[t * 2048 + f]);
const candM = Array.from({ length: 64 }, () => new Int8Array(18)), candH = Array.from({ length: 64 }, () => new Int8Array(18));
const GC = new Uint8Array(40320);
for (let c = 0; c < 40320; c++) { let mn = 99; for (let r = 0; r < 9; r++) mn = Math.min(mn, r + CMIN[c * 9 + r]); GC[c] = mn; }
const BEAM = 20000;
let leaves = [];
function processLeaves(d1) {
leaves.sort((a, b) => a.lb2 - b.lb2);
let pending = leaves; leaves = [];
for (const cap of [2500, 25000, 250000]) {
const retry = [];
for (const lf of pending) {
if (nodesLeft <= 0) return;
if (d1 + lf.lb2 >= bestLen) continue;
const sol2 = solvePhase2(lf.c, lf.e, lf.sp, bestLen - d1 - 1, cap);
if (sol2) {
bestLen = d1 + sol2.length;
bestMoves = lf.path.concat(sol2);
} else if (p2capped) retry.push(lf);
}
pending = retry;
if (!pending.length) return;
}
}
const workEp = new Int8Array(12), _tep2 = new Int8Array(12);
function applyEp(m) {
const q = MV[m].ep;
_tep2.set(workEp);
for (let i = 0; i < 12; i++) workEp[i] = _tep2[q[i]];
}
const lbOf = (t, f, s, c, p4, p4d, p4s) => {
let lb = h1of(t, f, s);
const g1 = GE4[p4 * 495 + s]; if (g1 > lb) lb = g1;
const g2 = GE4D[p4d * 495 + s]; if (g2 > lb) lb = g2;
const g3 = GE4S[p4s * 495 + s]; if (g3 > lb) lb = g3;
if (GC[c] > lb) lb = GC[c];
return lb;
};
const ENUM_RESERVE = 15000;
function dfs1(t, f, s, c, p4, p4d, p4s, depth, d1, prevFace, prevAxis) {
if (nodesLeft-- <= ENUM_RESERVE) return;
const h = h1of(t, f, s);
if (depth + h > d1) return;
if (depth + GE4[p4 * 495 + s] >= bestLen) return;
if (depth + GE4D[p4d * 495 + s] >= bestLen) return;
if (depth + GE4S[p4s * 495 + s] >= bestLen) return;
if (d1 + CMIN[c * 9 + Math.min(d1 - depth, 8)] >= bestLen) return;
if (depth === d1) {
if (h !== 0 || d1 + CO[c] >= bestLen) return;
const e = permRank(workEp, 8);
let sp = 0; for (let i = 8; i < 12; i++) { let cnt = 0; for (let j = i + 1; j < 12; j++) if (workEp[j] < workEp[i]) cnt++; sp = sp * (12 - i) + cnt; }
const lb2 = Math.max(CS[c * 24 + sp], ES[e * 24 + sp]);
if (d1 + lb2 >= bestLen) return;
leaves.push({ lb2, c, e, sp, path: p1path.slice() });
if (leaves.length >= 40000) processLeaves(d1);
return;
}
const cM = candM[depth], cH = candH[depth];
let ncand = 0;
for (let m = 0; m < 18; m++) {
const fc = (m / 3) | 0, ax = fc % 3;
if (fc === prevFace || (ax === prevAxis && fc < prevFace)) continue;
const nt = TW[t * 18 + m], nf = FL[f * 18 + m], ns = SL[s * 18 + m], nc = CM[c * 18 + m];
const ch = h1of(nt, nf, ns);
if (depth + 1 + ch > d1) continue;
let clb = ch;
const cge = GE4[PT4[p4 * 18 + m] * 495 + ns];
if (cge > clb) clb = cge;
const cgeD = GE4D[PT4[p4d * 18 + m] * 495 + ns];
if (cgeD > clb) clb = cgeD;
const cgeS = GE4S[PT4[p4s * 18 + m] * 495 + ns];
if (cgeS > clb) clb = cgeS;
if (depth + 1 + clb >= bestLen) continue;
let j = ncand++;
while (j > 0 && cH[j - 1] > clb) { cH[j] = cH[j - 1]; cM[j] = cM[j - 1]; j--; }
cH[j] = clb; cM[j] = m;
}
for (let ci = 0; ci < ncand; ci++) {
const m = cM[ci], fc = (m / 3) | 0, ax = fc % 3;
applyEp(m); p1path.push(m);
dfs1(TW[t * 18 + m], FL[f * 18 + m], SL[s * 18 + m], CM[c * 18 + m], PT4[p4 * 18 + m], PT4[p4d * 18 + m], PT4[p4s * 18 + m], depth + 1, d1, fc, ax);
p1path.pop(); applyEp(invMove(m));
if (nodesLeft <= 0) return;
}
}
function beamSearch(st, startD1) {
const t = twistOf(st.co), f = flipOf(st.eo), s = sliceOf(st.ep), c = permRank(st.cp, 8);
const p4 = p4of(st.ep, 0), p4d = p4of(st.ep, 4), p4s = p4of(st.ep, 8);
let completed = Math.max(h1of(t, f, s), startD1 || 0) - 1;
for (let d1 = completed + 1; d1 < bestLen && nodesLeft > ENUM_RESERVE; d1++) {
leaves = [];
p1path.length = 0;
workEp.set(st.ep);
dfs1(t, f, s, c, p4, p4d, p4s, 0, d1, -1, -1);
processLeaves(d1);
if (nodesLeft > ENUM_RESERVE) completed = d1; else break;
}
return completed;
}
function dfsQuick(t, f, s, c, depth, d1, prevFace, prevAxis) {
if (nodesLeft-- <= 0 || foundFirst) return;
const h = h1of(t, f, s);
if (depth + h > d1) return;
if (depth === d1) {
if (h !== 0) return;
const e = permRank(work.ep, 8);
let sp = 0; for (let i = 8; i < 12; i++) { let cnt = 0; for (let j = i + 1; j < 12; j++) if (work.ep[j] < work.ep[i]) cnt++; sp = sp * (12 - i) + cnt; }
const sol2 = solvePhase2(c, e, sp, 22);
if (sol2) { bestLen = d1 + sol2.length; bestMoves = p1path.concat(sol2); foundFirst = true; }
return;
}
for (let m = 0; m < 18; m++) {
const fc = (m / 3) | 0, ax = fc % 3;
if (fc === prevFace || (ax === prevAxis && fc < prevFace)) continue;
if (depth + 1 + h1of(TW[t * 18 + m], FL[f * 18 + m], SL[s * 18 + m]) > d1) continue;
applyTo(work, m); p1path.push(m);
dfsQuick(TW[t * 18 + m], FL[f * 18 + m], SL[s * 18 + m], CM[c * 18 + m], depth + 1, d1, fc, ax);
p1path.pop(); applyTo(work, invMove(m));
if (nodesLeft <= 0 || foundFirst) return;
}
}
function searchVariant(st, startD1) {
work = { cp: Int8Array.from(st.cp), co: Int8Array.from(st.co), ep: Int8Array.from(st.ep), eo: Int8Array.from(st.eo) };
const t = twistOf(st.co), f = flipOf(st.eo), s = sliceOf(st.ep), c = permRank(st.cp, 8);
if (stopAtFirst) {
for (let d1 = h1of(t, f, s); !foundFirst && nodesLeft > 0; d1++) {
p1path.length = 0;
dfsQuick(t, f, s, c, 0, d1, -1, -1);
}
return 0;
}
return beamSearch(st, startD1);
}
let boundSol = null;
function dfsBound(t, f, s, c, p4, p4d, p4s, depth, maxLen, prevFace, prevAxis) {
if (nodesLeft-- <= 0 || boundSol) return;
if (depth + lbOf(t, f, s, c, p4, p4d, p4s) > maxLen) return;
if (h1of(t, f, s) === 0) {
const e = permRank(workEp, 8);
let sp = 0; for (let i = 8; i < 12; i++) { let cnt = 0; for (let j = i + 1; j < 12; j++) if (workEp[j] < workEp[i]) cnt++; sp = sp * (12 - i) + cnt; }
const lb2 = Math.max(CS[c * 24 + sp], ES[e * 24 + sp]);
if (depth + lb2 <= maxLen) {
const sol2 = solvePhase2(c, e, sp, maxLen - depth, 25000);
if (sol2) { boundSol = p1path.concat(sol2); return; }
if (nodesLeft <= 0) return;
}
}
if (depth === maxLen) return;
const cM = candM[depth], cH = candH[depth];
let ncand = 0;
for (let m = 0; m < 18; m++) {
const fc = (m / 3) | 0, ax = fc % 3;
if (fc === prevFace || (ax === prevAxis && fc < prevFace)) continue;
const nt = TW[t * 18 + m], nf = FL[f * 18 + m], ns = SL[s * 18 + m], nc = CM[c * 18 + m];
const np4 = PT4[p4 * 18 + m], np4d = PT4[p4d * 18 + m], np4s = PT4[p4s * 18 + m];
const clb = lbOf(nt, nf, ns, nc, np4, np4d, np4s);
if (depth + 1 + clb > maxLen) continue;
let j = ncand++;
while (j > 0 && cH[j - 1] > clb) { cH[j] = cH[j - 1]; cM[j] = cM[j - 1]; j--; }
cH[j] = clb; cM[j] = m;
}
for (let ci = 0; ci < ncand; ci++) {
const m = cM[ci], fc = (m / 3) | 0, ax = fc % 3;
applyEp(m); p1path.push(m);
dfsBound(TW[t * 18 + m], FL[f * 18 + m], SL[s * 18 + m], CM[c * 18 + m], PT4[p4 * 18 + m], PT4[p4d * 18 + m], PT4[p4s * 18 + m], depth + 1, maxLen, fc, ax);
p1path.pop(); applyEp(invMove(m));
if (nodesLeft <= 0 || boundSol) return;
}
}
function solveBounded(st, maxLen) {
const t = twistOf(st.co), f = flipOf(st.eo), s = sliceOf(st.ep), c = permRank(st.cp, 8);
const p4 = p4of(st.ep, 0), p4d = p4of(st.ep, 4), p4s = p4of(st.ep, 8);
if (lbOf(t, f, s, c, p4, p4d, p4s) > maxLen) return null;
boundSol = null;
p1path.length = 0;
workEp.set(st.ep);
dfsBound(t, f, s, c, p4, p4d, p4s, 0, maxLen, -1, -1);
return boundSol;
}
function windowOpt(moves) {
let M = moves.slice();
for (let pass = 0; pass < 3 && nodesLeft > 0; pass++) {
let improved = false;
for (let w = 8; w >= 4 && !improved && nodesLeft > 0; w--) {
for (let i = 0; i + w <= M.length && nodesLeft > 0; i++) {
const W = { cp: [0,1,2,3,4,5,6,7], co: [0,0,0,0,0,0,0,0], ep: [0,1,2,3,4,5,6,7,8,9,10,11], eo: [0,0,0,0,0,0,0,0,0,0,0,0] };
for (let k = i; k < i + w; k++) applyTo(W, M[k]);
const alt = solveBounded(inverseOf(W), w - 1);
if (alt && alt.length < w) {
M = simplify(M.slice(0, i).concat(alt, M.slice(i + w)));
improved = true;
break;
}
}
}
if (!improved) break;
}
return M;
}
function simplify(moves) {
const out = [];
for (const m of moves) {
const f = (m / 3) | 0;
if (out.length && ((out[out.length - 1] / 3) | 0) === f) {
const p = (out[out.length - 1] % 3 + 1 + (m % 3 + 1)) % 4;
out.pop();
if (p !== 0) out.push(f * 3 + p - 1);
} else out.push(m);
}
return out;
}
function composeRot(r2, r1) {
return {
perm: r1.perm.map((p) => r2.perm[p]),
faceMap: r2.faceMap.map((f) => r1.faceMap[f]),
colorMap: r1.colorMap.map((g) => r2.colorMap[g]),
};
}
const YROT = rotation(([x, y, z]) => [-z, y, x]);
const YROTS = [ROTS[0], YROT, composeRot(YROT, YROT), composeRot(YROT, composeRot(YROT, YROT))];
const ALLROTS = [];
for (const ax of ROTS) for (const yr of YROTS) ALLROTS.push(composeRot(yr, ax));
const MIRPERM = GEOM.map((g) => {
const p = [-g[0][0], g[0][1], g[0][2]], n = [-g[1][0], g[1][1], g[1][2]];
return GEOM.findIndex((h) => h[0][0] === p[0] && h[0][1] === p[1] && h[0][2] === p[2] && h[1][0] === n[0] && h[1][1] === n[1] && h[1][2] === n[2]);
});
const MIRFACE = [0, 4, 2, 3, 1, 5];
function mirrorState(facelets) {
const out = new Array(54);
for (let i = 0; i < 54; i++) {
const ch = facelets[i];
out[MIRPERM[i]] = ch === 'R' ? 'L' : ch === 'L' ? 'R' : ch;
}
return out.join('');
}
const VARIANTS = [];
for (const mirror of [false, true]) for (let ri = 0; ri < ALLROTS.length; ri++) for (const inv of [false, true]) VARIANTS.push([ALLROTS[ri], mirror, inv, ri]);
VARIANTS.sort((a, b) => (a[1] - b[1]) || ((a[3] % 4 !== 0) - (b[3] % 4 !== 0)) || ((a[3] >= 4) - (b[3] >= 4)) || (a[2] - b[2]));
function variantState(facelets, v) {
const [rot, mirror, inv] = v;
let s1 = rotateState(facelets, rot);
if (mirror) s1 = mirrorState(s1);
const st = fromFacelets(s1);
return inv ? inverseOf(st) : st;
}
function mapBackMoves(mv, v) {
const [rot, mirror, inv] = v;
let out = mv.slice();
if (inv) out = out.slice().reverse().map(invMove);
if (mirror) out = out.map((m) => MIRFACE[(m / 3) | 0] * 3 + (m % 3 === 1 ? 1 : 2 - (m % 3)));
return out.map((m) => rot.faceMap[(m / 3) | 0] * 3 + (m % 3));
}
function rootLBOf(st) {
return lbOf(twistOf(st.co), flipOf(st.eo), sliceOf(st.ep), permRank(st.cp, 8), p4of(st.ep, 0), p4of(st.ep, 4), p4of(st.ep, 8));
}
function makeCtx(facelets) {
bestLen = 99; bestMoves = null;
stopAtFirst = true; foundFirst = false; nodesLeft = 3000000;
searchVariant(fromFacelets(facelets));
if (!bestMoves) { foundFirst = false; nodesLeft = 60000000; searchVariant(fromFacelets(facelets)); }
stopAtFirst = false; foundFirst = false;
const ctx = { facelets, bestMoves: simplify(bestMoves), done: new Map(), rootLBs: [], cubeLB: 0, order: [] };
VARIANTS.forEach((v, i) => {
const lb = rootLBOf(variantState(facelets, v));
ctx.rootLBs[i] = lb;
if (lb > ctx.cubeLB) ctx.cubeLB = lb;
});
ctx.order = VARIANTS.map((v, i) => i).sort((a, b) => (ctx.rootLBs[b] - ctx.rootLBs[a]) || (a - b));
return ctx;
}
function improve(ctx, budget) {
bestMoves = ctx.bestMoves.slice();
bestLen = bestMoves.length;
let remaining = budget;
for (let oi = 0; oi < ctx.order.length && bestLen > 13 && remaining > 0; oi++) {
const vi = ctx.order[oi], v = VARIANTS[vi];
const st = variantState(ctx.facelets, v);
nodesLeft = Math.ceil(remaining / (ctx.order.length - oi));
const before = nodesLeft, prevBest = bestMoves;
const completed = searchVariant(st, (ctx.done.get(vi) ?? -1) + 1);
if (completed > (ctx.done.get(vi) ?? -1)) ctx.done.set(vi, completed);
remaining -= before - nodesLeft;
if (bestMoves !== prevBest) bestMoves = mapBackMoves(bestMoves, v);
}
ctx.bestMoves = simplify(bestMoves);
return budget - remaining;
}
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const entries = readdirSync(I).sort().map((id) => ({
id,
ctx: makeCtx(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim()),
}));
for (const e of entries) improve(e.ctx, PASS1_BUDGET);
{
let extra = EXTRA_BUDGET;
const gaps = entries.map((e) => Math.max(1, e.ctx.bestMoves.length - e.ctx.cubeLB));
let gapSum = gaps.reduce((a, b) => a + b, 0);
const order = entries.map((e, i) => i).sort((a, b) => (gaps[b] - gaps[a]) || (a - b));
for (const i of order) {
if (extra <= 0) break;
const slice = Math.ceil((extra * gaps[i]) / gapSum);
gapSum -= gaps[i];
extra -= improve(entries[i].ctx, slice);
}
}
for (const e of entries) {
bestMoves = e.ctx.bestMoves.slice();
bestLen = bestMoves.length;
nodesLeft = WINDOW_BUDGET;
const mv = windowOpt(bestMoves);
mkdirSync(join(O, e.id), { recursive: true });
writeFileSync(join(O, e.id, 'solution.txt'), mv.map((m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3]).join(' ') + '\n');
}
