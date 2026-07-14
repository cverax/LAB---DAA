import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gestor de Solicitudes Serverless",
  description: "Sistema seguro de gestión de solicitudes por rol",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased bg-slate-900 text-slate-100 min-h-screen flex flex-col justify-between font-sans">
        <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              NOC/SOC Request Manager
            </h1>
            <span className="text-xs text-slate-400 border border-slate-800 px-2 py-1 rounded bg-slate-900">
              v1.0.0-Serverless
            </span>
          </div>
        </header>

        <main className="flex-grow flex items-center justify-center p-6">
          <div className="w-full max-w-7xl">
            {children}
          </div>
        </main>

        <footer className="border-t border-slate-800 bg-slate-950/20 py-4 text-center text-xs text-slate-500">
          Desarrollado de manera segura • Entorno Serverless Next.js 16
        </footer>
      </body>
    </html>
  );
}