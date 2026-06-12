# DentalDesk

Panel de gestión odontológica de escritorio (web) que usa el **Google Sheet de AppSheet como motor de datos**. AppSheet sigue siendo la app de captura (móvil); DentalDesk es la vista profesional de escritorio.

## Módulos

| Módulo | Ruta | Fuente (pestañas del sheet) |
| --- | --- | --- |
| Dashboard | `/` | Agenda, VENTAS, DETALLE VENTAS, ABONOS, CLIENTES |
| Agenda semanal | `/agenda` | Agenda, PRODUCTOS |
| Pacientes | `/pacientes` | CLIENTES, Agenda |
| Ficha del paciente + odontograma FDI | `/pacientes/[id]` | CLIENTES, Agenda, VENTAS, ODONTOGRAMA |
| Ventas (ingresos/egresos) | `/ventas` | VENTAS, DETALLE VENTAS, ABONOS |
| Catálogo de servicios | `/catalogo` | PRODUCTOS, CATEGORIA, SUB CATEGORIA |

## Cómo funciona la conexión de datos

- Lectura **en vivo y sin credenciales** mediante el endpoint CSV público de Google Sheets (`gviz/tq?tqx=out:csv&sheet=...`), porque el archivo está compartido por enlace.
- Caché del servidor de 60 s (`src/lib/sheets.ts`, constante `REVALIDATE_SECONDS`).
- Reglas de negocio en `src/lib/data.ts`:
  - **Total de una venta** = suma del detalle (`precio × cantidad − descuento`); si no hay detalle, se usa `ANTICIPO`.
  - **Pagado** = `ANTICIPO` + abonos de la pestaña ABONOS.
  - **Por cobrar** = ventas con `STATUS VENTA = PAGO PENDIENTE` → `total − pagado`.
  - Las filas de Agenda sin paciente o sin fecha de cita (registros antiguos de 2022) se ignoran.

## Desarrollo

```bash
npm install
npm run dev   # http://localhost:3000
```

## Despliegue (acceso desde cualquier equipo)

La app está pensada para desplegarse gratis en **Vercel**:

1. Crear un repositorio **privado** en GitHub llamado `dentaldesk` (https://github.com/new) y hacer push de esta carpeta.
2. Entrar a https://vercel.com con la cuenta de GitHub → **Add New → Project** → importar `dentaldesk`. Vercel detecta Next.js solo; no hay nada que configurar.
3. (Recomendado) En el proyecto de Vercel → **Settings → Environment Variables** agregar `APP_PASSWORD` con una contraseña. Con esa variable activa, el navegador pide usuario/contraseña antes de mostrar nada (usuario: cualquiera; contraseña: la configurada). Sin la variable, la app queda abierta a cualquiera que tenga la URL — evitarlo, porque muestra datos de pacientes.

Cada `git push` posterior se despliega solo. No se necesita ninguna credencial de Google: la lectura del sheet es anónima.

## Hoja de ruta (fase 2)

1. **Seguridad (urgente):** el sheet hoy es público por enlace y contiene datos de pacientes y contraseñas en texto plano (pestaña USUARIOS). Restringir el acceso y pasar a una *service account* de Google Cloud (compartir el sheet solo con el correo de la service account). La lectura pasaría a la API oficial de Sheets con credenciales en `.env`.
2. **Escritura:** crear/editar citas, pacientes y ventas desde la web vía Sheets API (misma service account). AppSheet y DentalDesk pueden convivir escribiendo en el mismo sheet.
3. **Login:** autenticación propia (la pestaña USUARIOS ya define roles ADMINISTRADOR/SUPERVISOR/USUARIO).
4. **SaaS multi-clínica:** migrar de Sheets a una base de datos (Postgres) cuando haya más de una clínica; la capa `src/lib/data.ts` ya aísla ese cambio.
