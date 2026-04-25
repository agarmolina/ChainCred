use anchor_lang::prelude::*;
use crate::state::Endorsement;
use crate::error::ChainCredError;

#[derive(Accounts)]
#[instruction(target: Pubkey)] // Pasamos el target como argumento para la semilla
pub struct CreateEndorsement<'info> {
    #[account(mut)]
    pub author: Signer<'info>,

    #[account(
        init,
        payer = author,
        space = 8 + Endorsement::INIT_SPACE,
        // Semilla única: "endorsement" + tu llave + llave de a quien recomiendas
        seeds = [b"endorsement", author.key().as_ref(), target.as_ref()],
        bump
    )]
    pub endorsement: Account<'info, Endorsement>,

    pub system_program: Program<'info, System>,
}

pub fn exec(ctx: Context<CreateEndorsement>, target: Pubkey, rating: u8, comment: String) -> Result<()> {
    require!(rating >= 1 && rating <= 5, ChainCredError::InvalidRating);
    
    let endorsement = &mut ctx.accounts.endorsement;
    endorsement.author = ctx.accounts.author.key();
    endorsement.target = target;
    endorsement.rating = rating;
    endorsement.comment = comment;
    endorsement.bump = ctx.bumps.endorsement;
    
    Ok(())
}