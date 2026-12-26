# Vestidor del bebé

Guardarropa y juego de vestir: se arrastran prendas (de ejemplo o fotos propias) sobre un bebé ilustrado, con sugerencias por reglas según el clima actual de CABA, la edad y la ocasión.

**Estado: prototipo.** Las fotos y los outfits se guardan solo en el navegador de cada dispositivo. La pestaña Inventario reúne la ropa y los extras (mantitas, toallas, peluches y juguetes) y permite editarlos. No se sincronizan y no llegan a este repositorio.

## Publicación

Sitio estático sin compilación, servido por GitHub Pages desde `main`, carpeta raíz.

Para probarlo en una computadora:

```bash
python3 -m http.server 8000
```

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la app: estilos, dibujos, reglas, recorte y calce |
| `ia/silueta-*.bin` | Modelo de recorte de fondo, partido en dos (44 MB) |
| `ia/ort*` | ONNX Runtime Web 1.22.0, que ejecuta el modelo en el navegador |

## Cómo sacar las fotos

Desde arriba, con la prenda estirada, margen alrededor y las mangas y piernas separadas del cuerpo.

## Créditos

- Clima: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, uso no comercial.
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime), MIT.
- Modelo `silueta`, distribuido por [rembg](https://github.com/danielgatis/rembg), derivado de [U-2-Net](https://github.com/xuebinqin/U-2-Net).

Las sugerencias de abrigo son orientativas y no reemplazan al pediatra.
