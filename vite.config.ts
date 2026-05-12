import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget =
    env.VITE_API_PROXY_TARGET?.trim() || "http://localhost:5000";

  function configureApiProxy(proxy: import("http-proxy").ProxyServer) {
    proxy.on("error", (_err, _req, res) => {
      const r = res as NodeJS.WritableStream & {
        headersSent?: boolean;
        writeHead?: (
          code: number,
          headers?: Record<string, string>,
        ) => void;
        end?: (chunk?: string) => void;
      };
      if (!r || r.headersSent || typeof r.writeHead !== "function") return;
      r.writeHead(502, { "Content-Type": "application/json" });
      r.end?.(
        JSON.stringify({
          success: false,
          error: `Cannot reach API at ${proxyTarget}. Start the backend: cd server && npm run dev`,
        }),
      );
    });
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      viteSingleFile(),
      {
        name: "api-proxy-reminder",
        configureServer(server) {
          server.httpServer?.once("listening", () => {
            console.log(
              `\n  [vite] Proxy /api → ${proxyTarget}\n  If login fails with ECONNREFUSED, start the API: npm run server   (or both: npm run dev:all)\n`,
            );
          });
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    server: {
      port: 5173,
      /** Do not fall back to 5174 — use only http://localhost:5173 for dev. */
      strictPort: true,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          configure: configureApiProxy,
        },
      },
    },
    preview: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          configure: configureApiProxy,
        },
      },
    },
  };
});
