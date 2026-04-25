# ChainCred: Solana - DPES - Decentralized Professional Endorsement System

**ChainCred** es una plataforma de reputación profesional descentralizada construida sobre la blockchain de **Solana** utilizando el framework **Anchor**. El proyecto permite a los usuarios otorgar recomendaciones (endorsements) a otros profesionales de manera inmutable, transparente y eficiente en términos de costos.

## 🚀 Características Técnicas

Este proyecto implementa un flujo **CRUD completo** (Create, Read, Update, Delete) con una arquitectura optimizada para Web3:

* **Gestión de Estado mediante PDAs (Program Derived Addresses) Individuales:** A diferencia de modelos basados en vectores, cada recomendación se almacena en su propia cuenta independiente. Las direcciones se derivan de forma determinista usando las semillas: `[b"endorsement", autor_pubkey, receptor_pubkey]`. Se ha optado por elegir PDAs individuales sobre un Vector. Esto es debido a las limitaciones de tamaño de cuenta usando vectores (10KB) y así se evitan problemas de contención de escritura y concurrencia en Solana.
* **Eficiencia de Almacenamiento (Rent Management):** Implementación de la instrucción `delete` que utiliza el atributo `close` de Anchor, permitiendo al autor cerrar la cuenta y recuperar el SOL depositado por la renta (rent-exempt) una vez que la recomendación ya no es necesaria.
* **Seguridad On-Chain:** Uso de validaciones granulares mediante atributos `has_one` y errores personalizados (`error_code`) para garantizar que solo el autor original pueda modificar o eliminar su propia recomendación.
* **Consultas Optimizadas:** Capacidad de filtrado mediante `getProgramAccounts` y filtros `memcmp` de bajo nivel para buscar recomendaciones específicas por autor o receptor sin necesidad de indexadores externos.

## 🛠️ Estructura del Proyecto

El programa está organizado siguiendo las mejores prácticas de desarrollo en Rust:

* `/instructions`: Contiene la lógica lógica de negocio dividida en módulos (`create`, `update`, `delete`, `read`).
* `/state`: Define la estructura de datos `Endorsement` con un tamaño de memoria estrictamente definido.
* `/error`: Sistema de manejo de excepciones y mensajes de error personalizados.

## 🧪 Pruebas (Tests)

El proyecto incluye una suite de pruebas en **TypeScript** que valida:
1.  La creación exitosa de la PDA con datos correctos.
2.  La restricción de seguridad en la actualización de contenidos.
3.  La recuperación de fondos mediante el cierre de cuentas.
4.  La recuperación de datos mediante el filtrado de cuentas en la blockchain.

## 🛠️ Requisitos
* Playground de Solana (https://beta.solpg.io/)
* Rust
* Anchor Framework
* Solana CLI
* Node.js & TypeScript (Cliente de pruebas)

---

### Diagrama de Arquitectura (Mermaid)

Este diagrama muestra cómo interactúa el cliente con el programa y cómo se estructuran los datos en la blockchain de Solana.

```mermaid
graph TD
    %% Entidades Externas
    subgraph Cliente ["Entorno de Cliente (TS/JS)"]
        UserWallet["Wallet del Usuario (Autor)"]
        AnchorClient["Cliente Anchor (pg.program)"]
    end

    %% El Programa Solana
    subgraph SolanaProgram ["ChainCred Program (On-Chain)"]
        direction TB
        ProgEntry[EntryPoint]
        
        subgraph Instructions ["Instrucciones (instructions/)"]
            C_End[create_endorsement]
            U_End[update_endorsement]
            D_End[delete_endorsement]
            R_End[read_endorsement]
        end
        
        subgraph StateMgr ["Gestión de Estado (state.rs)"]
            EndStruct[Struct Endorsement]
        end
        
        subgraph ErrorMgr ["Manejo de Errores (error.rs)"]
            ErrCodes[ChainCredError Enum]
        end
    end

    %% Cuentas en la Blockchain
    subgraph Ledger ["Solana Ledger (Cuentas)"]
        direction LR
        PDA_1[("PDA Endorsement<br/>Seeds: auth, target")]
        SystemProg[("System Program<br/>(Creación/Renta)")]
    end

    %% Interacciones
    UserWallet ==>|Firma TX| AnchorClient
    AnchorClient ==>|Llamada RPC| ProgEntry
    
    %% Flujo Interno del Programa
    ProgEntry --> Instructions
    Instructions -->|Define Datos| StateMgr
    Instructions -->|Valida/Lanza| ErrorMgr
    
    %% Interacción con Cuentas
    C_End -->|init & payer| PDA_1
    C_End -.->|Invoca| SystemProg
    U_End -->|mut & has_one| PDA_1
    D_End -->|close & has_one| PDA_1
    R_End -->|view / fetch| PDA_1

    %% Estilos de Nodos
    classDef external fill:#f9f,stroke:#000,stroke-width:2px,color:#000;
    classDef program fill:#d4f1f4,stroke:#000,stroke-width:2px,color:#000;
    classDef ledger fill:#fff3cd,stroke:#000,stroke-width:1px,stroke-dasharray: 5 5,color:#000;
    
    class UserWallet,AnchorClient external;
    class SolanaProgram program;
    class PDA_1,SystemProg ledger;

    %% Estilo de Flechas en Negro
    linkStyle default stroke:#000,stroke-width:2px;
    linkStyle 0,1 stroke:#000,stroke-width:3px;
```


---

## 🛡️ Descripción Detallada de la Arquitectura

La arquitectura de **ChainCred** sigue un modelo descentralizado de "un usuario, muchas cuentas", diseñado para maximizar la escalabilidad y minimizar la contención de datos en la red Solana.

### 1. El Cliente (Frontend/Test)
El cliente interactúa con la blockchain mediante llamadas RPC (Remote Procedure Call) a través del framework Anchor. El usuario (Autor) debe firmar cada transacción de escritura (`create`, `update`, `delete`), lo que garantiza la autenticidad de la recomendación.

### 2. Estructura Modular del Programa
El programa está organizado en módulos de Rust para una mayor mantenibilidad y seguridad:

* **`instructions/`**: Contiene la lógica de negocio. Cada instrucción CRUD (ej. `create_endorsement`) define las cuentas que requiere y las validaciones (restricciones) necesarias antes de ejecutar la lógica.
* **`state/`**: Define el diseño de memoria de la cuenta `Endorsement`. Esto incluye el uso de `InitSpace` para calcular automáticamente el tamaño de la cuenta, asegurando que se asigne el espacio exacto (discriminador + pubkeys + rating + string).
* **`error/`**: Un sistema centralizado de errores personalizados (`error_code`). Esto permite proporcionar feedback claro al cliente si una validación falla (ej. si el rating es inválido o si un usuario no autorizado intenta editar).

### 3. Modelo de Cuentas (PDAs)
Este es el núcleo técnico del proyecto. En lugar de usar una única cuenta con una lista de recomendaciones (modelo O(N) en lectura/escritura), **ChainCred** utiliza **Program Derived Addresses (PDAs)**. Por lo que en lugar de almacenar todas las recomendaciones en una sola cuenta, cada recomendación se almacena en su propia cuenta derivada. Esto tiene varias ventajas:

* **Derivación**: La dirección de cada cuenta se genera mediante las semillas [b"endorsement", autor_pubkey, receptor_pubkey].
* **Seguridad**: Al usar estas semillas, el programa garantiza que un autor solo pueda crear una cuenta específica para un receptor, evitando spam o duplicados.

* **Derivación Determinista:** Cada recomendación es su propia cuenta en la blockchain. Su dirección se genera matemáticamente a partir del ID del programa y semillas específicas: `[b"endorsement", autor_pubkey, receptor_pubkey]`.
* **Ventajas:**
    * **Escalabilidad Total:** No hay límite en el número de recomendaciones que el sistema puede gestionar.
    * **Escritura Concurrente:** Diferentes autores pueden crear recomendaciones simultáneamente sin bloquearse entre sí.
    * **Validación Automática:** Al derivar la dirección con la llave del receptor (`target`), el programa valida automáticamente a quién va dirigida la recomendación sin necesidad de lógica extra.

### 4. Ciclo de Vida y Renta (Rent-Exempt)
El proyecto optimiza la gestión eficiente de los recursos on-chain:

1.  **Creación:** Al crear una `Endorsement`, el Autor deposita SOL para que la cuenta sea exenta de renta.
2.  **Cierre:** La instrucción `delete` utiliza el atributo `close` de Anchor. Esto marca la cuenta para ser eliminada al final de la transacción y transfiere el SOL de la renta de vuelta a la wallet del Autor. Esto evita la acumulación de "cuentas basura" en el ledger de Solana y recupera costos para el usuario.

---

## 🛠️ Guía de Uso del Cliente (client.ts)

El archivo `client.ts` ha sido diseñado como una herramienta integral para la gestión y auditoría del programa. Permite alternar entre la generación de datos de prueba y la consulta de métricas en tiempo real.

### Cómo ejecutar las funciones:

1.  Abre el archivo `client.ts` en Solana Playground.
2.  Localiza la **línea 11** del código:
    ```typescript
    const ACCION_A_EJECUTAR: "CREAR" | "CONSULTAR" = "CREAR";
    ```
3.  **Para Poblar la Red:**
    * Cambia el valor a `"CREAR"`.
    * Haz clic en el botón **Run**.
    * El script generará 4 identidades aleatorias, las fondeará con SOL y ejecutará 10 transacciones de recomendación cruzada con la cuenta principal y entre ellas.

4.  **Para Ver Estadísticas:**
    * Cambia el valor a `"CONSULTAR"`.
    * Haz clic en el botón **Run**.
    * El script escaneará la blockchain y generará un reporte con el rating promedio, total de mensajes y un ranking de comentarios recibidos por tu wallet.

### 🔄 Flujo de Datos del Sistema

El siguiente diagrama describe cómo el `client.ts` interactúa con el programa dependiendo de la configuración seleccionada:

```mermaid
graph TD
    Start((Inicio)) --> Decision{¿Acción?}
    
    %% Rama de Creación
    Decision -- "CREAR" --> GenKeys[Generar 4 Keypairs Aleatorios]
    GenKeys --> Airdrop[Transferir SOL desde Mi Wallet]
    Airdrop --> LoopCreate[Bucle: 10 Transacciones]
    LoopCreate --> AuthCheck{¿PDA existe?}
    AuthCheck -- No --> RPC_C[Llamada rpc.createEndorsement]
    AuthCheck -- Sí --> Skip[Saltar para evitar 0x0]
    RPC_C --> EndC((Fin Creación))
    Skip --> EndC

    %% Rama de Consulta
    Decision -- "CONSULTAR" --> FetchAll[Llamada account.endorsement.all]
    FetchAll --> Filter[Filtrar Datos por Mi Wallet]
    Filter --> Stats[Calcular Promedios y Ranking]
    Stats --> Log[Imprimir Reporte en Consola]
    Log --> EndQ((Fin Consulta))

    %% Estilos
    style Start fill:#f9f,stroke:#333
    style EndC fill:#d4f1f4,stroke:#333
    style EndQ fill:#d4f1f4,stroke:#333
    style Decision fill:#fff3cd,stroke:#333
```

### Explicación del Flujo:

1.  **Lógica de Decisión:** El script actúa como un orquestador. No es necesario tener varios archivos; la variable de control dirige el flujo hacia la generación de tráfico o hacia la analítica.
2.  **Protección de Estado:** En el flujo de creación, se incluye una validación de seguridad (AuthCheck) que verifica la existencia de la cuenta en la blockchain antes de intentar inicializarla, garantizando que el script sea **idempotente**.
3.  **Analítica Descentralizada:** En el flujo de consulta, el cliente procesa los datos "on-the-fly". Esto demuestra cómo Solana permite obtener información compleja (promedios, filtrados) directamente del Ledger de forma eficiente.

---

## 🧪 Pruebas Automatizadas (anchor.test.ts)

Para validar la integridad del código tras cualquier modificación, se puede ejecutar la suite de pruebas técnica:

* **Comando:** Haz clic en el botón **Test** de Playground.
* **Cobertura:**
    * **Creación:** Validación de la inicialización de PDAs.
    * **Actualización:** Prueba de permisos y modificación de estado.
    * **Filtrado:** Verificación del offset de memoria en búsquedas `memcmp`.
    * **Cierre:** Validación del cierre de cuenta y recuperación de renta (Rent-Exempt).

---

## Arquitectura Agnóstica del Cliente
La arquitectura permite que el cliente sea **agnóstico**; es decir, que el mismo programa sirva tanto para un administrador que genera tráfico como para un usuario final que solo quiere ver su perfil.

