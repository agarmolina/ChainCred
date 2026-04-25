# Solana WayLearn BootCamp para Principiantes: Proyecto de Certificación

## El Proyecto: "ChainCred" (Recomendaciones On-Chain)

Descripción: Se propone un **"DPES - Decentralized Professional Endorsement System"** (Sistema de Recomendaciones Profesionales Descentralizado). Es sencillo, elegante y funcional para Web3, y técnicamente perfecto para un CRUD

La idea es que un usuario pueda dejar una reseña o "endorsement" sobre las habilidades de otro usuario. Es un CRUD puro:

* **Create:** Un usuario escribe una recomendación para un amigo (paga la renta del espacio).
* **Read:** Cualquiera puede consultar las recomendaciones asociadas a una Wallet.
* **Update:** El autor puede editar el texto de la recomendación (si se equivocó en algo).
* **Delete:** El autor puede borrar la recomendación para recuperar sus SOL de la renta.

---

### Por qué es perfecto para Solana:

1.  **Uso de PDAs (Program Derived Addresses):** Es la oportunidad de oro para usar semillas como `[b"endorsement", autor_pubkey, receptor_pubkey]`. Esto garantiza que un autor solo pueda dejarle una reseña a una persona específica.
2.  **Manejo de Memoria:** Obliga a definir un tamaño fijo para el string del comentario (ej. 200 caracteres), lo cual es fundamental en el desarrollo con Anchor.
3.  **Utilidad Real:** Es básicamente un "LinkedIn descentralizado" minimalista.

---

### Estructura de Datos (El "State")

En Solana, los datos viven en cuentas. La estructura en **Anchor** se vería algo así:

```rust
#[account]
pub struct Endorsement {
    pub author: Pubkey,    // 32 bytes
    pub target: Pubkey,    // 32 bytes
    pub rating: u8,        // 1 byte (1-5 estrellas)
    pub comment: String,   // ~200 bytes
    pub bump: u8,          // 1 byte
}
```



---

### Hoja de Ruta Rápida (Para ahorrar tiempo)

* **Paso 1: Setup con Anchor.** Usar `anchor init chaincred`. No desarrollar el frontend hasta que el programa funcione.
* **Paso 2: Instrucción `initialize`.** Aquí se crea la cuenta del endorsement usando los `seeds` para que la dirección sea única y predecible.
* **Paso 3: Instrucción `update`.** Validar que el `signer` sea el mismo `author` guardado en la cuenta. Si no es él, se lanza un error personalizado.
* **Paso 4: Instrucción `delete`.** Usar el atributo `close = author` en Anchor. Esto cierra la cuenta y envía el SOL de vuelta al creador automáticamente.
* **Paso 5: Frontend Básico.** Usar el template de `create-solana-dapp` para conectar la wallet y mostrar una lista de las cuentas filtradas por la Pubkey del receptor.

### Tips para la Certificación:
* **Errores Personalizados:** Agregar un enum de errores (ej. `CommentTooLong`, `Unauthorized`). Importante el manejo de errores.
* **Seguridad:** Asegúrar de que solo el autor pueda borrar o editar. Es el fallo de seguridad más común en los proyectos.
* **Documentación:** 

    * Comentar el código con claridad. Explicar cada paso en los handlers de Anchor.
    * Disponer de un README detallado que explique la lógica del programa, cómo desplegarlo y cómo interactuar con él desde el frontend.
    * Disponer de un CHANGELOG.md que documente cada cambio importante durante el desarrollo.
    * Crear un diagrama simple de la estructura de datos y las interacciones entre cuentas, para incluirlo en el README.md.
    * Crear un video corto (1-2 minutos) explicando el proyecto, la arquitectura y mostrando una demo rápida.

* **Testing:** Escribir tests unitarios para cada instrucción. Esto es crucial para demostrar que el programa funciona correctamente y maneja los casos de error.
