'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import NFTProduct from './components/NFTProduct'
import NormalProduct from './components/NormalProduct'
import VillageData from './components/VillageData'
import ArtisansData from './components/ArtisansData'
import { API_BASE_URL } from '@/lib/apiBase'
import { ADMIN_TOKEN_KEY, useAdminSession } from '@/components/hooks/useAdminSession'

function AdminDashboard() {
  const router = useRouter()
  const { clearAdminSession } = useAdminSession()
  const [authReady, setAuthReady] = useState(false)
  const [activeSection, setActiveSection] = useState('nft-product')

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(ADMIN_TOKEN_KEY) : null
    if (!token) {
      router.replace('/dashboard/login')
      return
    }
    fetch(`${API_BASE_URL}/api/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('unauthorized')
        setAuthReady(true)
      })
      .catch(() => {
        clearAdminSession()
        router.replace('/dashboard/login')
      })
  }, [router, clearAdminSession])

  const menuItems = [
    { id: 'nft-product', label: 'NFT Product' },
    { id: 'normal-product', label: 'Normal Product' },
    { id: 'village-data', label: 'Village Data' },
    { id: 'artisans-data', label: 'Artisans Data' }
  ]

  const renderContent = () => {
    switch (activeSection) {
      case 'nft-product':
        return <NFTProduct />
      case 'normal-product':
        return <NormalProduct />
      case 'village-data':
        return <VillageData />
      case 'artisans-data':
        return <ArtisansData />
      default:
        return <NFTProduct />
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center text-blackbrown">
        <p className="text-sm font-medium">Verifying admin sign-in…</p>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-primary'>
      <div className='flex'>
        {/* Sidebar */}
        <div className='w-64 bg-blackbrown min-h-screen fixed left-0 top-0 pt-[188px] sm:pt-[190px] md:pt-[195px] lg:pt-[168px]'>
          <div className='p-4'>
            <h1 className='text-primary title mb-6 text-center'>Admin Dashboard</h1>
            <nav className='space-y-2'>
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full text-left px-4 py-3 rounded transition-colors ${
                    activeSection === item.id
                      ? 'bg-secondarybrown text-primary'
                      : 'text-primary hover:bg-lightbrown/30'
                  }`}
                >
                  <span className='text-sm font-medium'>{item.label}</span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                clearAdminSession()
                router.push('/')
              }}
              className="mt-6 w-full text-left px-4 py-3 rounded border border-primary/40 text-primary text-sm font-medium hover:bg-lightbrown/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className='flex-1 ml-64 pt-[188px] sm:pt-[190px] md:pt-[195px] lg:pt-[168px]'>
          <div className='containerpadding container mx-auto p-6'>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
