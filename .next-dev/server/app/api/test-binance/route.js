const CHUNK_PUBLIC_PATH = "server/app/api/test-binance/route.js";
const runtime = require("../../../chunks/[turbopack]_runtime.js");
runtime.loadChunk("server/chunks/src_lib_binance_ts_d94440ee._.js");
runtime.loadChunk("server/chunks/node_modules_next_a76c3b74._.js");
runtime.loadChunk("server/chunks/[root-of-the-server]__b4ac515a._.js");
runtime.getOrInstantiateRuntimeModule("[project]/.next-internal/server/app/api/test-binance/route/actions.js [app-rsc] (server actions loader, ecmascript)", CHUNK_PUBLIC_PATH);
runtime.getOrInstantiateRuntimeModule("[project]/node_modules/next/dist/esm/build/templates/app-route.js { INNER_APP_ROUTE => \"[project]/src/app/api/test-binance/route.ts [app-route] (ecmascript)\" } [app-route] (ecmascript)", CHUNK_PUBLIC_PATH);
module.exports = runtime.getOrInstantiateRuntimeModule("[project]/node_modules/next/dist/esm/build/templates/app-route.js { INNER_APP_ROUTE => \"[project]/src/app/api/test-binance/route.ts [app-route] (ecmascript)\" } [app-route] (ecmascript)", CHUNK_PUBLIC_PATH).exports;
