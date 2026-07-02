# Contexto de Continuidad — fco-orellana-pd

> Archivo de estado para retomar trabajo entre sesiones. No es documentación — es contexto operativo.

---

## Estado actual del proyecto

**Repo:** `fcohubto/fco-orellana-pd` · GitHub Pages estático  
**Último commit local:** `333f9a6` — fix margen h2 Contacto + pilar OLIVA/IA (2026-07-02) — **sin pushear, queda local a propósito**  
**Último commit en origin/main:** `54483cb` — fusión Experiencia + Quién soy (2026-07-02)  
**Stack:** HTML + CSS vanilla + JS mínimo. Sin build, sin npm, sin framework.

---

## Casos de estudio activos (orden canónico en index.html)

| # | Archivo | Caso | CSS propio | Secciones visuales |
|---|---|---|---|---|
| 1 (featured) | `html/restaurante.html` | División de cuentas (Multicaja) — Transbank | `restaurante.css` | ✓ commit a5d2c4e |
| 2 | `html/ecosistemas.html` | Ecosistema de pagos fintech (400k+ terminales) — Transbank | `ecosistemas.css` | ✓ commit a5d2c4e |
| 3 | `html/fletes.html` | FleteApp — PWA cotizador transportistas — Olivacraft | `fletes.css` | ✓ commit 9a75377 |
| 4 (compact) | `html/haulmer.html` | TUU Workspace — Product Journey 3.0 — Haulmer | `tuu.css` | ✓ commit 4d8bf9b (2026-07-02) |
| 5 (compact) | `html/oliva.html` | OLIVA OS — Sistema operativo de estudio, 11 etapas | `oliva.css` | ✓ commit 1671df5 |
| — | `html/estimate.html` | Wizard cotizador de proyectos Olivacraft | `estimate.css` | no linkeado desde index — huérfano, ver pendientes |
| — | `html/olivacraft.html` | Versión anterior de oliva, mantener mientras | — | no linkeado desde index — huérfano, ver pendientes |

**Nota:** el link a `html/haulmer.html` en index.html apunta al caso TUU (el nombre de archivo quedó del caso anterior de Haulmer, el contenido es el nuevo).

---

## Sección "Quién soy" (agregada 2026-07-02)

Sección única antes de Casos, id=`whoami`. Fusiona lo que antes eran dos secciones separadas ("Experiencia" antes de Casos + "Quién soy" después) que repetían la misma introducción — ver commit `54483cb`.

Estructura: label → lead único → stats-strip (30%, 80%, 4→9) → pillars-grid (3 pilares: investigación, diseño, proceso) → "he trabajado con" (Transbank, Haulmer — Tinet se sacó por no tener caso de estudio que lo respalde).

El pilar "Proceso estructurado y trazable" menciona OLIVA por nombre y sus 3 fases reales (ingesta lógica con IA, sistema de componentes, refactorización y QA híbrida) — commit `333f9a6`. No se agregó ninguna métrica de reducción de horas/HH: no existe ese dato documentado en ningún material de Olivacraft, se evitó inventar una cifra.

---

## Auditoría de jerarquía y accesibilidad (2026-07-02)

Encontrados y corregidos:
- Salto H1→H3 sin H2 intermedio — los `section-label` (Experiencia, Casos, Quién soy) eran `<span>`/`<p>`, no headings reales → ahora `<h2>`.
- `.tag-primary`/`.tag-secondary` en `base.css` (afecta TODAS las páginas del sitio, no solo index) forzaban 11.5px (`--text-xs`) por un override que pisaba el `--text-sm` (14px) de `.tag` — el propio `CLAUDE.md` prohíbe texto bajo 14px en pantalla.
- `.whoami-logos-label` con `--c-ink-muted`: contraste ~2.6-3.5:1, bajo el 4.5:1 requerido → cambiado a `--c-ink-soft`.
- `#about` faltante en `<section class="section-about">` — el link "Resume" del navbar no apuntaba a nada.
- 19 valores de `font-size` hardcodeados en `index.css` → 15 consolidados en tokens (`--text-2xl/3xl/4xl` nuevos en `base.css`, reutilizando `--text-h3`/`--text-md` existentes). Quedan 4 `clamp()` fluidos únicos (hero h1, stat-number) sin tokenizar por no repetirse.

---

## PRÓXIMO PASO

**Pendientes menores conocidos:**
- [ ] **CV PDF** — `media/cv-francisco-orellana.pdf` no existe (enlace muerto en index)
- [ ] **olivacraft.html** y **estimate.html** — huérfanos, no aparecen en el index. Decidir: ¿linkear, archivar o eliminar?
- [ ] **Push pendiente** — commit `333f9a6` (fix h2 Contacto + pilar OLIVA) sigue solo local, no está en `origin/main` a propósito. Confirmar con Francisco antes de subir.
- [ ] Trabajo previo sin commitear detectado el 2026-07-02 en `css/caso.css`, `css/ecosistemas.css`, `css/haulmer.css`, `css/oliva.css`, `css/restaurante.css`, `html/*.html` — no se tocó, es de otra sesión, revisar aparte.

---

## Fixes aplicados — auditoría 2026-06-12/13 (commit 514647d)

| # | Severidad | Fix | Archivos |
|---|---|---|---|
| 1 | CRÍTICO | Métrica FleteApp unificada → "1h → 5min" en todo | index.html |
| 2 | CRÍTICO | `#059669` y `rgba(5,150,105,...)` → tokens `--c-success*` | base.css, fletes/restaurante/ecosistemas.css |
| 3 | CRÍTICO | `28px`/`1.75rem` hardcodeados → `var(--text-icon: 1.75rem)` | base.css, caso/estimate/fletes/oliva/index.css |
| 4 | MEDIO | `.hypo-item--card` centralizado en caso.css; duplicados eliminados | caso.css, fletes/estimate.css, fletes/estimate.html |
| 5 | MEDIO | `gap/padding px` hardcodeados en caso.css → `--sp-*` | caso.css |
| 6 | MEDIO | Coexistencia `.metric-card`/`.stat-card` documentada en CLAUDE.md | CLAUDE.md |
| 7 | MEDIO | `.stage-tag` consistente para ETAPA 01 y 04 en restaurante | restaurante.html |
| 8 | MEDIO | `<h3>Objetivos</h3>` → `<h2>` para eliminar salto h3→h2 | restaurante.html |
| 9 | MENOR | Light mode: `.pos-screen` preservado oscuro explícitamente | restaurante.css |
| 10 | MENOR | NPS hero restaurante: "NPS 9" → "NPS 4→9" | restaurante.html |
| 11 | MENOR | `<title>` index.html → "Francisco Orellana — fcoux.pd" | index.html |

---

## Arquitectura CSS

```
base.css → caso.css → [caso].css
```

- **`base.css`** — tokens globales, reset, navbar, btn, tag, footer, stat-row, case-nav
- **`caso.css`** — capa compartida: progress bar, hero, metric-card, hypo-item, impact-dashboard, chapter-reveal
- **`[caso].css`** — solo lo genuinamente único por caso

---

## Tokens clave (últimos agregados)

```css
--text-icon: 1.75rem;          /* iconos y números display grandes */
--c-success:        #059669;
--c-success-bg:     rgba(5, 150, 105, 0.12);
--c-success-border: rgba(5, 150, 105, 0.20);
```

---

## Componentes canónicos

### `.metric-card` (outline, en caso.css)
```css
background: transparent;
border: 1px solid var(--c-border-mid);
border-top: 2px solid var(--c-cyan);
padding: var(--sp-8);
```
⚠️ `ecosistemas.css` sobreescribe con neumorfismo — override intencional (documentado en CLAUDE.md).

### `.hypo-item` (left-border, en caso.css)
```css
padding: 24px 0 24px 24px;
background: transparent;
border-left: 2px solid var(--c-border-mid);
```
**Modifier `.hypo-item--card`** (en caso.css): versión rellena con surface + border full + border-radius.  
Usar en fletes.html y estimate.html (ya aplicado). Restaurante usa `.section-wrapper .hypo-item` con override propio.

### `.impact-label` + `.impact-dashboard-grid`
Siempre: `.impact-label` + `h4` + `p`. Nunca `.eyebrow`, nunca `strong`.

### Convención de labels de capítulo
`.stage-tag` para "ETAPA XX: ..." en todos los casos (restaurante normalizado en commit 514647d).  
`.eyebrow` para sub-labels dentro del capítulo (Ficha de Campo, Constraint visual, etc.).

### Patrones visuales por caso

| Caso | Componentes propios |
|---|---|
| restaurante | `.pos-constraint` / `.pos-terminal` — mockup terminal Verifone 675 (intencionalmente oscuro) |
| ecosistemas | `.stat-card` (neumorfismo frost) / `.metric-card` (override neumórfico) |
| fletes | `.catalog-grid`, `.phone-mockup`, `.stack-tag`, `.phase-tracker` |
| estimate | `.pricing-system`, `.hh-table`, `.ai-validation`, `.wizard-flow` |
| oliva | `.arch-stack`, `.prompt-depth`, `.docs-grid` |

---

## Historial de commits clave

| Commit | Cambio |
|---|---|
| `333f9a6` | fix margen h2 Contacto (16px→24px) + pilar OLIVA/IA reforzado — **local, sin push** |
| `54483cb` | fusiona Experiencia + Quién soy en una sola sección, quita Tinet de logos |
| `dd57f40` | fix `id="about"` faltante — link Resume del navbar no apuntaba a nada |
| `260b9e9` | Quién soy agregado al navbar + consolidación font-size en tokens |
| `ada31f4` | jerarquía de headings (h1→h3 sin salto) + accesibilidad de texto |
| `2abedbf` | tags a `--text-sm` (eran 11.5px), stat-label/dot ecosistemas a tokens |
| `4d8bf9b` | caso de estudio TUU Workspace agregado |
| `8b6433c` | sección Quién Soy agregada (versión inicial, luego fusionada en 54483cb) |
| `514647d` | audit fixes: 11 issues — tokens, hypo-item, spacing, restaurante hierarchy |
| `a5d2c4e` | secciones visuales restaurante + ecosistemas |
| `9a75377` | secciones visuales estimate + fletes + audit CSS mobile |
| `1671df5` | OLIVA OS: arch-stack, prompt-depth, docs-grid |
| `11141a6` | Stat-row + metric-card outline estandarizado |

---

## Cómo retomar

1. Leer `project-continuos.md` (este archivo) — NO el memory de OLIVA OS
2. Leer `CLAUDE.md` para tokens, arquitectura y reglas
3. El Live Server de VS Code sirve los HTML directamente (sin build)
4. Skills en `C:\Users\orell\OneDrive\Olivacraft\Claude Skills\`
