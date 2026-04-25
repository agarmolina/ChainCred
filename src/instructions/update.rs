use anchor_lang::prelude::*;
use crate::state::Endorsement; // Para que encuentre el struct Endorsement
use crate::error::ChainCredError; // Para que encuentre los errores

#[derive(Accounts)]
pub struct UpdateEndorsement<'info> {
    #[account(mut)]
    pub author: Signer<'info>,

    #[account(
        mut,
        seeds = [b"endorsement", author.key().as_ref(), endorsement.target.as_ref()],
        bump = endorsement.bump,
        has_one = author @ ChainCredError::UnauthorizedAuthor // Seguridad automática
    )]
    pub endorsement: Account<'info, Endorsement>,
}

pub fn exec(ctx: Context<UpdateEndorsement>, new_rating: u8, new_comment: String) -> Result<()> {
    require!(new_rating >= 1 && new_rating <= 5, ChainCredError::InvalidRating);
    
    let endorsement = &mut ctx.accounts.endorsement;
    endorsement.rating = new_rating;
    endorsement.comment = new_comment;
    
    Ok(())
}