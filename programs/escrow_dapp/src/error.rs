use anchor_lang::prelude::*;

#[error_code]
pub enum EscrowError {
    #[msg("Amount must be greater than zero")]
    InvalidAmount,
    #[msg("Token mint does not match escrow")]
    InvalidMint,
    #[msg("Only the maker can cancel this escrow")]
    UnauthorizedCancel,
}
