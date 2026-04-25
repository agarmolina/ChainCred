/*
 * @title: ChainCred - Sistema de Recomendaciones Profesionales en Solana
 * @description: DPES - Decentralized Professional Endorsement System - Un sistema de recomendaciones profesionales descentralizado en Solana. El programa permite a los usuarios crear perfiles profesionales, agregar recomendaciones y ver sus perfiles.
 * @author: agarmolina (Twitter/GitHub)
 * @date: 2026-04-19
 * @version: 1.0.0
 *
 * @license: MIT (o la licencia correspondiente)
 *
 * @security: Este programa no ha sido auditado. Úselo bajo su propio riesgo.
 *
 * @program_id: 8kUbQcKh7gjCqyTVy3FPaZzYLfx4yrUWGpXiSkBeH8m2
 */

/*
 --- SECURITY CONTACT INFORMATION ---
 Name: ChainCred
 Project URL: https://www.chain-cred.com
 Contacts: email:agarmolina@gmail.com
 Policy: https://www.chain-cred.com/security-policy
 Source Code: https://github.com/agarmolina/chaincred
 ------------------------------------
*/

// Usar anchor_lang para desarrollar el programa en Solana. 
// Anchor es un framework que facilita el desarrollo de programas en Solana al proporcionar macros y herramientas para manejar cuentas, instrucciones y errores de manera más sencilla. 
use anchor_lang::prelude::*;

// Aquí importamos los módulos de instrucciones y estado. 
// Esto nos permite organizar mejor el código, separando la lógica de cada instrucción y la definición de los datos en archivos diferentes.
pub mod instructions; // Aquí definimos las instrucciones CRUD (create, read, update y delete) para manejar las Endorsements. Cada instrucción tiene su propio archivo para mantener el código limpio y organizado.
pub mod state; // Aquí definimos los structs que representan las cuentas en Solana, como el struct Endorsement que representa la cuenta donde se almacenan las recomendaciones. Cada struct tiene su propio archivo para mantener el código limpio y organizado.
pub mod error; // Aquí definimos los errores personalizados para nuestro programa.

// Esto trae todo lo que se exporta en el pub use anterior
// Nota importante: debe ser pub también, porque si no el compilador da errores aunaque compile.
// Debido a una discrepancia conocida entre el servidor de lenguaje de Solana Playground y el compilador de Anchor al manejar módulos locales
pub use instructions::*;
pub use state::*;
pub use error::*;

// Este es el Solana Program ID generado por Anchor. 
// Es la dirección única del contrato en la red.
// Este espacio se llena automaticamente al hacer el "build"
declare_id!("8kUbQcKh7gjCqyTVy3FPaZzYLfx4yrUWGpXiSkBeH8m2");

#[cfg(not(feature = "no-entrypoint"))]
security_txt! {
    // Información obligatoria
    name: "ChainCred",
    project_url: "https://www.chain-cred.com",
    contacts: "email:agarmolina@gmail.com, twitter: @agarmolina",
    policy: "https://www.chain-cred.com/security-policy",

    // Información opcional pero recomendada
    preferred_languages: "es, en",
    source_code: "https://github.com/agarmolina/chaincred",
    source_revision: "v1.0.0",
    notes: "Sistema de recomendaciones profesionales para certificación de Solana."
}

#[program]
pub mod chain_cred {
    use super::*; // Importa todas los structs y enums definidos fuera del módulo.

    //////////////////////////// Instruccion: Crear Endorsement /////////////////////////////////////
    /*
    Permite la creacion de una PDA (Program Derived Adress), un tipo especial de cuenta en solana que permite prescindir del uso de llaves privadas para la firma de transacciones. 

    Esta cuenta contendrá el objeto (struct) de tipo Endorsement donde podremos almacenar los perfiles de usuario. 
    La creacion de la PDA depende de 3 cosas:
        * Wallet address 
        * Program ID 
        * string representativo, regularmente relacionado con el nombre del proyecto
    
    La explicacion de esto continua en el struct SetEndorsement

    Parametros de entrada:
        * rating -> valoración de la Endorsement -> tipo numérico entre 1 y 5
        * comment -> comentario de la Endorsement -> string
     */
    pub fn create_endorsement(ctx: Context<CreateEndorsement>, target: Pubkey, rating: u8, comment: String) -> Result<()> {
        instructions::create::exec(ctx, target, rating, comment)
    }

    //////////////////////////// Instruccion: Actualizar Endorsement /////////////////////////////////////
    /*
    Permite actualizar el contenido de una Endorsement. Solo el autor de la Endorsement puede actualizarla, esto se valida automaticamente mediante el has_one en el struct UpdateEndorsement.
    
    Parametros de entrada:
        * new_rating -> nueva valoración de la Endorsement -> tipo numérico entre 1 y 5
        * new_comment -> nuevo comentario de la Endorsement -> string
     */
    pub fn update_endorsement(ctx: Context<UpdateEndorsement>, new_rating: u8, new_comment: String) -> Result<()> {
        instructions::update::exec(ctx, new_rating, new_comment)
    }

    //////////////////////////// Instruccion: Eliminar Endorsement /////////////////////////////////////
    /*
    Permite eliminar el contenido de una Endorsement. Solo el autor de la Endorsement puede eliminarla, esto se valida automaticamente mediante el has_one en el struct DeleteEndorsement.
    
    Parametros de entrada:
        * no tiene, solo se necesita el contexto para validar la identidad del autor y la existencia de la Endorsement
     */
    pub fn delete_endorsement(ctx: Context<DeleteEndorsement>) -> Result<()> {
        instructions::delete::exec(ctx)
    }

    //////////////////////////// Instruccion: Visualizar Endorsements /////////////////////////////////////
    /*
    Permite visualizar el contenido de una Endorsement. Solo el autor de la Endorsement puede eliminarla, esto se valida automaticamente mediante el has_one en el struct DeleteEndorsement.
    
    Parametros de entrada:
        * no tiene, solo se necesita el contexto para validar la identidad del autor y la existencia de la Endorsement
     */
    pub fn read_endorsement(ctx: Context<ReadEndorsement>) -> Result<()> {
        let endorsement = &ctx.accounts.endorsement;
        msg!("Autor: {:?}", endorsement.author);
        msg!("Rating: {}", endorsement.rating);
        msg!("Comentario: {}", endorsement.comment);
        Ok(())
    }
}

