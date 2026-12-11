# Auditoria de contraste - cambio `interfaz`

- Fecha: 11/12/2026
- Rama: `feat/interfaz` (solo frontend)
- Tarea OpenSpec: 5.1 `[seguridad]`
- Metodo: formula WCAG 2.2 de luminancia relativa, medida sobre los hex finales de `frontend/src/styles.css` (incluida la correccion de la tarea 5.3).
- Criterios: texto normal >= 4.5:1; texto grande >= 3:1; bordes, iconos y foco >= 3:1.

## Zona publica

| Elemento | Texto | Fondo | Ratio | AA |
|---|---|---|---|---|
| Titular y nav | #0e2a1f | #faf6ec | 14,21 | si |
| Nav sobre cielo | #0e2a1f | #fcd98e | 11,28 | si |
| Entradilla | #4a6154 | #faf6ec | 6,22 | si |
| Eyebrow 13 px | #0e6b47 | #faf6ec | 6,06 | si |
| Etiqueta practica 12 px | #0e6b47 | #ffffff | 6,54 | si |
| Valor practico | #0e2a1f | #ffffff | 15,33 | si |
| Cursiva coral del H1 | #9e3320 | #fcd98e | 5,24 | si |
| Nombre cientifico | #4a6154 | #ffffff | 6,71 | si |
| Pestanas de plan | #0e2a1f | #f5b83d / #f59a82 / #6fd6a8 | 8,62 / 7,17 / 8,66 | si |
| Boton del CTA final | #14261c | #f5b83d | 8,92 | si |
| Pie | #4a6154 | #faf6ec | 6,22 | si |

## Zona del personal

| Elemento | Texto | Fondo | Ratio | AA |
|---|---|---|---|---|
| Titulos | #16231d | #ffffff | 16,25 | si |
| Texto suave | #46574e | #ffffff | 7,68 | si |
| Texto tenue y placeholders | #55675e | #ffffff | 6,02 | si |
| Texto tenue sobre superficie | #55675e | #e8eeea | 5,12 | si |
| Acento y enlaces | #0e6b47 | #ffffff | 6,54 | si |
| Menu inactivo | #b9d0c1 | #0e2a1f | 9,39 | si |
| Menu activo | #ffffff | #1f5a43 | 8,07 | si |
| Menu hover | #ffffff | #17402f | 7,10 | si |
| «Ver web publica» | #8fa79a | #0e2a1f | 5,96 | si |

## Estados (texto sobre fondo suave)

| Estado | Texto | Fondo | Ratio | AA |
|---|---|---|---|---|
| Activo | #0b6b45 | #e1f3ea | 5,68 | si |
| En tratamiento | #b23a22 | #fbe6e0 | 4,97 | si |
| Cuarentena | #8a5a06 | #fcefd2 | 5,19 | si |
| En observacion | #0b6377 | #def2f6 | 5,92 | si |

## Componentes y foco

| Elemento | Ratio | Minimo | AA |
|---|---|---|---|
| Borde de campo `per-control` sobre blanco | 3,30 | 3:1 | si |
| Borde de campo `per-control` sobre `per-fondo` | 3,00 | 3:1 | si |
| Borde de error `arcilla-400` sobre blanco | 4,51 | 3:1 | si |
| Anillo de foco `per-acento` sobre blanco | 6,54 | 3:1 | si |
| Anillo de foco `pub-cielo` sobre menu oscuro | 11,28 | 3:1 | si |

## Veredicto

**AA en todos los textos y en el foco.** Sin incumplimientos Altos ni Medios.

Residuales documentados:

1. `#9e3320` sobre `pub-sol` #f9c564 da 4,48:1 (Bajo). No aplica: la cursiva se pinta sobre `pub-cielo` (5,24:1) y, si el sol quedara detras, el H1 es texto grande de 88 px (minimo AA 3:1).
2. `per-borde` #dde5e0 sobre blanco 1,28:1 (Informativo). Es borde decorativo de tarjeta; la separacion no depende solo de el y no hay control cuyo estado se comunique por ese borde.
3. Blanco sobre `pub-coral` #ef6f4f 2,98:1 (Informativo). No existe texto blanco sobre coral: los bloques coral llevan la inicial en `pub-tinta` (7,17:1). Se documenta para no introducirlo.
4. El borde de campo cumple 3:1 justo; cualquier cambio de `per-control` debe re-medirse.
