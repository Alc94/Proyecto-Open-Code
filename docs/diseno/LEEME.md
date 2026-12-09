# Referencia de diseno (maqueta)

Archivos de apoyo para el cambio `interfaz` de OpenSpec. Son maquetas visuales de la direccion aprobada:

- `inicio-publico.dc.html`: zona publica (hero, datos de visita, planificador "Con quien vienes", especies, llamada a la reserva).
- `panel-personal.dc.html`: zona del personal en tema claro (menu lateral, tarjetas de cifras, tabla de animales con filtro, ficha, alimentacion, alertas).

Como leerlos: usan la plantilla de una herramienta de diseno (`{{ ... }}`, `sc-for`, `sc-if`, `onClick`). NO se copian tal cual a Angular. Sirven como referencia exacta de colores, tipografias, tamanos, espaciados, estructura de cada bloque e interacciones. Se traducen a plantillas Angular con signals y Tailwind.

Paleta, tipografias y reglas: ver `openspec/changes/interfaz/`.
