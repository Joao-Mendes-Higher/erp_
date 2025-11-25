module.exports = {

"[project]/.next-internal/server/app/api/integrations/omie/sync/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
}}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/@opentelemetry/api [external] (@opentelemetry/api, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("@opentelemetry/api", () => require("@opentelemetry/api"));

module.exports = mod;
}}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}}),
"[project]/src/types/omie.types.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "erpAddressSchema": (()=>erpAddressSchema),
    "erpClientSchema": (()=>erpClientSchema),
    "erpMonthlyVolumeSchema": (()=>erpMonthlyVolumeSchema),
    "erpOpportunityItemSchema": (()=>erpOpportunityItemSchema),
    "erpOpportunitySchema": (()=>erpOpportunitySchema)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v3/external.js [app-route] (ecmascript) <export * as z>");
;
const erpAddressSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    street: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    number: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    district: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    city: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    state: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    postalCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    country: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional()
});
const erpClientSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    integrationId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1),
    omieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    legalName: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1),
    tradeName: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    taxpayerId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    email: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().email().optional(),
    phone: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    mobile: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    address: erpAddressSchema.optional(),
    tags: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1)).optional(),
    characteristics: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].record(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].union([
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string(),
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number(),
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean()
    ])).optional(),
    salespersonCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    isLead: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean().optional()
});
const erpOpportunityItemSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    integrationId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    omieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    description: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    quantity: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().positive().default(1),
    unitValue: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().nonnegative()
});
const dateSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].union([
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string(),
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].date()
]);
const erpOpportunitySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    integrationId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1),
    omieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    clientIntegrationId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    clientOmieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    name: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1),
    stageCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    statusCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    typeCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    originCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    sellerCode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    value: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().nonnegative(),
    probability: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().min(0).max(100).optional(),
    openedAt: dateSchema,
    forecastCloseAt: dateSchema.optional(),
    closedAt: dateSchema.optional(),
    notes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().optional(),
    items: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].array(erpOpportunityItemSchema).optional(),
    contactOmieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional()
});
const erpMonthlyVolumeSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    clientIntegrationId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(1),
    clientOmieId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional(),
    year: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().int().min(2000),
    month: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().int().min(1).max(12),
    totalValue: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().nonnegative().optional(),
    totalCount: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().nonnegative().optional(),
    avgTicket: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().nonnegative().optional(),
    margin: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().optional()
});
}}),
"[externals]/node:assert [external] (node:assert, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("node:assert", () => require("node:assert"));

module.exports = mod;
}}),
"[project]/src/lib/envHelper.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
/**
 * Helper para ler variáveis de ambiente
 * Tenta ler de process.env primeiro, se não encontrar, tenta ler do appsettings.json
 */ __turbopack_context__.s({
    "getBooleanEnv": (()=>getBooleanEnv),
    "getEnv": (()=>getEnv),
    "getRequiredEnv": (()=>getRequiredEnv)
});
let appSettingsCache = null;
/**
 * Carrega e faz cache do appsettings.json
 */ function loadAppSettings() {
    if (appSettingsCache) {
        return appSettingsCache;
    }
    try {
        // Tenta ler da variável de ambiente appsettings.json
        // Quando o Kubernetes usa envFrom com secretRef, chaves com pontos podem não ser expostas
        // Tentamos várias possibilidades de nomes
        const appSettingsRaw = process.env['appsettings.json'] || // Tentativa direta (pode não funcionar)
        process.env.APPSETTINGS_JSON || // Versão uppercase
        process.env.appsettings_json || // Com underscore
        process.env.APPSETTINGS || // Sem sufixo
        (()=>{
            // Procura por qualquer variável que comece com appsettings
            for(const key in process.env){
                if (key.toLowerCase().includes('appsettings') || key.toLowerCase().includes('app_setting')) {
                    const value = process.env[key];
                    if (value && (value.startsWith('{') || value.length > 100)) {
                        return value;
                    }
                }
            }
            return undefined;
        })();
        if (!appSettingsRaw) {
            // Debug: lista todas as variáveis que contêm "app" ou "setting" para ajudar a identificar
            const debugKeys = Object.keys(process.env).filter((k)=>k.toLowerCase().includes('app') || k.toLowerCase().includes('setting'));
            if (debugKeys.length > 0) {
                console.log('[EnvHelper] Variáveis relacionadas encontradas:', debugKeys);
                // Tenta pegar o valor da primeira variável encontrada para debug
                const firstKey = debugKeys[0];
                const firstValue = process.env[firstKey];
                if (firstValue) {
                    console.log(`[EnvHelper] Valor de ${firstKey} (primeiros 100 chars):`, firstValue.substring(0, 100));
                }
            } else {
                console.log('[EnvHelper] Nenhuma variável appsettings encontrada. Usando process.env diretamente.');
            }
            appSettingsCache = {};
            return appSettingsCache;
        }
        console.log('[EnvHelper] Encontrou appsettings. Tamanho:', appSettingsRaw.length, 'Primeiros 50 chars:', appSettingsRaw.substring(0, 50));
        // Tenta decodificar base64 primeiro
        let jsonString;
        // Verifica se parece ser base64 (caracteres alfanuméricos, +, /, =)
        const base64Pattern = /^[A-Za-z0-9+/=]+$/;
        const looksLikeBase64 = base64Pattern.test(appSettingsRaw.trim()) && appSettingsRaw.length > 50;
        if (looksLikeBase64) {
            try {
                const decoded = Buffer.from(appSettingsRaw, 'base64').toString('utf-8');
                // Verifica se o resultado decodificado parece ser JSON
                if (decoded.trim().startsWith('{') && decoded.trim().endsWith('}')) {
                    jsonString = decoded;
                } else {
                    // Se decodificou mas não é JSON, tenta usar o original
                    jsonString = appSettingsRaw;
                }
            } catch  {
                // Se falhou ao decodificar base64, usa o original
                jsonString = appSettingsRaw;
            }
        } else {
            // Não parece base64, usa direto
            jsonString = appSettingsRaw;
        }
        // Valida se realmente é JSON antes de fazer parse
        const trimmed = jsonString.trim();
        if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) {
            console.error('[EnvHelper] Valor não parece ser JSON válido. Primeiros 100 chars:', trimmed.substring(0, 100));
            appSettingsCache = {};
            return {};
        }
        try {
            const parsed = JSON.parse(jsonString);
            appSettingsCache = parsed;
            console.log('[EnvHelper] appsettings.json carregado com sucesso. Chaves:', Object.keys(parsed));
            return parsed;
        } catch (parseError) {
            console.error('[EnvHelper] Erro ao fazer parse do JSON:', parseError);
            console.error('[EnvHelper] Primeiros 200 chars do valor:', jsonString.substring(0, 200));
            appSettingsCache = {};
            return {};
        }
    } catch (error) {
        console.error('[EnvHelper] Erro ao carregar appsettings.json:', error);
        appSettingsCache = {};
        return {};
    }
}
function getEnv(key) {
    // Primeiro tenta process.env diretamente
    if (process.env[key]) {
        return process.env[key];
    }
    // Se não encontrou, tenta no appsettings.json
    const appSettings = loadAppSettings();
    return appSettings[key] || undefined;
}
function getRequiredEnv(key) {
    const value = getEnv(key);
    if (!value) {
        throw new Error(`Variável de ambiente ausente: ${key}`);
    }
    return value;
}
function getBooleanEnv(key, defaultValue = false) {
    const value = getEnv(key);
    if (value === undefined) {
        return defaultValue;
    }
    const normalized = value.trim().toLowerCase();
    if ([
        'true',
        '1',
        'yes',
        'on'
    ].includes(normalized)) {
        return true;
    }
    if ([
        'false',
        '0',
        'no',
        'off'
    ].includes(normalized)) {
        return false;
    }
    return defaultValue;
}
}}),
"[project]/src/services/omieService.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "OmieService": (()=>OmieService),
    "omieService": (()=>omieService)
});
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:assert [external] (node:assert, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/envHelper.ts [app-route] (ecmascript)");
;
;
const ENDPOINTS = {
    clients: 'geral/clientes',
    clientCharacteristics: 'geral/clientescaract',
    opportunities: 'crm/oportunidades'
};
class OmieApiError extends Error {
    status;
    payload;
    details;
    constructor(status, message, payload, details){
        super(message), this.status = status, this.payload = payload, this.details = details;
        this.name = 'OmieApiError';
    }
}
class OmieService {
    baseUrl;
    _appKey = null;
    _appSecret = null;
    constructor(){
        this.baseUrl = ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])('OMIE_BASE_URL') ?? 'https://app.omie.com.br/api/v1').replace(/\/$/, '');
    // Lazy initialization: não valida variáveis no construtor para permitir build sem elas
    }
    get appKey() {
        if (this._appKey === null) {
            this._appKey = this.getRequiredEnv('OMIE_APP_KEY');
        }
        return this._appKey;
    }
    get appSecret() {
        if (this._appSecret === null) {
            this._appSecret = this.getRequiredEnv('OMIE_APP_SECRET');
        }
        return this._appSecret;
    }
    async syncClients(clients) {
        // Usa UpsertCliente que faz upsert baseado no codigo_cliente_integracao
        return this.syncRecords('clients', 'UpsertCliente', clients, (client)=>this.buildClientPayload(client));
    }
    async syncOpportunities(opportunities) {
        // Usa IncluirOportunidade que cria ou atualiza baseado no cCodIntOportunidade
        return this.syncRecords('opportunities', 'IncluirOportunidade', opportunities, (opp)=>this.buildOpportunityPayload(opp));
    }
    async syncMonthlyVolumes(volumes) {
        // IncluirCaractCliente processa uma característica por vez
        // Precisamos expandir cada volume em múltiplos registros (um por característica)
        const expandedRecords = [];
        for (const volume of volumes){
            const reference = `${volume.year}-${String(volume.month).padStart(2, '0')}`;
            if (volume.totalValue !== undefined) {
                expandedRecords.push({
                    volume,
                    campo: `vol_valor_${reference}`,
                    conteudo: volume.totalValue.toString()
                });
            }
            if (volume.totalCount !== undefined) {
                expandedRecords.push({
                    volume,
                    campo: `vol_qtd_${reference}`,
                    conteudo: volume.totalCount.toString()
                });
            }
            if (volume.avgTicket !== undefined) {
                expandedRecords.push({
                    volume,
                    campo: `vol_ticket_${reference}`,
                    conteudo: volume.avgTicket.toString()
                });
            }
            if (volume.margin !== undefined) {
                expandedRecords.push({
                    volume,
                    campo: `vol_margem_${reference}`,
                    conteudo: volume.margin.toString()
                });
            }
        }
        return this.syncRecords('clientCharacteristics', 'IncluirCaractCliente', expandedRecords, (record)=>({
                codigo_cliente_integracao: record.volume.clientIntegrationId,
                campo: record.campo,
                conteudo: record.conteudo
            }));
    }
    async syncRecords(endpoint, call, records, mapper) {
        const successes = [];
        const errors = [];
        console.log(`[Omie] Sincronizando ${records.length} registro(s) via ${call}...`);
        for (const record of records){
            const payload = mapper(record);
            try {
                const response = await this.callOmie(endpoint, call, [
                    payload
                ]);
                // Extrai informações úteis da resposta para log
                const payloadAny = payload;
                const responseAny = response;
                const integrationId = payloadAny.codigo_cliente_integracao || payloadAny.cabecalho?.cCodIntOportunidade || payloadAny.identificacao?.cCodIntOp || 'N/A';
                const omieId = responseAny?.codigo_cliente_omie || responseAny?.nCodOportunidade || (responseAny?.codigo_cliente_erro ? null : undefined);
                if (omieId) {
                    console.log(`[Omie] ✅ ${call} sincronizado com sucesso. ID Integração: ${integrationId}, ID Omie: ${omieId}`);
                } else {
                    console.log(`[Omie] ✅ ${call} processado. ID Integração: ${integrationId}`);
                    if (response && typeof response === 'object' && Object.keys(response).length > 0) {
                        console.log(`[Omie] Resposta da API:`, JSON.stringify(response).substring(0, 200));
                    } else {
                        console.log(`[Omie] ⚠️ API retornou resposta vazia ou null`);
                    }
                }
                successes.push({
                    payload,
                    response
                });
            } catch (error) {
                const payloadAny = payload;
                const integrationId = payloadAny.codigo_cliente_integracao || payloadAny.cabecalho?.cCodIntOportunidade || payloadAny.identificacao?.cCodIntOp || 'N/A';
                console.error(`[Omie] ❌ Falha ao processar ${call} (ID: ${integrationId}):`, error);
                errors.push({
                    payload,
                    message: error instanceof Error ? error.message : 'Erro desconhecido',
                    details: error instanceof OmieApiError ? error.details : undefined
                });
            }
        }
        console.log(`[Omie] Resumo ${call}: ${successes.length} sucesso(s), ${errors.length} erro(s) de ${records.length} total`);
        return {
            endpoint: endpoint,
            call,
            total: records.length,
            success: successes.length,
            failure: errors.length,
            successes,
            errors
        };
    }
    async callOmie(endpoint, call, param) {
        // A API Omie requer barra no final da URL
        const url = `${this.baseUrl}/${ENDPOINTS[endpoint]}/`;
        const body = {
            call,
            app_key: this.appKey,
            app_secret: this.appSecret,
            param
        };
        console.log(`[Omie] Chamando API: ${url}`);
        console.log(`[Omie] Método: ${call}`);
        console.log(`[Omie] Payload (sem secrets):`, JSON.stringify({
            ...body,
            app_secret: '***'
        }));
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(body)
        });
        const raw = await response.text();
        // Detecta se a resposta é HTML (erro de autenticação ou URL incorreta)
        if (raw.trim().startsWith('<') || raw.includes('<!DOCTYPE') || raw.includes('<html')) {
            const errorMsg = `API retornou HTML em vez de JSON. Isso geralmente indica:
- Credenciais inválidas (app_key/app_secret)
- URL incorreta
- Redirecionamento para página de erro

URL chamada: ${url}
Status HTTP: ${response.status}
Primeiros 500 chars da resposta: ${raw.substring(0, 500)}`;
            console.error(`[Omie] ❌ ${errorMsg}`);
            throw new OmieApiError(response.status, errorMsg, body, raw);
        }
        let json = null;
        try {
            json = raw ? JSON.parse(raw) : null;
        } catch (parseError) {
            const errorMsg = `Resposta não é JSON válido. Status: ${response.status}, Raw: ${raw.substring(0, 500)}`;
            console.error(`[Omie] ❌ ${errorMsg}`);
            throw new OmieApiError(response.status, errorMsg, body, raw);
        }
        if (!response.ok) {
            const errorMsg = json?.faultstring || json?.fault?.faultstring || raw || `Erro HTTP ${response.status}`;
            throw new OmieApiError(response.status, errorMsg, body, json || raw);
        }
        if (json?.faultstring || json?.fault?.faultstring) {
            const faultMsg = json.faultstring || json.fault?.faultstring;
            throw new OmieApiError(response.status, faultMsg, body, json);
        }
        // Log da resposta para debug (apenas se houver dados)
        if (json && Object.keys(json).length > 0) {
            console.log(`[Omie] Resposta da API ${call}:`, JSON.stringify(json).substring(0, 300));
        }
        return json;
    }
    buildClientPayload(client) {
        const address = client.address ?? {};
        const caracteristicas = client.characteristics && Object.entries(client.characteristics).map(([key, value])=>({
                campo: key,
                conteudo: String(value)
            }));
        const payload = {
            codigo_cliente_integracao: client.integrationId,
            codigo_cliente_omie: client.omieId,
            razao_social: client.legalName,
            nome_fantasia: client.tradeName ?? client.legalName,
            cnpj_cpf: this.onlyNumbers(client.taxpayerId),
            email: client.email,
            telefone1_ddd: this.extractDDD(client.phone)?.ddd,
            telefone1_numero: this.extractDDD(client.phone)?.number,
            telefone2_ddd: this.extractDDD(client.mobile)?.ddd,
            telefone2_numero: this.extractDDD(client.mobile)?.number,
            endereco: address.street,
            endereco_numero: address.number,
            bairro: address.district,
            cidade: address.city,
            estado: address.state,
            cep: this.onlyNumbers(address.postalCode),
            // Removido 'pais' - não faz parte da estrutura clientes_cadastro
            tags: client.tags,
            caracteristicas,
            cInscricaoMunicipal: undefined,
            cInscricaoEstadual: undefined,
            inativo: client.isLead ? 'S' : 'N'
        };
        return this.cleanPayload(payload);
    }
    buildOpportunityPayload(opportunity) {
        // Estrutura ajustada para o método IncluirOportunidade da API Omie
        const identificacao = {
            cCodIntOp: opportunity.integrationId,
            nCodOp: opportunity.omieId,
            cDesOp: opportunity.name,
            nCodConta: opportunity.clientOmieId,
            nCodContato: opportunity.contactOmieId,
            // nCodEtapa: opportunity.stageCode,                          
            // nCodStatus: opportunity.statusCode,                        
            // nCodTipo: opportunity.typeCode,                            
            nCodOrigem: opportunity.originCode,
            nCodVendedor: opportunity.sellerCode
        };
        // Previsão de fechamento (substitui dDataFechamento / dDataPrevisao)
        let previsaoTemp = undefined;
        if (opportunity.forecastCloseAt) {
            const d = new Date(opportunity.forecastCloseAt);
            const prob = opportunity.probability ?? 100;
            previsaoTemp = {
                nTemperatura: prob,
                nMesPrev: d.getMonth() + 1,
                nAnoPrev: d.getFullYear()
            };
        }
        const items = opportunity.items?.map((item)=>this.buildOpportunityItem(item));
        return this.cleanPayload({
            identificacao: this.cleanPayload(identificacao),
            previsaoTemp,
            produto_servico: items && items.length > 0 ? items : undefined
        });
    }
    buildOpportunityItem(item) {
        const payload = {
            cCodIntProdServ: item.integrationId,
            nCodProdServ: item.omieId,
            cDescricao: item.description,
            nQuantidade: item.quantity,
            nValorUnitario: item.unitValue
        };
        return this.cleanPayload(payload);
    }
    formatDate(input) {
        if (!input) return undefined;
        const date = typeof input === 'string' ? new Date(input) : input;
        if (Number.isNaN(date.getTime())) {
            return undefined;
        }
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const year = date.getUTCFullYear();
        return `${day}/${month}/${year}`;
    }
    extractDDD(phone) {
        if (!phone) return undefined;
        const digits = this.onlyNumbers(phone);
        if (!digits) return undefined;
        const normalized = digits.length > 11 ? digits.slice(-11) : digits;
        if (normalized.length <= 8) {
            return {
                ddd: '11',
                number: normalized
            };
        }
        const ddd = normalized.slice(0, 2);
        const number = normalized.slice(2);
        return {
            ddd,
            number
        };
    }
    onlyNumbers(value) {
        if (!value) return undefined;
        const digits = value.replace(/\D/g, '');
        return digits || undefined;
    }
    cleanPayload(payload) {
        Object.keys(payload).forEach((key)=>{
            if (payload[key] === undefined || payload[key] === null || Array.isArray(payload[key]) && payload[key].length === 0) {
                delete payload[key];
            }
        });
        return payload;
    }
    getRequiredEnv(key) {
        const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$envHelper$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getEnv"])(key);
        (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$assert__$5b$external$5d$__$28$node$3a$assert$2c$__cjs$29$__["default"])(value, `Variável de ambiente ausente: ${key}`);
        return value.trim();
    }
}
const omieService = new OmieService();
}}),
"[project]/src/app/api/integrations/omie/sync/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "POST": (()=>POST),
    "runtime": (()=>runtime)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v3/external.js [app-route] (ecmascript) <export * as z>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$omie$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/types/omie.types.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$omieService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/omieService.ts [app-route] (ecmascript)");
;
;
;
;
const runtime = 'nodejs';
const payloadSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    clients: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$omie$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["erpClientSchema"]).optional(),
    opportunities: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$omie$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["erpOpportunitySchema"]).optional(),
    monthlyVolumes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$types$2f$omie$2e$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["erpMonthlyVolumeSchema"]).optional()
}).refine((data)=>(data.clients?.length ?? 0) + (data.opportunities?.length ?? 0) + (data.monthlyVolumes?.length ?? 0) > 0, 'Informe pelo menos um conjunto de dados para sincronizar.');
async function POST(request) {
    try {
        const json = await request.json();
        const payload = payloadSchema.parse(json);
        const reports = [];
        if (payload.clients?.length) {
            const report = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$omieService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["omieService"].syncClients(payload.clients);
            reports.push({
                type: 'clients',
                report
            });
        }
        if (payload.opportunities?.length) {
            const report = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$omieService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["omieService"].syncOpportunities(payload.opportunities);
            reports.push({
                type: 'opportunities',
                report
            });
        }
        if (payload.monthlyVolumes?.length) {
            const report = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$omieService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["omieService"].syncMonthlyVolumes(payload.monthlyVolumes);
            reports.push({
                type: 'monthlyVolumes',
                report
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Sincronização com Omie concluída',
            reports
        });
    } catch (error) {
        if (error instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v3$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].ZodError) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                message: 'Payload inválido',
                issues: error.issues
            }, {
                status: 400
            });
        }
        console.error('[Omie] Erro ao sincronizar dados', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: 'Erro ao sincronizar dados com Omie'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__00122fa1._.js.map