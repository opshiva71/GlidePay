import { useAccount, usePublicClient } from 'wagmi'
import { useQuery } from '@tanstack/react-query'
import { erc20Abi } from 'viem'
import { ARC_CHAIN_ID, USDC_ADDRESS } from '@/lib/glide'
import { Amount, gasTokenToUsdc } from '@/onchain-money'

/**
 * Estimated network fee for a USDC transfer, expressed in USDC (6 decimals).
 * Arc gas is paid in USDC from the same pool as the transfer amount.
 */
export function useNetworkFee() {
  const { address } = useAccount()
  const client = usePublicClient({ chainId: ARC_CHAIN_ID })

  const query = useQuery({
    queryKey: ['network-fee', address],
    enabled: !!address && !!client,
    refetchInterval: 15000,
    queryFn: async () => {
      if (!client || !address) throw new Error('No client')
      const [gas, gasPrice] = await Promise.all([
        client.estimateContractGas({
          account: address,
          address: USDC_ADDRESS,
          abi: erc20Abi,
          functionName: 'transfer',
          args: [address, 1n],
        }),
        client.getGasPrice(),
      ])
      const feeNative = Amount.fromRaw(gas * gasPrice, 18)
      // Narrowing 18 -> 6 decimals truncates, so add one micro-USDC to never under-quote.
      return gasTokenToUsdc(ARC_CHAIN_ID, feeNative).add(Amount.fromRaw(1n, 6)).raw
    },
  })

  return { feeRaw: query.data, isLoading: query.isLoading, isError: query.isError }
}
