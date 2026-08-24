---
name: circuit-twin-component-factory
description: Investiga componentes electronicos y los convierte, individualmente o por lotes, en gemelos digitales funcionales integrados al simulador de circuitos. Usar cuando el usuario entregue placas, modulos, sensores, actuadores, cables o perifericos y solicite investigacion tecnica, modelado, firmware conductual, conexiones, UI, pruebas y verificacion multiagente.
---

# Fabrica De Gemelos De Componentes

Convierte cada componente solicitado en una rebanada vertical verificable: evidencia, modelo fisico, topologia, comportamiento, visualizacion, interaccion, migracion y pruebas. Conserva la arquitectura y el lenguaje visual existentes del simulador salvo que el usuario pida cambiarlos.

## Preparacion

1. Localiza el repositorio y lee primero su arquitectura, catalogo, dominio, estado, motores, escena 3D, inspector y pruebas. El repositorio habitual es `C:\b2me\simulador de circuitos\ia-studio-l5`, pero no asumas que nunca sera reubicado.
2. Revisa implementaciones de referencia que el usuario haya dejado en el proyecto. Extrae capacidades perdidas, no su arquitectura ni su diseno completo.
3. Normaliza la lista solicitada: fabricante, modelo exacto, revision, variante, cantidad, accesorios y dependencias. No mezcles variantes por parecido visual.
4. Ordena el lote por dependencias. Integra primero alimentacion, adaptadores o buses compartidos cuando otros componentes dependan de ellos.

Aplica un gate de identidad antes de integrar. Si modelo, encapsulado, revision o accesorio cambian pinout, voltaje, mecanica o firmware, elige una de estas salidas: obtener la aclaracion desde evidencia local/oficial, crear variantes separadas, o dejar el componente `bloqueado`. No completes la identidad por inferencia comercial. Cada variante usa un `variantId` estable derivado de fabricante, familia, modelo/SKU y revision; una instancia nunca cambia de variante silenciosamente.

Lee [references/component-dossier.md](references/component-dossier.md) para construir el expediente tecnico. Lee [references/simulator-integration.md](references/simulator-integration.md) antes de editar el simulador. Usa [references/verification-gates.md](references/verification-gates.md) para cerrar cada componente.

## Orquestacion Multiagente

Cuando la delegacion este disponible, el pedido de usar esta habilidad autoriza el flujo multiagente para el trabajo solicitado. El agente principal es el orquestador y conserva la responsabilidad de integrar y decidir.

- **Investigador tecnico:** busca fuentes primarias oficiales, esquemas, datasheets, erratas, repositorios de firmware, ejemplos, licencias y mecanica. Entrega afirmaciones con URL y nivel de evidencia; no edita el producto.
- **Modelador:** propone identidad, jerarquia de partes, conectores, contactos, redes internas, protocolos y niveles de fidelidad. Puede editar solamente archivos de catalogo/dominio asignados.
- **Integrador:** implementa runtime, estado, UI, escena y migraciones dentro de un conjunto de archivos no compartido con otros agentes.
- **Probador:** crea reproducciones y pruebas de contratos observables. No debilita aserciones para obtener verde.
- **Verificador independiente:** inspecciona codigo y comportamiento sin editar. Busca cortos, extremos inexistentes, reemplazo de instancias, afirmaciones de firmware falsas, importaciones corruptas, rendimiento y regresiones visuales.
- **Reparador:** se activa solo ante hallazgos concretos; agrega o conserva la reproduccion, corrige el modulo afectado y devuelve el resultado al verificador.

Asigna escrituras disjuntas. No delegues el siguiente bloqueo inmediato si el orquestador puede resolverlo mas rapido. Los agentes de investigacion y modelado pueden trabajar en paralelo; la integracion comienza cuando la identidad y los contratos minimos son suficientemente claros.

Cada agente entrega un bloque estructurado: `scope`, `inputs`, `claimsOrChanges`, `files`, `tests`, `unknowns`, `blockingFindings` y `handoff`. El reparador agrega `reproduction` y el verificador agrega `verdict`. Si la delegacion no esta disponible, el orquestador ejecuta los mismos roles secuencialmente y conserva sus puertas; no omite la revision por presentarla como un solo agente.

## Fidelidad Honesta

Etiqueta cada capacidad con el nivel realmente implementado:

- `L0 documentado`: identidad, geometria, partes, contactos, limites y buses respaldados por evidencia.
- `L1 conductual`: maquina de estados determinista y protocolos reproducibles; no ejecuta bytes de firmware arbitrarios.
- `L2 emulado`: ejecuta instrucciones con un emulador integrado y probado para ese target.
- `L3 HIL`: opera hardware real mediante un puente medido y controlado.
- `L4 calibrado`: tiempos, energia y senales comparados con instrumentos y una revision fisica identificada.

Un archivo BIN/ELF importado es metadato en L1. No afirmar que su firmware, CPU, radio, PHY, camara o FPGA estan emulados si solo existe un perfil conductual. Las fotos de vendedor sirven para identificar candidatos, no para certificar revision, pinout o poblacion.

Registra fidelidad como matriz `variantId x capability`, no como una sola etiqueta optimista por componente. El resumen puede indicar el nivel minimo o dominante, pero debe listar capacidades que queden en niveles inferiores.

## Integracion Por Componente

Entrega en una sola vertical:

1. Definicion inmutable del dispositivo y manifiesto de evidencia.
2. Jerarquia de chips, subsistemas e interconexiones internas, separada de las redes electricas externas.
3. Conectores estandar y contactos individuales con direccion, voltaje, protocolo, genero, paso, keying y estado de compra.
4. Configuracion y runtime por `instanceId`, sin singleton cuando pueden existir varias unidades.
5. Comportamiento determinista de potencia, reset, arranque, buses, fallos y telemetria pertinente.
6. Componente TSX/3D consistente con el diseno existente, contactos operables, zonas de clic utilizables y tooltips con linea directriz que no bloqueen controles.
7. Biblioteca que copia al arrastrar; arbol del proyecto que identifica o mueve instancias existentes. Dos arrastres deben conservar ambas copias.
8. Cables persistentes por endpoint `instanceId/connectorId/contactId`, con calibre, longitud, pares, terminaciones y reglas electricas. Una conexion nueva no reemplaza las anteriores.
9. Migracion defensiva de documentos antiguos o malformados antes de persistirlos.
10. Documentacion de limites, fuentes y trabajo necesario para elevar fidelidad.

Para logica de dominio establecida usa motores o librerias probadas cuando esten disponibles. Para entradas del navegador, como webcam o camara IP, modela permisos, CORS, formatos y estados de error reales.

## Lotes

Mantiene una tabla de avance interna por componente: `identificado`, `documentado`, `modelado`, `integrado`, `probado`, `verificado`, `bloqueado`. Trabaja por verticales terminadas; no declares completado todo el lote porque varios esqueletos compilen.

Reutiliza patrones y tipos comunes solo cuando reduzcan complejidad real. Cada componente conserva su propia revision, fuentes, runtime, diagnosticos y pruebas. Los dispositivos complejos pueden contener sistemas enteros mediante partes, subsistemas, puertos internos y enlaces jerarquicos sin aplanarlos en un unico bloque.

## Cierre

No declarar terminado un componente hasta superar las puertas de verificacion y el pase independiente. Si el verificador encuentra un fallo de correccion, reabre ese componente, repara y solicita una nueva revision limitada a los hallazgos.

En el resultado informa por componente: variante exacta, matriz de fidelidad por capacidad, funciones operables, conexiones/cables soportados, pruebas ejecutadas, fuentes oficiales principales, incertidumbres fisicas y URL local del simulador. Distingue con claridad lo funcional hoy de L2/HIL pendiente.
