use anchor_lang::prelude::*;

#[account]
pub struct Escrow {
    pub maker: Pubkey,
    pub mint_a: Pubkey,
    pub mint_b: Pubkey,
    pub receive_amount: u64,
    pub bump: u8,
}

impl Escrow {
    pub const LEN: usize = 8
        + 32
        + 32
        + 32
        + 8
        + 1;
}