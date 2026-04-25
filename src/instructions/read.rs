use anchor_lang::prelude::*;
use crate::state::Endorsement; // Para que encuentre el struct Endorsement
//use crate::error::ChainCredError; // Para que encuentre los errores

#[derive(Accounts)]
pub struct ReadEndorsement<'info> {
    // Solo lectura: no requiere firmante ni es mutable
    pub endorsement: Account<'info, Endorsement>,
}