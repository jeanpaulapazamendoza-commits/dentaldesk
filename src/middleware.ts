import { NextRequest, NextResponse } from "next/server";

// Protección simple con contraseña compartida (Basic Auth).
// Solo se activa si existe la variable de entorno APP_PASSWORD
// (configúrala en Vercel; en desarrollo local la app queda abierta).
export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();

  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    try {
      const decoded = atob(auth.slice(6));
      const pass = decoded.slice(decoded.indexOf(":") + 1);
      if (pass === password) return NextResponse.next();
    } catch {
      // cabecera malformada → pedir credenciales de nuevo
    }
  }

  return new NextResponse("Acceso restringido · DentalDesk", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="DentalDesk"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
