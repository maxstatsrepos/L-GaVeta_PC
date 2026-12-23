<div align="center">

<img src="build/icon.ico" alt="L´GaVeta" width="120" height="120" />

# L´GaVeta · PC

**POS local-first para mipymes cubanas. Caja e inventario en CUP, con o sin internet.**

[![Windows](https://img.shields.io/badge/Windows-EXE-02f5a1?style=for-the-badge&logo=windows&logoColor=07191e)](https://github.com/maxstatsrepos/L-GaVeta_PC)
[![Electron](https://img.shields.io/badge/Electron-41-02f5a1?style=for-the-badge&logo=electron&logoColor=07191e)](https://www.electronjs.org)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-02f5a1?style=for-the-badge&logo=sqlite&logoColor=07191e)](https://github.com/WiseLibs/better-sqlite3)
[![React](https://img.shields.io/badge/React-19-02f5a1?style=for-the-badge&logo=react&logoColor=07191e)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-02f5a1?style=for-the-badge&logo=opensourceinitiative&logoColor=07191e)](LICENSE)

</div>

---

## 🧭 ¿Qué es L´GaVeta?

**L´GaVeta** es un punto de venta (POS) **local-first** diseñado para mipymes cubanas. Opera **completamente sin internet**, guarda todo en una base **SQLite local** y trabaja en **CUP entero**.

Esta es la **versión de escritorio**: app nativa para Windows (y opcionalmente macOS/Linux) construida con **Electron** y **better-sqlite3**.

> 🌐 ¿Buscas web? → [lgaveta-web](https://github.com/maxstatsrepos/L-GaVeta_WEB)  
> 📱 ¿Buscas Android? → [lgaveta-android](https://github.com/maxstatsrepos/L-GaVeta_Android)

---

## ✨ Características

| | |
|---|---|
| 🛒 **Caja rápida** | Agrega productos, cobra en efectivo, transferencia o mixto. Vuelto calculado automáticamente. |
| 📦 **Inventario** | Stock, costo, margen, precio manual, alertas de stock bajo. |
| 💰 **Turnos y caja** | Apertura con fondo inicial, cierre con conteo ciego o asistido, cuadre por método de pago. |
| 🧾 **Historial** | Ventas con método de pago, referencia de transferencia y costo histórico congelado. |
| 🔐 **Modo dueño** | PIN protegido con PBKDF2-SHA256 (100k iteraciones). Acciones sensibles requieren PIN. |
| 💾 **Respaldo** | Exportar/restaurar JSON validado **+ copia del `.db`** nativo. |
| 📴 **Offline** | Funciona sin internet. Los datos viven en tu PC. |
| 🇨🇺 **CUP entero** | Montos como enteros de CUP. Precio sugerido redondeado al alza. |
| 🛡️ **Seguridad Electron** | `contextIsolation`, `sandbox`, `nodeIntegration: false`, CSP estricta, single-instance lock. |

---

## 🚀 Inicio rápido

```bash
# 1. Clonar
git clone https://github.com/TU_USUARIO/lgaveta-pc.git
cd lgaveta-pc

# 2. Instalar dependencias (recompila better-sqlite3 contra Electron)
npm ci

# 3. Desarrollo (Vite + Electron juntos)
npm run electron:dev

# 4. Build de producción (.exe)
npm run electron:package

# 5. Solo compilar main/preload sin empaquetar
npm run electron:build
```

El `.exe` sale en `release/LGaVeta-<version>-win-x64.exe`.

> **PIN por defecto**: `2468`. Cámbialo en **Respaldo → PIN del dueño**.

---

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| UI | React 19 + TypeScript 5.9 |
| Build renderer | Vite 7 + `vite-plugin-singlefile` |
| Build main | esbuild (bundle CJS) |
| Desktop | Electron 41 |
| Base de datos | **better-sqlite3** (SQLite nativo, WAL, `synchronous=FULL`) |
| Empaquetado | electron-builder (NSIS) |
| Seguridad | PBKDF2-SHA256 (WebCrypto) + IPC con `isTrustedWindow` |
| Tests | Vitest 4 |
| Iconos | Lucide React |

---

## 📁 Estructura

```
lgaveta-pc/
├─ .github/workflows/main.yml    # CI: typecheck + tests + build + .exe
├─ build/icon.ico                # Icono fuente (ventana + instalador)
├─ electron-builder.yml          # Config NSIS/DMG/AppImage
├─ index.html                    # Entrada Vite (sin CSP meta; CSP va en main)
├─ package.json
├─ tsconfig.json
├─ vite.config.ts                # singlefile para Electron
├─ electron/
│  ├─ main.ts                    # Proceso main: ventana, IPC, DB, CSP, single-instance
│  ├─ preload.ts                 # contextBridge → window.laGabta
│  ├─ database.ts                # ElectronDatabase (better-sqlite3)
│  └─ database.test.ts           # Tests de integración SQLite
└─ src/
   ├─ main.tsx
   ├─ App.tsx                    # UI completa (páginas + modales)
   ├─ index.css                  # Tema oscuro #07191e / #02f5a1
   ├─ assets/icon.ico            # Icono importado en la UI
   ├─ utils/cn.ts
   └─ lib/
      ├─ types.ts
      ├─ constants.ts
      ├─ money.ts
      ├─ security.ts
      ├─ parsers.ts
      ├─ backupValidation.ts
      ├─ repository.ts
      ├─ electronRepository.ts   # Implementación IPC
      ├─ runtime.ts              # Factory (PC → Electron)
      ├─ sqliteSchema.ts         # Migraciones v1 + v2 (seeded)
      ├─ format.ts
      └─ money.test.ts
```

---

## 🔐 Seguridad

- **PIN** derivado con **PBKDF2-SHA256**, 100 000 iteraciones, salt aleatorio 16 bytes.
- Comparación en **tiempo constante**.
- Sesión de dueño con **expiración de 5 minutos** y limpieza al cambiar de ventana/visibilidad.
- **IPC restringido**: `isTrustedWindow(event.sender.id)` verifica que la solicitud venga de la ventana principal.
- **`contextIsolation: true`**, **`nodeIntegration: false`**, **`sandbox: true`**, **`webSecurity: true`**.
- **CSP estricta** en producción: `script-src 'self' 'unsafe-inline'` (necesario por `vite-plugin-singlefile`), `connect-src 'self'`.
- **Single-instance lock**: evita dos procesos `better-sqlite3` sobre el mismo `.db`.
- **Logs** de errores en `%APPDATA%\La GaBta\logs\main.log`.

> ⚠️ El `.exe` **no está firmado** con certificado de código. Windows SmartScreen mostrará "Windows protegió tu PC". Clic en **Más información → Ejecutar de todas formas**. Es normal para apps offline sin firma.

---

## 💾 Respaldo y restauración

- **Exportar JSON**: incluye productos, turnos, ventas, items, pagos y el hash del PIN.
- **Copia `.db`**: en escritorio guarda también una copia del archivo `lagabta.db` (vía `dialog.showSaveDialog`).
- **Restaurar**: valida el archivo completo antes de reemplazar los datos locales.
- **Validaciones**: UUID v4, montos enteros, coherencia temporal, totales de venta vs items, pagos vs total, métodos únicos, SKU activo único, un solo turno abierto.
- Los backups **no se envían a ningún servidor**.

### 📂 Ubicación de datos

| SO | Ruta |
|---|---|
| Windows | `%APPDATA%\La GaBta\lagabta.db` |
| macOS | `~/Library/Application Support/La GaBta/lagabta.db` |
| Linux | `~/.config/La GaBta/lagabta.db` |

> La carpeta interna sigue siendo `La GaBta` (compatibilidad con datos existentes). El nombre visible es `L´GaVeta`.

---

## 🧪 Tests

```bash
npm test
```

Cubre:
- `money.test.ts`: precio sugerido, precio manual, vuelto, pagos mixtos, rechazo de decimales, ganancia estimada.
- `database.test.ts`: migración, cobro, costo histórico, pagos mixtos, anulación, cierre de turno, no re-siembra tras borrar catálogo.

---

## 🏗️ CI / Build

El workflow `.github/workflows/main.yml` corre en cada push a `main`:

1. **Job `web`** (gate): `npm ci` → `npm rebuild better-sqlite3` → `tsc --noEmit` → `npm test` → `npm run build`.
2. **Job `windows`**: `npm ci` → `tsc --noEmit` → `npm run electron:package` → sube `release/*.exe` como artifact **`LGaVeta-windows`**.

Descarga el artifact desde **Actions → Build LGaVeta PC → último run → Artifacts**.

> El job `web` recompila `better-sqlite3` contra **Node 22** para que Vitest pueda cargarlo. El job `windows` lo recompila contra **Electron 41** vía `npmRebuild: true` de electron-builder.

---

## 🎨 Tema

| Token | Valor |
|---|---|
| Fondo | `#07191e` |
| Acento / texto | `#02f5a1` |
| Superficie | `#0a2228` |
| Superficie 2 | `#0d2a31` |
| Borde | `#123239` |
| Peligro | `#ff5d6c` |
| Advertencia | `#f5b942` |

---

## 🗺️ Roadmap

- [x] Caja rápida con pagos mixtos
- [x] Inventario con stock bajo
- [x] Turnos con conteo ciego
- [x] Historial con referencias de transferencia
- [x] Respaldo/restauración JSON validado
- [x] Copia nativa del `.db`
- [x] Modo dueño con PIN PBKDF2
- [x] Tema oscuro `#07191e` / `#02f5a1`
- [x] Single-instance lock + CSP + logs
- [ ] Auto-update (`electron-updater`)
- [ ] Firma de código (certificado EV)
- [ ] Exportar CSV de ventas
- [ ] Impresión de ticket

---

## 🤝 Contribuir

1. Fork del repo.
2. Crea una rama: `git checkout -b feature/mi-cambio`.
3. Commit: `git commit -m "feat: mi cambio"`.
4. Push: `git push origin feature/mi-cambio`.
5. Abre un Pull Request.

---

## 📄 Licencia

MIT © L´GaVeta

---

<div align="center">

**Hecho con 💚 para mipymes cubanas.**

`#07191e` · `#02f5a1`

</div>
