(globalThis.TURBOPACK = globalThis.TURBOPACK || []).push(["chunks/[root-of-the-server]__755ce016._.js", {

"[externals]/node:buffer [external] (node:buffer, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}}),
"[project]/src/lib [middleware-edge] (ecmascript)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
__turbopack_context__.n(__import_unsupported(`crypto`));
}}),
"[externals]/node:util [external] (node:util, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:util", () => require("node:util"));

module.exports = mod;
}}),
"[externals]/node:events [external] (node:events, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:events", () => require("node:events"));

module.exports = mod;
}}),
"[externals]/node:assert [external] (node:assert, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:assert", () => require("node:assert"));

module.exports = mod;
}}),
"[project]/src/lib/mongodb.ts [middleware-edge] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "getDb": (()=>getDb)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mongodb$2f$lib$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/mongodb/lib/index.js [middleware-edge] (ecmascript)");
;
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const dbName = process.env.MONGODB_DB || 'erp';
let clientPromise;
if (!global._mongoClientPromise) {
    const client = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mongodb$2f$lib$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["MongoClient"](uri);
    global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;
async function getDb() {
    if (!global._mongoDb) {
        const client = await clientPromise;
        global._mongoDb = client.db(dbName);
    }
    return global._mongoDb;
}
}}),
"[project]/src/lib/auth.ts [middleware-edge] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "clearAuthCookie": (()=>clearAuthCookie),
    "ensureIndexes": (()=>ensureIndexes),
    "findUserByEmail": (()=>findUserByEmail),
    "getCurrentUser": (()=>getCurrentUser),
    "hashPassword": (()=>hashPassword),
    "setAuthCookie": (()=>setAuthCookie),
    "userCanAccessSector": (()=>userCanAccessSector),
    "verifyPassword": (()=>verifyPassword)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:buffer [external] (node:buffer, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$headers$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/headers.js [middleware-edge] (ecmascript) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/request/cookies.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [middleware-edge] (ecmascript)");
;
;
;
const AUTH_COOKIE = 'auth_token';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
function hashPassword(plain) {
    const iterations = 100_000;
    const salt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["randomBytes"])(16).toString('hex');
    const hash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["pbkdf2Sync"])(plain, salt, iterations, 32, 'sha256').toString('hex');
    return `pbkdf2:${iterations}:${salt}:${hash}`;
}
function verifyPassword(plain, stored) {
    try {
        const [scheme, iterStr, salt, expected] = stored.split(':');
        if (scheme !== 'pbkdf2') return false;
        const iterations = parseInt(iterStr, 10);
        const hash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["pbkdf2Sync"])(plain, salt, iterations, 32, 'sha256').toString('hex');
        const a = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(hash, 'hex');
        const b = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(expected, 'hex');
        return a.length === b.length && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["timingSafeEqual"])(a, b);
    } catch  {
        return false;
    }
}
// Token simples assinado (HMAC SHA256) com payload JSON base64
function sign(payload) {
    const header = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(JSON.stringify({
        alg: 'HS256',
        typ: 'JWT'
    })).toString('base64url');
    const body = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(JSON.stringify(payload)).toString('base64url');
    const data = `${header}.${body}`;
    const sig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["createHmac"])('sha256', JWT_SECRET).update(data).digest('base64url');
    return `${data}.${sig}`;
}
function verify(token) {
    try {
        const [headerB64, bodyB64, sig] = token.split('.');
        if (!headerB64 || !bodyB64 || !sig) return null;
        const data = `${headerB64}.${bodyB64}`;
        const expected = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["createHmac"])('sha256', JWT_SECRET).update(data).digest('base64url');
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["timingSafeEqual"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(sig), __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(expected))) return null;
        const payload = JSON.parse(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(bodyB64, 'base64url').toString('utf8'));
        if (typeof payload.exp === 'number' && Date.now() > payload.exp) return null;
        return payload;
    } catch  {
        return null;
    }
}
async function setAuthCookie(user) {
    const exp = Date.now() + TOKEN_TTL_MS;
    const token = sign({
        sub: user.id,
        email: user.email,
        roles: user.roles,
        exp
    });
    (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["cookies"])()).set({
        name: AUTH_COOKIE,
        value: token,
        httpOnly: true,
        sameSite: 'lax',
        secure: true,
        path: '/',
        maxAge: TOKEN_TTL_MS / 1000
    });
}
async function clearAuthCookie() {
    (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["cookies"])()).set({
        name: AUTH_COOKIE,
        value: '',
        path: '/',
        maxAge: 0
    });
}
async function getCurrentUser() {
    const cookie = (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["cookies"])()).get(AUTH_COOKIE)?.value;
    if (!cookie) return null;
    const payload = verify(cookie);
    if (!payload) return null;
    return {
        id: payload.sub,
        email: payload.email,
        roles: payload.roles
    };
}
function userCanAccessSector(userRoles, sector) {
    if (userRoles.includes('admin')) return true;
    if (sector === 'financeiro') return userRoles.includes('financeiro');
    return userRoles.includes('operacional');
}
async function findUserByEmail(db, email) {
    const user = await db.collection('users').findOne({
        email: email.toLowerCase()
    });
    return user;
}
async function ensureIndexes() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["getDb"])();
    await db.collection('users').createIndex({
        email: 1
    }, {
        unique: true
    });
}
}}),
"[project]/src/middleware.ts [middleware-edge] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "config": (()=>config),
    "middleware": (()=>middleware)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/auth.ts [middleware-edge] (ecmascript)");
;
;
async function middleware(req) {
    const { pathname } = req.nextUrl;
    // Protege dashboards por setor
    const sectorMatch = pathname.match(/^\/(financeiro|operacional)\//);
    if (!sectorMatch) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const sector = sectorMatch[1];
    const user = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    if (!user) {
        const url = req.nextUrl.clone();
        url.pathname = `/${sector}/login`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["userCanAccessSector"])(user.roles, sector)) {
        const url = req.nextUrl.clone();
        url.pathname = `/${sector}/login`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
}
const config = {
    matcher: [
        '/financeiro/:path*',
        '/operacional/:path*'
    ]
};
}}),
}]);

//# sourceMappingURL=%5Broot-of-the-server%5D__755ce016._.js.map