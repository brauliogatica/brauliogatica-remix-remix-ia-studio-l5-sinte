# Puertas De Verificacion

Escala la cobertura al riesgo, pero no omitas estas puertas para un componente complejo o comprable.

## Puerta 1: Evidencia

- Identidad y variante exactas o incertidumbre visible.
- Fuentes oficiales enlazadas cerca de las afirmaciones.
- Pinout, limites y conectores sin datos inventados.
- Licencias de firmware/SDK registradas.
- Nivel L0-L4 honesto en UI y documentacion.
- Gate de identidad resuelto con `variantId` estable, variantes separadas o bloqueo explicito.
- Matriz de fidelidad por capacidad; ninguna etiqueta global oculta capacidades en nivel inferior.

## Puerta 2: Modelo

- Todos los contactos resuelven o quedan explicitamente no conectados/desconocidos.
- Enlaces internos aparecen en el grafo interno y no cortocircuitan redes externas.
- Reglas detectan endpoints ausentes, potencia-tierra, voltaje, polaridad, cruces y recursos exclusivos.
- Rutas nuevas preservan rutas previas y evitan recursos reservados.
- El runtime deriva conectividad desde topologia, no desde checkboxes aislados.
- Presupuesto de corriente, ampacidad, caida de tension, disipacion e inyeccion validado cuando la carga lo requiera.
- BOM usa estados `verified`, `verify` o `blocked` con MPN y mating MPN respaldados.

## Puerta 3: Multiinstancia

Prueba como minimo:

1. Estado inicial con una unidad.
2. Dos arrastres desde Biblioteca.
3. Tres instancias visibles y tres configuraciones/runtimes independientes.
4. Dos conexiones sucesivas persistentes.
5. Mover una instancia no mueve ni elimina las otras.
6. Recargar conserva posiciones, cables y configuraciones.

## Puerta 4: Fallos Y Migracion

- Conductor requerido ausente.
- Corto o cruce entre contactos.
- Dispositivo remoto desconectado.
- Artefacto vacio, malformado, incompatible o excesivo.
- `mcus: []`, rutas con valores `null`, objetos incompletos y documentos legacy.
- Ningun documento invalido se persiste antes de ser saneado o rechazado.
- Migraciones encadenadas, idempotentes y probadas mediante exportacion/importacion/recarga.

## Puerta 5: Navegador Y Visual

- `tsc`/lint, unit tests y build aprobados.
- E2E de la operacion principal en navegador real.
- Desktop y mobile cuando la aplicacion los soporta; documenta skips deliberados.
- Screenshot y muestreo de pixeles del canvas para descartar escena vacia.
- Objetos encuadrados, contactos visibles, textos dentro de contenedores y controles sin solapamiento.
- Arrastre, faders, botones, tooltips y seleccion de contactos no compiten por el mismo gesto.
- Inicia el servidor local y comprueba respuesta HTTP antes de entregar la URL.

## Puerta 6: Verificador Independiente

El verificador no edita. Debe inspeccionar codigo ademas de pruebas y ordenar hallazgos por severidad. Solicita especificamente:

- Reemplazos accidentales de arrays o singletons ocultos.
- Continuidad incompleta, cortos, cruces y nodos extra.
- Afirmaciones de firmware/emulacion no respaldadas.
- Importaciones que puedan persistir estado corrupto.
- Endpoints visuales desplazados o contactos no operables.
- Costes que escalen con `instancias x topologia x subpasos`.
- Cobertura ausente de los flujos principales.

Ante un hallazgo, agrega una reproduccion, repara, ejecuta pruebas relevantes y devuelve solo los parches al mismo verificador. No cierres con bloqueantes, altas ni medias que afecten correccion funcional. Los riesgos fisicos que requieren una unidad real pueden quedar documentados como bloqueos de compra o limites HIL.

## Informe Final

Por componente indica:

- Estado y nivel de fidelidad.
- Capacidades operables y no soportadas.
- Archivos/modulos principales.
- Pruebas y resultados.
- Fuentes oficiales clave.
- Incertidumbres antes de comprar o fabricar.
- URL local funcional.
