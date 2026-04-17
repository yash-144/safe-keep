#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, token, vec, Address, Env, String, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct Vault {
    pub id: u32,
    pub owner: Address,
    pub nickname: String,
    pub amount: i128,
    pub unlock_time: u64,
    pub created_at: u64,
    pub withdrawn: bool,
}

#[contracttype]
pub enum DataKey {
    Token,
    VaultCount,
    Vault(u32),
    UserVaults(Address),
}

fn token_client(env: &Env) -> token::TokenClient<'_> {
    let token_id: Address = env
        .storage()
        .instance()
        .get(&DataKey::Token)
        .expect("token not initialized");
    token::TokenClient::new(env, &token_id)
}

#[contract]
pub struct SavingsVault;

#[contractimpl]
impl SavingsVault {
    pub fn __constructor(env: Env, token: Address) {
        env.storage().instance().set(&DataKey::Token, &token);
    }

    pub fn create_vault(
        env: Env,
        owner: Address,
        nickname: String,
        amount: i128,
        unlock_time: u64,
    ) -> u32 {
        owner.require_auth();

        if amount <= 0 {
            panic!("amount must be positive");
        }
        if unlock_time <= env.ledger().timestamp() {
            panic!("unlock_time must be in the future");
        }
        if nickname.len() > 32 {
            panic!("nickname too long");
        }

        let token = token_client(&env);
        token.transfer(
            &owner,
            &env.current_contract_address(),
            &amount,
        );

        let count: u32 = env
            .storage()
            .instance()
            .get(&DataKey::VaultCount)
            .unwrap_or(0);

        let vault_id = count + 1;

        let vault = Vault {
            id: vault_id,
            owner: owner.clone(),
            nickname,
            amount,
            unlock_time,
            created_at: env.ledger().timestamp(),
            withdrawn: false,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Vault(vault_id), &vault);

        let mut user_vaults: Vec<u32> = env
            .storage()
            .persistent()
            .get(&DataKey::UserVaults(owner.clone()))
            .unwrap_or(vec![&env]);

        user_vaults.push_back(vault_id);
        env.storage()
            .persistent()
            .set(&DataKey::UserVaults(owner), &user_vaults);

        env.storage()
            .instance()
            .set(&DataKey::VaultCount, &vault_id);

        vault_id
    }

    pub fn withdraw(env: Env, owner: Address, vault_id: u32) -> i128 {
        owner.require_auth();

        let mut vault: Vault = env
            .storage()
            .persistent()
            .get(&DataKey::Vault(vault_id))
            .expect("vault not found");

        if vault.owner != owner {
            panic!("not vault owner");
        }
        if vault.withdrawn {
            panic!("already withdrawn");
        }

        let now = env.ledger().timestamp();
        let payout: i128;

        if now >= vault.unlock_time {
            payout = vault.amount;
        } else {
            let penalty = vault.amount * 5 / 100;
            payout = vault.amount - penalty;
        }

        let token = token_client(&env);
        token.transfer(&env.current_contract_address(), &owner, &payout);

        vault.withdrawn = true;
        env.storage()
            .persistent()
            .set(&DataKey::Vault(vault_id), &vault);

        payout
    }

    pub fn get_vaults(env: Env, owner: Address) -> Vec<Vault> {
        let ids: Vec<u32> = env
            .storage()
            .persistent()
            .get(&DataKey::UserVaults(owner))
            .unwrap_or(vec![&env]);

        let mut vaults: Vec<Vault> = vec![&env];
        for id in ids.iter() {
            if let Some(vault) = env
                .storage()
                .persistent()
                .get::<DataKey, Vault>(&DataKey::Vault(id))
            {
                vaults.push_back(vault);
            }
        }
        vaults
    }

    pub fn get_vault(env: Env, vault_id: u32) -> Vault {
        env.storage()
            .persistent()
            .get(&DataKey::Vault(vault_id))
            .expect("vault not found")
    }
}

mod test;
