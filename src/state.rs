use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Endorsement {
    pub author: Pubkey,    // Quien escribe
    pub target: Pubkey,    // Quien recibe
    pub rating: u8,        // 1 a 5
    #[max_len(200)]
    pub comment: String,   // El texto
    pub bump: u8,          // Para validación de la PDA
}