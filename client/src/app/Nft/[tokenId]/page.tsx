'use client'

import React, { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar/navbar'
import { useListedNfts } from '@/components/hooks/web3'
import { Nft } from '@_types/nft'
import Section9 from '@/components/Home/Section9'
import Footer from '@/components/Footer/Footer'
import { formatUsdFromEth, useEthUsdRate } from '@/components/hooks/useEthUsdRate'

function NftDetailPageContent() {
  const params = useParams()
  const router = useRouter()
  const tokenIdParam = params?.tokenId
  const tokenId = typeof tokenIdParam === 'string' ? Number(tokenIdParam) : Number(tokenIdParam?.[0])

  const { nfts } = useListedNfts()
  const buyNft = nfts.buyNft
  const [isImageOpen, setIsImageOpen] = useState(false)
  const ethUsdRate = useEthUsdRate()

  const nft: Nft | undefined =
    nfts.data?.find((item: Nft) => item.tokenId === tokenId)

  if (nfts.isLoading) {
    return (
      <div>
        <Navbar />
        <div className="containerpadding container mx-auto pt-32 text-center text-white">
          Loading NFT details...
        </div>
      </div>
    )
  }

  if (!nft) {
    return (
      <div>
        <Navbar />
        <div className="containerpadding container mx-auto pt-32 text-center text-white">
          NFT not found.
        </div>
      </div>
    )
  }

  const { meta } = nft
  const isProduct = meta.nftType === 'product'

  if (isProduct) {
    const anyMeta = meta as any
    return (
      <div className="min-h-screen flex flex-col bg-[#EADABC] text-[#290E0A]">
        <Navbar />
        <div className="containerpadding container mx-auto flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-10 mt-[80px]">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-5 inline-flex items-center text-xs sm:text-sm font-medium text-[#290E0A]/80 hover:text-[#290E0A] transition-colors"
          >
            ← Back to products
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 border border-[#693422]/25 bg-transparent p-6 sm:p-10">
            <div className="flex justify-center border-r border-[#693422]/20 pr-0 lg:pr-6">
              <button
                type="button"
                onClick={() => setIsImageOpen(true)}
                className="w-full max-w-xl aspect-square border border-[#693422]/25 bg-[#F6E7CA]/60 cursor-zoom-in"
              >
                <img
                  src={meta.image || '/images/placeholder.png'}
                  alt={meta.name}
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
            <div className="space-y-8 max-h-[520px] lg:max-h-[560px] overflow-y-auto lg:pl-4">
              <div className="pb-4 border-b border-[#693422]/25">
                <p className="text-xs font-semibold text-[#8C5A3B] mb-1 uppercase tracking-wide">
                  Product NFT
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-[#290E0A]">{meta.name}</h1>
                <div className="max-h-40 sm:max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                  <p className="text-sm sm:text-base text-[#290E0A]/90 leading-relaxed">
                    {meta.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pb-4 border-b border-[#693422]/25">
                <h2 className="text-lg font-semibold text-[#290E0A]">Product details</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  {meta.collectionName && (
                    <div>
                      <dt className="text-[#8C5A3B]">Collection</dt>
                      <dd className="font-semibold">{meta.collectionName}</dd>
                    </div>
                  )}
                  {meta.collectionYear && (
                    <div>
                      <dt className="text-[#8C5A3B]">Collection year</dt>
                      <dd className="font-semibold">{meta.collectionYear}</dd>
                    </div>
                  )}
                  {anyMeta.branches && (
                    <div>
                      <dt className="text-[#8C5A3B]">Branch</dt>
                      <dd className="font-semibold">{anyMeta.branches}</dd>
                    </div>
                  )}
                  {anyMeta.material && (
                    <div>
                      <dt className="text-[#8C5A3B]">Material</dt>
                      <dd className="font-semibold">{anyMeta.material}</dd>
                    </div>
                  )}
                  {anyMeta.color && (
                    <div>
                      <dt className="text-[#8C5A3B]">Color</dt>
                      <dd className="font-semibold">{anyMeta.color}</dd>
                    </div>
                  )}
                  {anyMeta.craftTechnique && (
                    <div>
                      <dt className="text-[#8C5A3B]">Craft technique</dt>
                      <dd className="font-semibold">{anyMeta.craftTechnique}</dd>
                    </div>
                  )}
                  {meta.artifactType && (
                    <div>
                      <dt className="text-[#8C5A3B]">Artifact type</dt>
                      <dd className="font-semibold">{meta.artifactType}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {anyMeta.artisanStory && (
                <div className="pt-3 border-b border-[#693422]/25 pb-4">
                  <h2 className="text-sm font-semibold text-[#290E0A] uppercase tracking-wide mb-1">
                    Artisan story
                  </h2>
                  <p className="text-sm text-[#290E0A]/90 whitespace-pre-line">
                    {anyMeta.artisanStory}
                  </p>
                </div>
              )}

              {(anyMeta.careInstructions || anyMeta.shippingInformation || anyMeta.returnsDescription) && (
                <div className="pt-3 border-b border-[#693422]/25 pb-4 space-y-3">
                  {anyMeta.careInstructions && (
                    <div>
                      <h2 className="text-sm font-semibold text-[#290E0A] uppercase tracking-wide mb-1">
                        Care instructions
                      </h2>
                      <p className="text-sm text-[#290E0A]/90 whitespace-pre-line">
                        {anyMeta.careInstructions}
                      </p>
                    </div>
                  )}
                  {anyMeta.shippingInformation && (
                    <div>
                      <h2 className="text-sm font-semibold text-[#290E0A] uppercase tracking-wide mb-1">
                        Shipping information
                      </h2>
                      <p className="text-sm text-[#290E0A]/90 whitespace-pre-line">
                        {anyMeta.shippingInformation}
                      </p>
                    </div>
                  )}
                  {anyMeta.returnsDescription && (
                    <div>
                      <h2 className="text-sm font-semibold text-[#290E0A] uppercase tracking-wide mb-1">
                        Returns
                      </h2>
                      <p className="text-sm text-[#290E0A]/90 whitespace-pre-line">
                        {anyMeta.returnsDescription}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 pt-4">
                <h2 className="text-lg font-semibold text-[#290E0A]">Price (USD)</h2>
                <p className="text-2xl font-bold text-[#693422]">
                  {formatUsdFromEth(nft.price, ethUsdRate)}
                </p>
                {buyNft && (
                  <button
                    type="button"
                    onClick={() => buyNft(nft.tokenId, nft.price)}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-lg text-[#F6E7CA] bg-[#693422] hover:bg-[#4B2B23] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#693422]/80"
                  >
                    Buy this product NFT
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* Image lightbox for product NFTs */}
        {isImageOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-4"
            onClick={() => setIsImageOpen(false)}
          >
            <div
              className="max-w-3xl w-full max-h-[90vh] bg-black flex items-center justify-center p-2"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={meta.image || '/images/placeholder.png'}
                alt={meta.name}
                className="max-w-full max-h-[86vh] object-contain"
              />
            </div>
          </div>
        )}

        <Section9 />
        <Footer />

      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EADABC] text-[#290E0A]">
      <Navbar />
      <div className="containerpadding container mx-auto flex-1 pt-32 pb-16 px-4 sm:px-6 lg:px-10 mt-[80px]">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center text-xs sm:text-sm font-medium text-[#290E0A]/80 hover:text-[#290E0A] transition-colors"
        >
          ← Back to gallery
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 border border-[#693422]/25 bg-transparent p-6 sm:p-10">
          <div className="flex justify-center border-r border-[#693422]/20 pr-0 lg:pr-6">
            <button
              type="button"
              onClick={() => setIsImageOpen(true)}
              className="w-full max-w-xl aspect-square border border-[#693422]/25 bg-[#F6E7CA]/60 cursor-zoom-in"
            >
              <img
                src={meta.image || '/images/placeholder.png'}
                alt={meta.name}
                className="w-full h-full object-cover"
              />
            </button>
          </div>
          <div className="space-y-8 max-h-[520px] lg:max-h-[560px] overflow-y-auto lg:pl-4">
            <div className="pb-4 border-b border-[#693422]/25">
              <p className="text-xs font-semibold text-[#8C5A3B] mb-1 uppercase tracking-wide">Heritage NFT</p>
              <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-[#290E0A]">{meta.name}</h1>
              <div className="max-h-40 sm:max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                <p className="text-sm sm:text-base text-[#290E0A]/90 leading-relaxed">
                  {meta.description}
                </p>
              </div>
            </div>

            <div className="space-y-3 pb-4 border-b border-[#693422]/25">
              <h2 className="text-lg font-semibold text-[#290E0A]">Heritage details</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                {meta.collectionName && (
                  <div>
                    <dt className="text-[#8C5A3B]">Collection</dt>
                    <dd className="font-semibold">{meta.collectionName}</dd>
                  </div>
                )}
                {meta.collectionYear && (
                  <div>
                    <dt className="text-[#8C5A3B]">Year</dt>
                    <dd className="font-semibold">{meta.collectionYear}</dd>
                  </div>
                )}
                {meta.pieceNumber && (
                  <div>
                    <dt className="text-[#8C5A3B]">Piece #</dt>
                    <dd className="font-semibold">{meta.pieceNumber}</dd>
                  </div>
                )}
                {meta.totalPiecesInCollection && (
                  <div>
                    <dt className="text-[#8C5A3B]">Total in collection</dt>
                    <dd className="font-semibold">{meta.totalPiecesInCollection}</dd>
                  </div>
                )}
                {meta.originLocation && (
                  <div>
                    <dt className="text-[#8C5A3B]">Origin</dt>
                    <dd className="font-semibold">{meta.originLocation}</dd>
                  </div>
                )}
                {meta.historicalPeriod && (
                  <div>
                    <dt className="text-[#8C5A3B]">Historical period</dt>
                    <dd className="font-semibold">{meta.historicalPeriod}</dd>
                  </div>
                )}
                {meta.artifactType && (
                  <div>
                    <dt className="text-[#8C5A3B]">Artifact type</dt>
                    <dd className="font-semibold">{meta.artifactType}</dd>
                  </div>
                )}
                {meta.nftType && (
                  <div>
                    <dt className="text-[#8C5A3B]">NFT type</dt>
                    <dd className="font-semibold capitalize">{meta.nftType}</dd>
                  </div>
                )}
              </dl>
            </div>

            {meta.attributes?.length ? (
              <div className="pb-4 border-b border-[#693422]/25">
                <h2 className="text-lg font-semibold mb-2 text-[#290E0A]">Membership & access</h2>
                <div className="flex flex-wrap gap-3">
                  {meta.attributes.map((attr, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-2 border border-[#693422]/25 bg-[#F6E7CA]/70 text-xs sm:text-sm"
                    >
                      <div className="text-[10px] uppercase tracking-wide text-[#8C5A3B]">
                        {attr.trait_type}
                      </div>
                      <div className="text-sm font-semibold text-[#290E0A]">{attr.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-3 pb-4 border-b border-[#693422]/25">
              <h2 className="text-lg font-semibold text-[#290E0A]">Price (USD)</h2>
              <p className="text-2xl font-bold text-[#693422]">
                {formatUsdFromEth(nft.price, ethUsdRate)}
              </p>
              {buyNft && (
                <button
                  type="button"
                  onClick={() => buyNft(nft.tokenId, nft.price)}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium shadow-lg text-[#F6E7CA] bg-[#693422] hover:bg-[#4B2B23] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#693422]/80"
                >
                  Buy this heritage NFT
                </button>
              )}
            </div>

            {meta.sourceReference && (
              <div className="pt-3 border-b border-[#693422]/25 pb-3">
                <h2 className="text-xs font-semibold text-[#290E0A] uppercase tracking-wide">Source reference</h2>
                <p className="text-sm text-[#290E0A]/90 mt-1">{meta.sourceReference}</p>
              </div>
            )}

            {meta.disclaimer && (
              <div className="pt-3">
                <h2 className="text-xs font-semibold text-[#290E0A] uppercase tracking-wide">Disclaimer</h2>
                <p className="text-[11px] text-[#290E0A]/90 mt-1 leading-relaxed">{meta.disclaimer}</p>
              </div>
            )}
          </div>
        </div>

        {/* Image lightbox for heritage NFTs */}
        {isImageOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-4"
            onClick={() => setIsImageOpen(false)}
          >
            <div
              className="max-w-3xl w-full max-h-[90vh] bg-black flex items-center justify-center p-2"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={meta.image || '/images/placeholder.png'}
                alt={meta.name}
                className="max-w-full max-h-[86vh] object-contain"
              />
            </div>
          </div>
        )}

        <Section9 />
       
      </div>
      <Footer />
    </div>
  )
}

export default function NftDetailPage() {
  return <NftDetailPageContent />
}

