# Expediente Tecnico Por Componente

Construye este expediente antes de consolidar el modelo. Puede vivir como tipos TS y documentacion; no necesita copiar literalmente esta plantilla.

## Identidad

- Fabricante, familia, modelo, SKU y variante exacta.
- Revision de PCB, revision de silicio y marcas visibles.
- Estado de cada dato: `documented`, `inferred`, `seller-claimed`, `measured`, `unknown`.
- Conflictos entre anuncio, fotografia, esquema, BOM y unidad fisica.
- `variantId` estable con forma equivalente a `fabricante.familia.modelo.revision`; no incluye cantidad ni ID de instancia.

La evidencia de familia puede heredarse a una variante solo si la fuente declara que aplica a esa revision/SKU. La evidencia de una variante o clon no asciende automaticamente a toda la familia. Registra excepciones y campos sobrescritos.

## Evidencia

Prioridad:

1. Pagina y documentacion oficial del fabricante.
2. Datasheet, esquema, BOM, plano mecanico, pinout y errata oficiales.
3. Repositorio oficial de firmware, SDK, ejemplos y archivos de placa.
4. Documentacion del fabricante de cada chip relevante.
5. Medidas o fotografias de la unidad real.
6. Fuentes comunitarias o comerciales, marcadas como no autoritativas.

Registra URL, propietario, fecha/version cuando exista, licencia y afirmaciones que respalda. No cites una fuente para una afirmacion que no contiene.

## Modelo Fisico

- Dimensiones, orientacion, agujeros, conectores y pin 1.
- Chips, memorias, reguladores, osciladores, transceptores, sensores y actuadores.
- Rieles de alimentacion, secuencia, consumo, tolerancias y limites absolutos.
- Conectores: familia, serie/MPN si se conoce, genero, filas, posiciones, paso, keying y mating part.
- Contactos: numero, nombre, red, direccion, voltaje, pull, tipo analogico/digital/diferencial y multiplexacion.
- Cables: straight/crossover, pares trenzados, blindaje, calibre, longitud, polaridad y terminaciones.
- Presupuesto electrico: corriente tipica y maxima por riel/carga, corriente de arranque, ampacidad de cable/conector, caida de tension, disipacion, temperatura y puntos de inyeccion.

No conviertas paso + numero de pines en una serie comercial exacta sin evidencia. Marca la compra como `blocked` o `verify` cuando falte fabricante, keying o polaridad.

## Compra Y Sustitucion

Cada item comprable conserva `status`, `region`, `quantity`, `manufacturer`, `mpn`, `matingMpn`, `supplierUrl`, `verifiedAt`, `evidenceSourceIds` y `substitutes`. Usa:

- `verified`: MPN, mating part, polaridad/keying y limites aplicables estan respaldados para la variante.
- `verify`: existe un candidato razonable, pero falta una medida, marca, revision o compatibilidad.
- `blocked`: comprar o fabricar puede danar el sistema o no existe identidad suficiente.

Un sustituto debe cumplir geometria, electrica, ambiente y ciclo de vida; no basta igualar nombre o paso.

## Arquitectura Interna

- Jerarquia de subsistemas y partes.
- Puertos internos de chips y enlaces entre ellos.
- Protocolos, anchos, clocks, lanes y senales.
- Recursos compartidos y conflictos de multiplexacion.
- Separacion entre enlaces internos logicos y contactos electricos externos.

## Firmware Y Protocolos

- Boot ROM, bootloader, particiones, formatos y direcciones relevantes.
- SDK/toolchain, repositorio, ejemplos, configuraciones y licencia.
- Perifericos que el firmware espera y asignacion de pines.
- Protocolos y estados: reset, enumeracion, negociacion, timeout, errores y recuperacion.
- Backend implementado y nivel L0-L4.
- Artefactos aceptados y si sus bytes se ejecutan realmente.

Registra una fila de fidelidad por capacidad: `variantId`, `capabilityId`, `level`, `implementation`, `executesArtifactBytes`, `evidenceSourceIds`, `limitations` y `verificationRequired`.

## Escenarios De Prueba

Incluye como minimo:

- Alimentacion nominal, apagado, reset y brownout cuando corresponda.
- Arranque valido, artefacto vacio, incompatible o demasiado grande.
- Conexiones correctas, conductor ausente, corto, cruce, polaridad o voltaje incorrectos.
- Dos o mas instancias con estado independiente.
- Protocolos felices, timeout y dispositivo remoto ausente.
- Importacion y migracion de documentos previos o malformados.
- Limites de rendimiento proporcionales a la cantidad esperada de instancias.

## Entrega Del Investigador

El investigador devuelve hechos atomicos con `claim`, `source`, `evidenceStatus`, `affectedModelField` y `openQuestion`. El orquestador decide que entra al modelo; no debe pegar sin revision una descripcion comercial generada por IA.
