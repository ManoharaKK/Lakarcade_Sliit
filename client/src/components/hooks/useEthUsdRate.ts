import { useEffect, useState } from 'react'

export function useEthUsdRate() {
  const [ethUsdRate, setEthUsdRate] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd')
      .then((res) => res.json())
      .then((data: { ethereum?: { usd?: number } }) => {
        if (cancelled) return
        const rate = data.ethereum?.usd
        if (typeof rate === 'number' && rate > 0) {
          setEthUsdRate(rate)
        }
      })
      .catch(() => {
        // Keep null so UI can gracefully show fallback
      })

    return () => {
      cancelled = true
    }
  }, [])

  return ethUsdRate
}

export function formatUsdFromEth(ethAmount: number | string | undefined | null, ethUsdRate: number | null): string {
  if (ethAmount == null || ethUsdRate == null) return '—'
  const parsedEth = typeof ethAmount === 'number' ? ethAmount : Number(ethAmount)
  if (!Number.isFinite(parsedEth) || parsedEth < 0) return '—'
  return `$${(parsedEth * ethUsdRate).toFixed(2)}`
}
