import {
  Address,
  Contract,
  Networks,
  SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  TimeoutInfinite,
  scValToNative,
  xdr,
} from '@stellar/stellar-sdk'
import type { Vault } from '../types'
import { stroopsToXlm } from './stellar'

const DEFAULT_RPC_URL = 'https://soroban-testnet.stellar.org'
const PLACEHOLDER_CONTRACT_ID = 'YOUR_DEPLOYED_CONTRACT_ID_HERE'

const RPC_URL = () => process.env.NEXT_PUBLIC_SOROBAN_RPC || DEFAULT_RPC_URL
const NETWORK_PASSPHRASE = Networks.TESTNET

function getContractId(): string {
  const contractId = process.env.NEXT_PUBLIC_CONTRACT_ID?.trim()

  if (!contractId || contractId === PLACEHOLDER_CONTRACT_ID) {
    throw new Error(
      'Missing NEXT_PUBLIC_CONTRACT_ID. Deploy the contract, add its C... ID to frontend/.env.local, then restart the dev server.'
    )
  }

  return contractId
}

function accountAddress(address: string): xdr.ScVal {
  return Address.fromString(address).toScVal()
}

function scValBigInt(val: xdr.ScVal): bigint {
  return BigInt(scValToNative(val))
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

let _server: SorobanRpc.Server | null = null
function getServer(): SorobanRpc.Server {
  if (!_server) {
    _server = new SorobanRpc.Server(RPC_URL(), { allowHttp: false })
  }
  return _server
}

type RpcTransactionStatus = 'SUCCESS' | 'FAILED' | 'NOT_FOUND'

async function getTransactionStatus(hash: string): Promise<RpcTransactionStatus> {
  const response = await fetch(RPC_URL(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: hash,
      method: 'getTransaction',
      params: { hash },
    }),
  })

  if (!response.ok) {
    throw new Error(`RPC request failed: ${response.status}`)
  }

  const payload = await response.json() as {
    result?: { status?: string }
    error?: { message?: string }
  }

  if (payload.error?.message) {
    throw new Error(payload.error.message)
  }

  const status = payload.result?.status
  if (status === 'SUCCESS' || status === 'FAILED' || status === 'NOT_FOUND') {
    return status
  }

  throw new Error('Unexpected getTransaction response')
}

function parseVaultFromScVal(val: xdr.ScVal): Vault {
  const map = val.map()!
  const get = (key: string) => {
    const entry = map.find(e => e.key().sym().toString() === key)
    if (!entry) throw new Error(`missing key: ${key}`)
    return entry.val()
  }

  return {
    id: Number(scValToNative(get('id'))),
    owner: Address.fromScVal(get('owner')).toString(),
    nickname: get('nickname').str().toString(),
    amount: stroopsToXlm(scValBigInt(get('amount'))),
    unlockTime: Number(scValToNative(get('unlock_time'))),
    createdAt: Number(scValToNative(get('created_at'))),
    withdrawn: get('withdrawn').b(),
  }
}

async function waitForTransaction(hash: string): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const status = await getTransactionStatus(hash)

    if (status === 'SUCCESS') {
      return
    }

    if (status === 'FAILED') {
      throw new Error('Transaction failed on-chain')
    }

    await delay(1000)
  }

  throw new Error('Transaction is still pending. Refresh in a few seconds.')
}

export async function contractGetVaults(address: string): Promise<Vault[]> {
  const contract = new Contract(getContractId())
  const account = await getServer().getAccount(address)

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call('get_vaults', accountAddress(address)))
    .setTimeout(TimeoutInfinite)
    .build()

  const sim = await getServer().simulateTransaction(tx)
  if (SorobanRpc.Api.isSimulationError(sim)) {
    throw new Error(`sim error: ${sim.error}`)
  }

  const result = (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result
  if (!result) return []

  const vec = result.retval.vec()!
  return vec.map(parseVaultFromScVal)
}

export async function contractCreateVault(
  address: string,
  nickname: string,
  amountStroops: bigint,
  unlockTime: number,
  signTransaction: (xdr: string) => Promise<string>
): Promise<string> {
  const contract = new Contract(getContractId())
  const account = await getServer().getAccount(address)

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(
      'create_vault',
      accountAddress(address),
      xdr.ScVal.scvString(nickname),
      xdr.ScVal.scvI128(new xdr.Int128Parts({
        hi: xdr.Int64.fromString('0'),
        lo: xdr.Uint64.fromString(amountStroops.toString()),
      })),
      xdr.ScVal.scvU64(xdr.Uint64.fromString(unlockTime.toString())),
    ))
    .setTimeout(30)
    .build()

  const prepared = await getServer().prepareTransaction(tx)
  const signed = await signTransaction(prepared.toXDR())
  const submitted = await getServer().sendTransaction(
    TransactionBuilder.fromXDR(signed, NETWORK_PASSPHRASE)
  )

  if (submitted.status === 'ERROR' || submitted.status === 'TRY_AGAIN_LATER') {
    throw new Error('Transaction failed')
  }

  await waitForTransaction(submitted.hash)

  return submitted.hash
}

export async function contractWithdraw(
  address: string,
  vaultId: number,
  signTransaction: (xdr: string) => Promise<string>
): Promise<string> {
  const contract = new Contract(getContractId())
  const account = await getServer().getAccount(address)

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(
      'withdraw',
      accountAddress(address),
      xdr.ScVal.scvU32(vaultId),
    ))
    .setTimeout(30)
    .build()

  const prepared = await getServer().prepareTransaction(tx)
  const signed = await signTransaction(prepared.toXDR())
  const submitted = await getServer().sendTransaction(
    TransactionBuilder.fromXDR(signed, NETWORK_PASSPHRASE)
  )

  if (submitted.status === 'ERROR' || submitted.status === 'TRY_AGAIN_LATER') {
    throw new Error('Transaction failed')
  }

  await waitForTransaction(submitted.hash)

  return submitted.hash
}
