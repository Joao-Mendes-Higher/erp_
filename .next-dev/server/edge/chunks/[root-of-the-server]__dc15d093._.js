(globalThis.TURBOPACK = globalThis.TURBOPACK || []).push(["chunks/[root-of-the-server]__dc15d093._.js", {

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
"[project]/src/middleware.ts [middleware-edge] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "config": (()=>config),
    "middleware": (()=>middleware)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:buffer [external] (node:buffer, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware-edge] (ecmascript)");
;
function decodeToken(token) {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const bodyB64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = bodyB64 + '='.repeat((4 - bodyB64.length % 4) % 4);
        const json = typeof atob !== 'undefined' ? atob(padded) : __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(padded, 'base64').toString('utf8');
        const payload = JSON.parse(json);
        // Valida expiração se presente
        if (payload.exp && typeof payload.exp === 'number' && Date.now() > payload.exp) {
            return null;
        }
        return {
            email: payload.email,
            roles: payload.roles
        };
    } catch  {
        return null;
    }
}
function canAccess(roles, sector) {
    if (roles.includes('admin')) return true;
    if (sector === 'financeiro') return roles.includes('financeiro');
    if (sector === 'operacional') return roles.includes('operacional');
    return roles.includes('comercial');
}
async function middleware(req) {
    const { pathname } = req.nextUrl;
    // Ignorar APIs, assets e arquivos públicos
    if (pathname.startsWith('/api/') || pathname.startsWith('/_next/') || pathname.startsWith('/favicon') || pathname.startsWith('/assets/')) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // Bloco Admin
    if (pathname.startsWith('/admin/')) {
        // Permitir acesso à página de login sem autenticação
        if (pathname === `/admin/login` || pathname.startsWith(`/admin/login`)) {
            const token = req.cookies.get('auth_token')?.value;
            const user = token ? decodeToken(token) : null;
            if (user && (user.roles || []).includes('admin')) {
                const url = req.nextUrl.clone();
                url.pathname = `/admin/spreads`;
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
        }
        const token = req.cookies.get('auth_token')?.value;
        const user = token ? decodeToken(token) : null;
        if (!user || !(user.roles || []).includes('admin')) {
            const url = req.nextUrl.clone();
            url.pathname = `/admin/login`;
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // Protege dashboards por setor
    const sectorMatch = pathname.match(/^\/(financeiro|operacional|comercial)\//);
    if (!sectorMatch) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const sector = sectorMatch[1];
    // Permitir acesso à página de login sem autenticação
    if (pathname === `/${sector}/login` || pathname.startsWith(`/${sector}/login`)) {
        // Se já estiver autenticado e tentar acessar o login, manda para o dashboard
        const token = req.cookies.get('auth_token')?.value;
        const user = token ? decodeToken(token) : null;
        if (user && canAccess(user.roles ?? [], sector)) {
            const url = req.nextUrl.clone();
            url.pathname = `/${sector}/dashboard`;
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const token = req.cookies.get('auth_token')?.value;
    const user = token ? decodeToken(token) : null;
    if (!user) {
        const url = req.nextUrl.clone();
        url.pathname = `/${sector}/login`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    if (!canAccess(user.roles ?? [], sector)) {
        const url = req.nextUrl.clone();
        url.pathname = `/${sector}/login`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
}
const config = {
    matcher: [
        '/financeiro/:path*',
        '/operacional/:path*',
        '/comercial/:path*',
        '/admin/:path*'
    ]
};
}}),
}]);

//# sourceMappingURL=%5Broot-of-the-server%5D__dc15d093._.js.map