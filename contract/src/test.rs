#![cfg(test)]
use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token, Address, Env, String,
};

fn setup() -> (Env, Address, SavingsVaultClient<'static>) {
    let env = Env::default();
    env.mock_all_auths();
    let token_admin = Address::generate(&env);
    let token_contract = env.register_stellar_asset_contract_v2(token_admin);
    let token_id = token_contract.address();
    let contract_id = env.register(SavingsVault, SavingsVaultArgs::__constructor(&token_id));
    let client = SavingsVaultClient::new(&env, &contract_id);
    let user = Address::generate(&env);
    let token_admin = token::StellarAssetClient::new(&env, &token_id);
    token_admin.mint(&user, &1_000_000_000);
    (env, user, client)
}

#[test]
fn test_create_vault() {
    let (env, user, client) = setup();
    env.ledger().set_timestamp(1000);

    let id = client.create_vault(
        &user,
        &String::from_str(&env, "Emergency Fund"),
        &10_000_000,
        &(1000 + 86400),
    );

    assert_eq!(id, 1);
    let vault = client.get_vault(&id);
    assert_eq!(vault.amount, 10_000_000);
    assert_eq!(vault.withdrawn, false);
    assert_eq!(vault.owner, user);
}

#[test]
fn test_early_withdrawal_penalty() {
    let (env, user, client) = setup();
    env.ledger().set_timestamp(1000);

    let id = client.create_vault(
        &user,
        &String::from_str(&env, "Holiday"),
        &100_000_000,
        &(1000 + 86400),
    );

    let payout = client.withdraw(&user, &id);
    assert_eq!(payout, 95_000_000);

    let vault = client.get_vault(&id);
    assert_eq!(vault.withdrawn, true);
}

#[test]
fn test_full_withdrawal_after_unlock() {
    let (env, user, client) = setup();
    env.ledger().set_timestamp(1000);
    let unlock = 1000 + 86400_u64;

    let id = client.create_vault(
        &user,
        &String::from_str(&env, "Target"),
        &50_000_000,
        &unlock,
    );

    env.ledger().set_timestamp(unlock + 1);
    let payout = client.withdraw(&user, &id);
    assert_eq!(payout, 50_000_000);
}
