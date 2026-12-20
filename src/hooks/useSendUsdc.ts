import { useCallback, useEffect, useState } from 'react'
import { useAccount, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { useQueryClient } from '@tanstack/react-query'
import { erc20Abi, type Address } from 'viem'
import { ARC_CHAIN_ID, USDC_ADDRESS, parseTxError } from '@/lib/glide'

export type SendStatus = 'idle' | 'signing' | 'confirming' | 'success' | 'failed'

/** Sends real USDC on Arc Testnet; the connected wallet signs every transaction. */
export function useSendUsdc() {
  const { chainId } = useAccount()
  const { switchChainAsync } = useSwitchChain()
  const { writeContractAsync, reset: resetWrite } = useWriteContract()
  const queryClient = useQueryClient()

  const [hash, setHash] = useState<`0x${string}` | undefined>()
  const [signing, setSigning] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const receipt = useWaitForTransactionReceipt({ hash, chainId: ARC_CHAIN_ID })

  const send = useCallback(
    async (to: Address, amountRaw: bigint) => {
      setError(undefined)
      setHash(undefined)
      setSigning(true)
      try {
        if (chainId !== ARC_CHAIN_ID) await switchChainAsync({ chainId: ARC_CHAIN_ID })
        const txHash = await writeContractAsync({
          address: USDC_ADDRESS,
          abi: erc20Abi,
          functionName: 'transfer',
          args: [to, amountRaw],
          chainId: ARC_CHAIN_ID,
        })
        setHash(txHash)
      } catch (e) {
        const parsed = parseTxError(e)
        setError(parsed.message)
      } finally {
        setSigning(false)
      }
    },
    [chainId, switchChainAsync, writeContractAsync],
  )

  const reset = useCallback(() => {
    setHash(undefined)
    setError(undefined)
    setSigning(false)
    resetWrite()
  }, [resetWrite])

  const reverted = receipt.data?.status === 'reverted'
  const receiptFailed = receipt.isError

  useEffect(() => {
    if (receipt.isSuccess && !reverted) {
      void queryClient.invalidateQueries({ queryKey: ['readContract'] })
      // The explorer index trails the chain by a few seconds.
      const timers = [2500, 7000].map((ms) =>
        setTimeout(() => void queryClient.invalidateQueries({ queryKey: ['transactions'] }), ms),
      )
      return () => timers.forEach(clearTimeout)
    }
  }, [receipt.isSuccess, reverted, queryClient])

  let status: SendStatus = 'idle'
  if (signing) status = 'signing'
  else if (hash && receipt.isSuccess && !reverted) status = 'success'
  else if (hash && (reverted || receiptFailed)) status = 'failed'
  else if (hash) status = 'confirming'
  else if (error) status = 'failed'

  const finalError = reverted
    ? 'The transaction was reverted onchain. No funds were moved.'
    : receiptFailed
      ? 'Could not confirm the transaction. Check the explorer for its final status.'
      : error

  return { send, reset, status, hash, error: finalError }
}
