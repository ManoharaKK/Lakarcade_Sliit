'use client'

import React, { useState, useMemo } from 'react'
import Navbar from '@/components/Navbar/navbar'
import Cards from '@/components/NFT/cards'
import Footer from '@/components/Footer/Footer'
import { useListedNfts } from '@/components/hooks/web3'
import { Nft } from '@_types/nft'
import Section9 from '@/components/Home/Section9'
import { formatUsdFromEth, useEthUsdRate } from '@/components/hooks/useEthUsdRate'


function PageContent() {
  const { nfts } = useListedNfts()
  const buyNft = nfts.buyNft
  const ethUsdRate = useEthUsdRate()
  const productNfts = nfts.data ? nfts.data.filter((item: Nft) => item.meta?.nftType === 'product') : []

  const [page, setPage] = useState(1)
  const pageSize = 8
  const [searchQuery, setSearchQuery] = useState('')
  const [filterArtifactType, setFilterArtifactType] = useState<string>('')
  const [filterBranch, setFilterBranch] = useState<string>('')
  const [filterCollectionYear, setFilterCollectionYear] = useState<string>('')
  const [priceMin, setPriceMin] = useState<string>('')
  const [priceMax, setPriceMax] = useState<string>('')

  const {
    filtered,
    artifactTypeOptions,
    branchOptions,
    collectionYearOptions,
  } = useMemo(() => {
    const artifactSet = new Set<string>()
    const branchSet = new Set<string>()
    const yearSet = new Set<string>()

    const base = productNfts.map((item) => {
      const metaAny = item.meta as any
      const artifactType = metaAny?.artifactType as string | undefined
      const branches = metaAny?.branches as string | undefined
      const collectionYear = metaAny?.collectionYear as string | undefined

      if (artifactType) artifactSet.add(artifactType)
      if (branches) branchSet.add(branches)
      if (collectionYear) yearSet.add(collectionYear)

      return item
    })

    const q = searchQuery.trim().toLowerCase()
    const filteredItems = base.filter((item) => {
      const name = (item.meta?.name || '').toLowerCase()
      const desc = (item.meta?.description || '').toLowerCase()
      if (q && !name.includes(q) && !desc.includes(q)) return false

      const metaAny = item.meta as any

      const artifactType = metaAny?.artifactType as string | undefined
      if (filterArtifactType && artifactType !== filterArtifactType) return false

      const branches = metaAny?.branches as string | undefined
      if (filterBranch && branches !== filterBranch) return false

      const collectionYear = metaAny?.collectionYear as string | undefined
      if (filterCollectionYear && collectionYear !== filterCollectionYear) return false

      // Price range (ETH)
      if (priceMin || priceMax) {
        const price = item.price
        if (price != null) {
          const min = priceMin ? Number(priceMin) : undefined
          const max = priceMax ? Number(priceMax) : undefined
          if (Number.isFinite(min) && price < (min as number)) return false
          if (Number.isFinite(max) && price > (max as number)) return false
        }
      }

      return true
    })

    return {
      filtered: filteredItems,
      artifactTypeOptions: Array.from(artifactSet),
      branchOptions: Array.from(branchSet),
      collectionYearOptions: Array.from(yearSet).sort(),
    }
  }, [
    productNfts,
    searchQuery,
    filterArtifactType,
    filterBranch,
    filterCollectionYear,
    priceMin,
    priceMax,
  ])

  const { pageItems, totalPages, currentPage } = useMemo(() => {
    const totalPagesCalc = Math.max(1, Math.ceil(filtered.length / pageSize))
    const safePage = Math.min(page, totalPagesCalc)
    const startIndex = (safePage - 1) * pageSize
    const items = filtered.slice(startIndex, startIndex + pageSize)
    return {
      pageItems: items,
      totalPages: totalPagesCalc,
      currentPage: safePage,
    }
  }, [filtered, page])

  return (
    <div>
      <Navbar />
      {/* Hero section */}
      <section className="relative bg-gradient-to-b from-[#290E0A] via-[#3B241C] to-[#290E0A] mt-[100px]">
        <div className="containerpadding container mx-auto pt-32 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-[#F6E7CA]/80 text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] mb-3">
                Crafted Products · On‑Chain Proof
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F6E7CA]">
                Own authentic Sri Lankan handicraft products as NFTs
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#F6E7CA]/80 max-w-xl">
                Each Product NFT represents a real handcrafted item with verifiable provenance,
                artisan royalties, and tamper‑proof authenticity anchored to our heritage marketplace.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs sm:text-sm text-[#F6E7CA]/90">
                <span className="px-3 py-1 rounded-full border border-[#F6E7CA]/30 bg-white/5">
                  Verified artisan products
                </span>
                <span className="px-3 py-1 rounded-full border border-[#F6E7CA]/30 bg-white/5">
                  On‑chain ownership
                </span>
                <span className="px-3 py-1 rounded-full border border-[#F6E7CA]/30 bg-white/5">
                  Limited editions
                </span>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-[#F6E7CA]/10 blur-xl" aria-hidden />
              <div className="relative rounded-3xl border border-[#F6E7CA]/20 bg-[#3B241C] px-6 py-6 sm:px-8 sm:py-8 shadow-2xl">
                <div className="grid grid-cols-4 gap-1">
                  <div className="col-span-2 row-span-2 h-28 sm:h-32 rounded-xl overflow-hidden border border-[#F6E7CA]/20 bg-black/40">
                    <div className="h-full w-full bg-[url('/images/NFT/Nft.png')] bg-cover bg-center opacity-80" />
                  </div>
                  <div className="col-span-2 h-20 rounded-xl overflow-hidden border border-[#F6E7CA]/15 bg-[url('/images/Home/Maskgroup.png')] bg-cover bg-center opacity-80" />
                  <div className="h-20 rounded-xl overflow-hidden border border-[#F6E7CA]/15 bg-[url('/images/NFT/Hero.png')] bg-cover bg-center opacity-80" />
                  <div className="h-20 rounded-xl overflow-hidden border border-[#F6E7CA]/15 bg-[url('/images/NFT/Bithusithuwan.png')] bg-cover bg-center opacity-80" />
                </div>
                <div className="mt-5 flex items-center justify-between text-xs sm:text-sm text-[#F6E7CA]/80">
                  <div>
                    <p className="font-semibold text-[#F6E7CA]">Curated Product NFTs</p>
                    <p className="text-[#F6E7CA]/70">High‑quality handicrafts linked to the chain</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wide text-[#F6E7CA]/60">Powered by</p>
                    <p className="text-sm font-semibold text-[#F6E7CA]">LakArcade NFT</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="containerpadding container mx-auto relative pt-10 pb-20 px-4 sm:px-6 lg:pb-28 lg:px-8">
        <div className="relative">
          {nfts.isLoading ? (
            <div className="mt-12 text-center">
              <p className="text-white text-lg">Loading NFTs...</p>
            </div>
          ) : productNfts && productNfts.length > 0 ? (
            <>
              {/* Filters */}
              <section className="mb-8">
                <div className="p-4 border border-lightbrown bg-[#F6E7CA]/15">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="relative flex-1 min-w-[180px]">
                      <input
                        type="text"
                        placeholder="Search products by name or description"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value)
                          setPage(1)
                        }}
                        className="w-full pl-3 pr-3 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                      />
                    </div>
                    <select
                      aria-label="Artifact Type"
                      value={filterArtifactType}
                      onChange={(e) => {
                        setFilterArtifactType(e.target.value)
                        setPage(1)
                      }}
                      className="pl-3 pr-9 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                    >
                      <option value="">Artifact type</option>
                      {artifactTypeOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Branch"
                      value={filterBranch}
                      onChange={(e) => {
                        setFilterBranch(e.target.value)
                        setPage(1)
                      }}
                      className="pl-3 pr-9 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                    >
                      <option value="">Branch</option>
                      {branchOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Collection Year"
                      value={filterCollectionYear}
                      onChange={(e) => {
                        setFilterCollectionYear(e.target.value)
                        setPage(1)
                      }}
                      className="pl-3 pr-9 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                    >
                      <option value="">Collection year</option>
                      {collectionYearOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.0001"
                        placeholder="Min price (ETH)"
                        value={priceMin}
                        onChange={(e) => {
                          setPriceMin(e.target.value)
                          setPage(1)
                        }}
                        className="w-32 pl-3 pr-3 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                      />
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.0001"
                        placeholder="Max price (ETH)"
                        value={priceMax}
                        onChange={(e) => {
                          setPriceMax(e.target.value)
                          setPage(1)
                        }}
                        className="w-32 pl-3 pr-3 py-2 text-sm border border-lightbrown bg-white/90 text-blackbrown focus:outline-none focus:ring-2 focus:ring-[#693422]/50"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('')
                        setFilterArtifactType('')
                        setFilterBranch('')
                        setFilterCollectionYear('')
                        setPriceMin('')
                        setPriceMax('')
                        setPage(1)
                      }}
                      className="px-3 py-2 text-sm bg-[#693422] text-[#F6E7CA] border border-lightbrown hover:bg-[#4B2B23] transition-colors"
                    >
                      Clear filters
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-blackbrown/70">
                    Showing {filtered.length} product NFT{filtered.length !== 1 ? 's' : ''}{' '}
                    {filtered.length !== productNfts.length && `(of ${productNfts.length} total)`}
                  </p>
                </div>
              </section>

              <section>
                <div className="text-center">
                  <h2 className="text-3xl tracking-tight font-extrabold text-[#290E0A] sm:text-4xl">
                    Product NFTs
                  </h2>
                  <p className="mt-3 max-w-2xl mx-auto text-base sm:text-lg text-[#290E0A] sm:mt-4">
                    Browse limited‑edition handicraft products represented as NFTs. Each listing includes
                    product‑level details, artisan story, and on‑chain proof of authenticity.
                  </p>
                </div>

                <div className="mt-12 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                  {pageItems.map((item: Nft, index: number) => (
                    <div key={item.tokenId || index} className="h-full">
                      <Cards
                        name={item.meta?.name || `NFT #${item.tokenId}`}
                        description={item.meta?.description || `Product NFT`}
                        image={item.meta?.image || '/images/placeholder.png'}
                        attributes={item.meta?.attributes || []}
                        priceUsd={formatUsdFromEth(item.price, ethUsdRate)}
                        tokenId={item.tokenId}
                        priceNum={item.price}
                        buyNft={buyNft}
                      />
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4 text-sm text-white">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1 bg-[#693422] text-[#F6E7CA] border border-[#F6E7CA]/40 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#4B2B23] transition-colors"
                    >
                      Prev
                    </button>
                    <span className="px-3 py-1 rounded-md bg-[#290E0A]/80 border border-[#F6E7CA]/30">
                      Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
                    </span>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1 bg-[#693422] text-[#F6E7CA] border border-[#F6E7CA]/40 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#4B2B23] transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </section>
            </>
          ) : (
            <div className="mt-12 text-center">
              <p className="text-white text-lg">No product NFTs listed yet</p>
              <p className="text-gray-400 text-sm mt-2">Check back later or create one from the form.</p>
            </div>
          )}
        </div>
      </div>
      <Section9 />    
      <Footer />
    </div>
  )
}

export default function ProductNftsPage() {
  return <PageContent />
}
