# Contrato De Integracion Del Simulador

Descubre primero los nombres y rutas actuales. En el repositorio de referencia las responsabilidades suelen estar separadas asi:

- `src/domain`: contratos de proyecto, hardware y dispositivos complejos.
- `src/catalog`: definiciones inmutables, manifiestos y proyecto inicial.
- `src/engine`: topologia, runtime, validacion, ruteo, protocolos y layouts.
- `src/state`: acciones atomicas, persistencia, migracion y runtimes por instancia.
- `src/scene`: representacion 3D, interaccion, arrastre, contactos y cables.
- `src/features`: biblioteca, inspector, diagnosticos y flujos de usuario.
- `tests/unit` y `tests/e2e`: contratos y pruebas de navegador.

Sigue la arquitectura real si estas rutas cambian.

## Invariantes De Datos

- Una `DeviceDefinition` describe el tipo; una `DeviceInstance` describe cada unidad colocada.
- Nunca uses `find(definitionId)` en un renderer que deba soportar copias. Renderiza todas las instancias y busca por ID dentro del componente individual.
- Crea IDs unicos y configuracion/runtime independientes para cada copia.
- No reemplaces arrays completos al agregar rutas, cables o instancias. Fusiona por identidad declarada y conserva lo no afectado.
- Los endpoints externos siempre incluyen `instanceId`, `connectorId` y `contactId`.
- Las interconexiones internas viven en un grafo distinto de las redes electricas externas.
- Una bandera UI no puede forzar continuidad, link, potencia o protocolo. El runtime consulta la topologia compilada.
- Compila o memoriza topologia a la granularidad adecuada; no la recompiles dentro de cada subpaso de cada runtime.

## Biblioteca Y Arrastre

- Arrastrar desde **Biblioteca** usa semantica `copy` y crea una nueva instancia.
- Pulsar una entrada de Biblioteca puede crear otra instancia en una posicion libre cuando ese patron exista.
- Arrastrar una fila de **Dispositivos** usa semantica `move` para esa instancia, claramente distinguible de Biblioteca.
- El drop debe aceptar MIME propio y un fallback `text/plain`, comprobar los limites del canvas y proyectar sobre el plano de trabajo.
- El renderer debe mostrar simultaneamente todas las copias, aunque compartan definicion.

## Conexion E Interaccion

- Los contactos visibles seleccionan el contacto exacto y tienen una zona de clic util sin agrandar la geometria visible.
- Dos selecciones consecutivas pueden crear un cable; Escape cancela el origen pendiente.
- Impide duplicados exactos, pero permite varias conexiones distintas y varios cables por proyecto.
- Anima actividad solo cuando el runtime/topologia la justifique. La animacion no certifica corriente o integridad de senal.
- El extremo visual del conductor coincide con el contacto; separa curvas en el tramo medio, no desplazando el endpoint.
- Los tooltips usan `pointer-events: none`, tipografia legible y una linea directriz hacia un punto alejado del control.
- Modos de colocacion o movimiento deben ser explicitos para no secuestrar potenciometros, faders, botones o pines.

## Migracion Y Validacion

- Incrementa una version de esquema explicita cuando cambie el contrato persistido.
- Encadena migraciones version por version; no saltes directamente desde cualquier documento a la forma actual con supuestos ocultos.
- Cada migracion debe ser idempotente: aplicarla dos veces produce el mismo documento que aplicarla una vez.
- Prueba ida y vuelta donde sea posible: exportar, importar, recargar y conservar IDs, variantes, posiciones, cables y configuraciones.
- Valida profundamente arrays y objetos importados antes de persistir o ejecutar diagnosticos.
- Repara configuraciones ausentes con defaults por cada instancia compatible.
- Descarta o rechaza rutas, artefactos, endpoints y configuraciones malformadas de manera determinista.
- Una importacion fallida no debe sobrescribir el ultimo documento valido de `localStorage`.
- Los diagnosticos deben distinguir bloqueo de simulacion, bloqueo de compra, warning e informacion.

No migres una instancia a otro `variantId` automaticamente. Si una definicion antigua no identifica revision suficiente, conserva una variante legacy/desconocida o bloquea la conversion hasta disponer de evidencia.

## Componentes Complejos

Representa SoC, FPGA, memorias, PHY, codecs, sensores y adaptadores como partes/subsistemas con puertos internos. Conserva buses, width, protocolo y evidencia. No unas automaticamente un puerto interno con todos los contactos de un conector; modela la relacion documentada al nivel correcto.
