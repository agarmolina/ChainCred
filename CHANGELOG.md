# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-04-20

### Añadido
- **Cliente Unificado (client.ts)**: Implementación de un sistema de "enrutamiento" que permite alternar entre la generación masiva de datos (`CREAR`) y el reporte estadístico (`CONSULTAR`) mediante una variable de control.
- **Generador de Ecosistema**: Script automatizado que genera 10 transacciones reales, fondea cuentas temporales y crea un grafo de recomendaciones entre múltiples identidades.
- **Reporte Estadístico On-Chain**: Nueva funcionalidad de consulta que agrega datos de la blockchain para calcular promedios de rating y listar comentarios en tiempo real.
- **Idempotencia en Creación**: Lógica de verificación de existencia de cuenta (`getAccountInfo`) para evitar errores de duplicidad (0x0) en ejecuciones repetidas.

### Cambiado
- **Refactorización de Tests (anchor.test.ts)**: Mejora en la aserción del test de borrado para validar la inexistencia de la cuenta (`Account does not exist`) de forma segura, eliminando falsos negativos por latencia de saldo.
- **Flujo de Firmas**: Optimización de la función auxiliar de creación para soportar múltiples firmantes (`.signers([])`) cuando el autor no es la wallet principal de Playground.

### Corregido
- **Error de Tipado en Client**: Resolución de conflictos con el objeto `pg` mediante el uso de `web3.sendAndConfirmTransaction` y el acceso directo al `keypair` de la wallet.
- **Bug de Bucle**: Corrección de sintaxis en iteradores de TypeScript (`for...of`) que impedía el fondeo de cuentas aleatorias.

---

## [1.0.0] - 2026-04-19

### Añadido
- **Arquitectura Modular**: Separación de lógica en carpetas `instructions/`, `state/`, `error/`.
- **CRUD Completo**: Implementación de instrucciones `create`, `read`, `update` y `delete`.
- **Seguridad On-Chain**: Uso de PDAs con semillas deterministas `[b"endorsement", author, target]`.
- **Validaciones**: Atributos `has_one` para asegurar que solo el autor pueda modificar sus registros.
- **Gestión de Renta**: Implementación de `close` en la instrucción de borrado para recuperar SOL.
- **Tests**: Suite de pruebas completa en TypeScript cubriendo el ciclo de vida de los datos.
- **Documentación**: README técnico conteniendo Diagramas de arquitectura en Mermaid.

### Cambiado
- Refactorización del modelo monolítico a un modelo modular para facilitar la evolución y mantenibilidad del código.
- Migración de almacenamiento de vectores (`Vec<Endorsement>`) a cuentas individuales (PDAs) para mejorar la escalabilidad.

### Corregido
- Resolución de visibilidad de módulos en `lib.rs` mediante el uso de `pub use`.
- Ajuste de offsets en filtros `memcmp` para búsquedas precisas en el cliente.

---

## [0.1.0] - 2026-04-18

### Añadido
- Versión inicial del programa "Recomendaciones Profesionales" (ChainCred) con lógica básica de almacenamiento basada en vectores.
- Configuración inicial de Anchor y Solana Playground.

---

## Tips para mantener tu Changelog:

1.  **No pegues el log de Git:** El Changelog es para humanos, no para máquinas. Resume lo que hiciste, no pongas "commit: fix bug".
2.  **Usa verbos en pasado o imperativo:** "Añadido" (Added) o "Añadir" (Add) son los estándares.
3.  **Categorías:** Mantén siempre las secciones:
    * `Added` para nuevas funciones.
    * `Changed` para cambios en funciones existentes.
    * `Deprecated` para funciones que se eliminarán pronto.
    * `Removed` para funciones eliminadas.
    * `Fixed` para corrección de errores.
    * `Security` en caso de vulnerabilidades.

¡Con este archivo, tu repositorio se verá como el de un desarrollador senior de Solana! ¿Listo para el despliegue final?
