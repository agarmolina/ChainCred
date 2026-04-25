use anchor_lang::prelude::*;
use crate::state::Endorsement; // Para que encuentre el struct Endorsement
//use crate::error::ChainCredError; // Para que encuentre los errores

#[derive(Accounts)]
pub struct DeleteEndorsement<'info> {
    #[account(mut)]
    pub author: Signer<'info>,

    #[account(
        mut,
        close = author, // <--- Esto borra la cuenta y envía el SOL al autor
        seeds = [b"endorsement", author.key().as_ref(), endorsement.target.as_ref()],
        bump = endorsement.bump,
    )]
    pub endorsement: Account<'info, Endorsement>,
}

pub fn exec(_ctx: Context<DeleteEndorsement>) -> Result<()> {
    msg!("Endorsement eliminado con éxito.");
    Ok(())
}