# Inventario del bebé

Inventario de ropa de bebé: talles, cantidades, tela, ocasión de uso y estado, con un resumen de la cantidad por talle. Incluye un vestidor para armar outfits con lo cargado, con sugerencias por reglas según el clima actual de CABA, la edad y la ocasión.

Los datos y las fotos se guardan en Supabase y solo los ven las cuentas del inventario. Nada de eso llega a este repositorio. La clave que figura en `js/datos.js` es la pública; el acceso lo controlan las políticas de la base.

## Publicación

Sitio estático sin compilación, servido por GitHub Pages desde `main`, carpeta raíz.

Para probarlo en una computadora:

```bash
python3 -m http.server 8000
```

Después de cambiar `css/`, `js/` o `lib/`, correr `./version.sh`: marca los archivos con una versión nueva para que ningún navegador use una copia vieja.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html`, `css/app.css` | Página y estilos |
| `js/dibujo.js` | Siluetas, bebé y capas |
| `js/datos.js` | Lectura y guardado en Supabase |
| `js/foto.js` | Recorte y calce de fotos |
| `js/vestidor.js` | Clima, reglas y vestidor |
| `js/inventario.js` | Cuenta, resumen, listado, galería, estantería de extras y ficha |
| `supabase/migrations/` | Tablas, permisos e invitaciones |
| `lib/supabase.js` | Cliente de Supabase 2.120.0 |
| `ia/silueta-*.bin` | Modelo de recorte de fondo, partido en dos (44 MB) |
| `ia/ort*` | ONNX Runtime Web 1.22.0, que ejecuta el modelo en el navegador |

## Cómo sacar las fotos

Desde arriba, con la prenda estirada, margen alrededor y las mangas y piernas separadas del cuerpo.

## Créditos

- Clima: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, uso no comercial.
- [supabase-js](https://github.com/supabase/supabase-js), MIT.
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime), MIT.
- Modelo `silueta`, distribuido por [rembg](https://github.com/danielgatis/rembg), derivado de [U-2-Net](https://github.com/xuebinqin/U-2-Net).

Las sugerencias de abrigo son orientativas y no reemplazan al pediatra.
