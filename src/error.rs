use anchor_lang::prelude::*;

#[error_code]
pub enum ChainCredError {
    #[msg("El rating debe estar entre 1 y 5.")]
    InvalidRating,
    #[msg("No tienes permiso para editar esta recomendación.")]
    UnauthorizedAuthor,
    #[msg("El comentario es demasiado largo.")]
    CommentTooLong,
}