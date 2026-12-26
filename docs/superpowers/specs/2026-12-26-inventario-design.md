# Inventario de ropa de bebé: diseño

**Para qué.** Controlar cuánta ropa hay, de qué talle y para qué ocasión. El vestidor es un complemento que usa lo ya cargado.

**Quiénes.** Dos personas, cada una con su cuenta, sobre el mismo inventario. Entran con usuario y contraseña; las cuentas se crean a mano en Supabase y no hay registro en la app.

## Pantallas

- **Resumen:** cuánta ropa hay del talle actual y del próximo, sin objetivos, y ropa que quizás ya quedó chica. De esa ropa se decide cuántas unidades donar o guardar, o que todavía le queda (vuelve a avisar en 30 días). Lo que está para donar se cuenta aparte.
- **Inventario:** listado con búsqueda y filtros por categoría, talle, ocasión y estado, y orden por fecha de carga, talle, categoría o nombre. La búsqueda ignora tildes. Suma y resta de cantidades sin abrir la ficha.
- **Ficha:** nombre, tipo, talle, cantidad, tela, ocasión, abrigo, estado, color, estampado, lugar, notas y foto opcional. La foto se muestra sin fondo, derecha y sin deformar.
- **Vestidor:** toda la ropa en uso; la de un talle ya superado lleva un aviso y no entra en las sugerencias, que salen de reglas según clima, edad y ocasión. Cada prenda se ve con su dibujo (`dibujo`); si no tiene, con la foto ajustada al bebé (`foto`). Al cambiar la foto o la forma de la prenda, el dibujo se descarta, con aviso previo. Un outfit con prendas que ya no están en uso se marca como incompleto.

## Decisiones

| Tema | Elegido | Descartado |
|---|---|---|
| Datos | Supabase, para compartir entre dos teléfonos | Solo en el navegador: no se comparte |
| Recorte de fotos | Modelo local en el teléfono, sin costo por uso | IA paga |
| Código | Sitio estático sin compilación | Framework: agrega pasos sin beneficio a esta escala |
| Fotos | Almacenamiento privado, archivos con nombre único | Repositorio: es público |

## Límites

- Una prenda eliminada se puede recuperar mientras se ve el aviso (8 segundos). Las fotos se borran recién después; si la app se cierra antes, quedan archivos sueltos en el almacenamiento.
- Donar solo una parte se hace desde la ropa chica del Resumen; en la ficha, el estado vale para todas las unidades. Al separar, las fotos se copian para que cada prenda borre las suyas.
- Sin conexión no se puede guardar; avisa y conserva la ficha abierta.
- Si las dos personas editan la misma ficha a la vez, queda la última. Los botones + y − sí suman bien.
- Los talles son por edad y orientativos: cada marca varía.
