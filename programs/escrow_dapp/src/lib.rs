use anchor_lang::prelude::*;

pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

pub use state::*;
pub use instructions::initialize::*;
pub use instructions::exchange::*;
pub use instructions::cancel::*;

declare_id!("2TbgVPnBSLMiRnzFRNaPWpc14uL2mYc6Yq2miqmL2DRN");

#[program]
pub mod escrow_dapp {
    use super::*;

    pub fn initialize(
        ctx: Context<Initialize>,
        deposit_amount: u64,
        receive_amount: u64,
    ) -> Result<()> {
        instructions::initialize::handler(ctx, deposit_amount, receive_amount)
    }

    pub fn exchange(ctx: Context<Exchange>) -> Result<()> {
        instructions::exchange::handler(ctx)
    }

    pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
        instructions::cancel::handler(ctx)
    }
}
