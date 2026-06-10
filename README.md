# NORTE Mod Shop — Personalizador visual de abanicos (MVP)

Configurador visual premium de abanicos para **NORTE Abanicos** (Córdoba, Argentina), inspirado en la experiencia de Fender Mod Shop: producto grande al centro, opciones visuales, cambios en tiempo real, carga de diseño propio y cotización por WhatsApp.

## Cómo ejecutarlo

```bash
npm install
npm run dev        # → http://localhost:5173
npm run build      # build de producción (dist/)
npm run preview    # servir el build
```

Requiere Node.js 20+.

## Decisión de FASE 1 (análisis de assets)

**Foto hero elegida: abanico blanco con líneas de colores** (`public/assets/fans/source/hero-white-lines.jpg`, foto real provista por NORTE) — abanico abierto, vista frontal, fondo limpio, 1536 px, varillas negras tipo pala claramente visibles y tela perfectamente delimitada. Es la base geométrica del configurador. La **referencia estética premium** es el abanico azul oscuro con líneas rojas (`reference-dark-blue-red-lines.jpg`), que comparte la misma geometría y valida la calibración. Las demás fotos reales (místico, arcoíris, argentinidad, rostros verdes) quedan en `public/assets/fans/source/` como referencias y thumbnails.

El producto comercial mapeado al hero sigue siendo **Madera MDF Standard Tradicional** (el clásico del catálogo); la geometría es paramétrica y sirve para todos los modelos.

**Enfoque visual: híbrido con reconstrucción vectorial.**

Las fotos oficiales tienen el diseño sublimado "horneado" en la tela, por lo que no pueden usarse como base para aplicar el diseño del usuario encima. En su lugar:

- La **geometría del abanico se reconstruyó en Konva** calibrada contra la foto hero: apertura ≈ 176°, tela en el 48% exterior del radio, varillas anchas tipo pala con roseta en el pivote, guía izquierda por debajo de la tela y guía derecha por encima con placa "norte®".
- Las **fotos reales** se usan como referencia geométrica, thumbnails del carrusel y chip "Producto real" en el escenario (`public/assets/fans/source/`).
- Partes **reales**: proporciones, cantidad de varillas, pulsera, posición del grabado, medidas, precios de lista, colores de varilla del catálogo.
- Partes **aproximadas** (a reemplazar en producción): textura de la madera y de la tela, forma exacta del borde de la tela, tipografía del grabado láser, vista cerrada.

## Arquitectura

```
src/
  components/
    ProductCustomizer.tsx    ← dueño del estado (ConfiguratorState), layout general
    FanPreview.tsx           ← escenario: mide el contenedor, drag & drop de archivos
    FanCanvas.tsx            ← render por capas en Konva + Transformer + export PNG
    TopViewTabs.tsx          ← tabs Vista completa / Tela / Varillas / Grabado / Resumen
    BottomOptionCarousel.tsx ← carrusel inferior contextual según tab activo
    ProductOptionsPanel.tsx  ← panel lateral derecho (config, resumen, precio, CTA)
    UploadDesignDropzone.tsx / EngravingControl.tsx / QuantityPriceSummary.tsx
    QuoteButton.tsx / ExportActions.tsx
  data/
    products.ts              ← 7 modelos reales con precios mock y descuentos
    assetManifest.ts         ← mapeo assetKey → assets (fotos oficiales / overlays futuros)
    presetDesigns.ts         ← diseños de ejemplo generados en SVG
  types/ product.ts · configurator.ts
  utils/
    fanGeometry.ts           ← geometría paramétrica (única fuente de verdad)
    pricing.ts · whatsapp.ts · export.ts
public/assets/fans/hero-model/  ← foto oficial, máscara SVG, overlay de varillas, sombra
```

**Capas del canvas** (de atrás hacia adelante): sombra de apoyo → pulsera de agarre → varillas internas → respaldo de tela con sombra proyectada → *(grupo con máscara de sector)* diseño del usuario + cuñas de pliegue + marcas de varilla + brillo → borde de tela → guía de área imprimible → varillas guía → grabado láser → remache.

**Por qué Konva (y no Fabric):** `react-konva` da componentes declarativos que encajan con React/estado controlado, `clipFunc` permite la máscara de sector anular exacta en un grupo, `Transformer` resuelve mover/escalar/rotar con handles nativos, y `stage.toDataURL` exporta PNG en alta resolución. Fabric es más orientado a "lienzo libre estilo editor"; acá el canvas es una escena estructurada por capas.

**Transformaciones relativas:** el diseño del usuario se guarda en unidades relativas al radio del abanico (`offsetU/offsetV/widthRel/rotation`), así la composición sobrevive a cambios de tamaño de ventana y queda portable en el JSON exportado.

## Cómo reemplazar los assets temporales por imágenes reales

1. **Foto base limpia** (abanico abierto, tela blanca sin diseño, frontal, fondo transparente): guardarla como `public/assets/fans/hero-model/base-open.png` y renderizarla como capa base en `FanCanvas` (debajo del grupo de tela), apagando el render vectorial de varillas internas.
2. **Overlay de varillas por color** (PNG con alfa, solo el armazón): agregar las rutas en `assetManifest.ts` (`ribsOverlay`) y reemplazarlas por las capas vectoriales de varillas/guías en `FanCanvas`.
3. **Máscara exacta de tela**: reemplazar `fabric-mask.svg` y ajustar `drawFabricPath` (o cargar el path desde el SVG) para que el recorte coincida 1:1 con el área imprimible real.
4. Ajustar `SPREAD_DEG` / `INNER_RATIO` en `src/utils/fanGeometry.ts` hasta que el render vectorial calce con la foto (superponer ambas con opacidad 50% es el método más rápido).

## Assets finales a pedirle a NORTE para producción

- Foto frontal del abanico **abierto sin diseño** (tela blanca/cruda), por modelo y talle, fondo transparente, mínimo 2000 px.
- Foto del abanico **cerrado** por modelo.
- **Overlay limpio de varillas** por cada color (PNG con alfa, mismo encuadre que la foto base).
- **Máscara exacta del área imprimible** (vector AI/SVG).
- **Plantilla técnica de sublimación** (el arc template que usan en producción).
- **Medidas exactas del área imprimible** por talle (cm + sangrado).
- Imagen del producto **sin diseño** para el estado vacío.
- **Logo oficial** en vector + variantes.
- **Lineamientos visuales de marca** (tipografías, colores, tono).
- Tipografía/estilo real del **grabado láser** y zona exacta grabable.

## Riesgos técnicos

- **Fidelidad visual vs. producto real**: el render vectorial es una aproximación; sin la máscara y overlay reales puede haber diferencias de forma/proporción contra el producto físico. Mitigación: assets de producción + calibración por superposición.
- **Resolución del diseño del usuario**: hoy no se valida DPI; un logo de 200 px se verá pixelado sublimado a 44 cm. (Fase 2: validación de resolución mínima.)
- **Archivos SVG subidos**: se rasterizan al tamaño declarado en el SVG; SVGs sin `width/height` pueden renderizar pequeños en algunos navegadores.
- **Memoria con imágenes muy grandes** (>30 MP) en mobile: conviene re-escalar al subir.
- **El diseño no viaja por WhatsApp**: el mensaje indica que el cliente lo adjunte en el chat; el PNG/JSON exportado es el puente manual. (Fase 2: persistencia en backend con link.)
- **Precios hardcodeados**: requieren actualización manual hasta integrar WooCommerce/Odoo.
- **Tipografías del grabado**: se usa una fuente web, no la fuente real del láser.

## Fase 2 (documentado, no implementado)

- Más modelos con assets propios (Pocket/XL calibrados, Ecofan con su geometría real).
- Vista cerrada realista (toggle abierto/cerrado con `base-closed.png`).
- Pseudo-3D (tilt con sombras dinámicas / apertura animada del abanico).
- Validación de resolución de imagen subida (DPI mínimo según talle).
- Integración WooCommerce (productos/precios reales, carrito).
- Integración Odoo (cotización → orden de venta).
- Guardado de diseños (backend + link compartible).
- Generación de orden de producción (PDF con config + arte final).
- Descarga de plantilla técnica de sublimación con el diseño aplicado.
- Login mayorista (precios diferenciales).
- Historial de cotizaciones por cliente.
