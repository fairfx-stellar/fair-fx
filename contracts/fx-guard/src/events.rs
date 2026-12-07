use soroban_sdk::{Address, contractevent};

/// Published by each `guarded_swap` that passed. A refused swap reverts, and leaves no event.
/// The topics are `swap_checked`, the owner and the user, so an indexer filters by either.
/// `recipient` is in the data, since it may differ from the user.
#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SwapChecked {
    #[topic]
    pub owner: Address,
    #[topic]
    pub user: Address,
    pub recipient: Address,
    pub asset_in: Address,
    pub asset_out: Address,
    pub venue: Address,
    pub spent: i128,
    pub received: i128,
    pub floor: i128,
    pub oracle_time: u64,
}
