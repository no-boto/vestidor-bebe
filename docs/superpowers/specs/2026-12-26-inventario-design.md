# Inventario de ropa de bebé: diseño

**Para qué.** Controlar cuánta ropa hay, de qué talle y para qué ocasión. El vestidor es un complemento que usa lo ya cargado.

**Quiénes.** Dos personas, cada una con su cuenta, sobre el mismo inventario. Entran con usuario y contraseña; las cuentas se crean a mano en Supabase y no hay registro en la app.

## Pantallas

- **Resumen:** cuánta ropa hay del talle actual y del próximo, sin objetivos, y ropa que quizás ya quedó chica.
- **Inventario:** listado con búsqueda y filtros por categoría, talle, ocasión y estado. Suma y resta de cantidades sin abrir la ficha.
- **Ficha:** nombre, tipo, talle, cantidad, tela, ocasión, abrigo, estado, color, estampado, lugar, notas y foto opcional. La foto se muestra sin fondo, derecha y sin deformar.
- **Vestidor:** toda la ropa en uso; la de un talle ya superado lleva un aviso y no entra en las sugerencias, que salen de reglas según clima, edad y ocasión. Cada prenda se ve con su dibujo (`dibujo`); si no tiene, con la foto ajustada al bebé (`foto`). Al cambiar la foto o la forma de la prenda, el dibujo se descarta.

## Decisiones

| Tema | Elegido | Descartado |
|---|---|---|
| Datos | Supabase, para compartir entre dos teléfonos | Solo en el navegador: no se comparte |
| Recorte de fotos | Modelo local en el teléfono, sin costo por uso | IA paga |
| Código | Sitio estático sin compilación | Framework: agrega pasos sin beneficio a esta escala |
| Fotos | Almacenamiento privado, archivos con nombre único | Repositorio: es público |

## Límites

- Sin conexión no se puede guardar; avisa y conserva la ficha abierta.
- Si las dos personas editan la misma ficha a la vez, queda la última. Los botones + y − sí suman bien.
- Los talles son por edad y orientativos: cada marca varía.
