'use client'
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { IoCartOutline } from "react-icons/io5"
import { usePathname, useRouter } from 'next/navigation'
import { useWeb3 } from '../providers/web3'
import { useAccount, useNetwork } from '../hooks/web3'
import Walletbar from './Walletbar'
import { useAdminSession } from '../hooks/useAdminSession'
import { useUserSession } from '../hooks/useUserSession'
import UserAuthModal from './UserAuthModal'


function navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [userAuthOpen, setUserAuthOpen] = useState(false)
  const [userAuthMode, setUserAuthMode] = useState<'login' | 'signup'>('login')

  const { account } = useAccount();
  const { network } = useNetwork();
  const { setAdminSession, clearAdminSession, isAdmin, mounted: adminMounted } = useAdminSession();
  const { user, mounted: userMounted, isLoggedIn, setSession, clearSession } = useUserSession();

  // Prevent hydration mismatch by only showing dynamic content after mount
  useEffect(() => {
    setMounted(true)
  }, [])


  const displayName =
    user?.firstName?.trim() ||
    user?.username?.trim() ||
    user?.email?.split('@')[0] ||
    'Account'

  return (
    <div>
      <UserAuthModal
        open={userAuthOpen}
        onClose={() => setUserAuthOpen(false)}
        initialMode={userAuthMode}
        onLoggedIn={(token, u) => {
          clearAdminSession()
          setSession(token, u)
        }}
        onAdminLoggedIn={(token, admin) => {
          setAdminSession(token, admin)
          router.push('/dashboard')
        }}
      />
    <div className='fixed top-0 left-0 right-0 z-50'>
      <div className='bg-blackbrown p-2'>
        <div className='containerpadding container mx-auto'>
          <div className='flex justify-center items-center'>
            <p className='text-primarybrown text-xs sm:text-sm text-center'>Limited Offer! Use code NFT15 for 15% off your first purchase</p>
          </div>
        </div>
      </div>
      <div className='bg-[#F6E7CA] text-[#290E0A] py-2'>
        <div className='containerpadding container mx-auto'>
          <div className='flex justify-between items-center'>
            {/* Hamburger Menu Button - Mobile Only */}
            <div className='lg:hidden'>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className='text-[#290E0A] cursor-pointer p-2'
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>

            {/* Desktop Menu */}
            <div className='hidden lg:block'>
              {/* Placeholder */}
            </div>
            <div className='hidden lg:flex gap-5 xl:gap-10 items-center text-sm'>
              <a
                href="/"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/' ? 'underline font-semibold' : ''}`}
              >
                Home
              </a>
              <a
                href="/Market"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Market' ? 'underline font-semibold' : ''}`}
              >
                Market
              </a>
              <a
                href="/NFTMarket"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/NFTMarket' ? 'underline font-semibold' : ''}`}
              >
                NFT Market
              </a>
              <a
                href="/NftHandycraft"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/NftHandycraft' ? 'underline font-semibold' : ''}`}
              >
                Legacy NFTs
              </a>
              <a
                href="/ProductNfts"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/ProductNfts' ? 'underline font-semibold' : ''}`}
              >
                Product NFTs
              </a>
              
              {/* <a
                href="/Artisans"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Artisans' ? 'underline font-semibold' : ''}`}
              >
                Artisans
              </a> */}
              <a
                href="/Virtual Museum"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Virtual Museum' ? 'underline font-semibold' : ''}`}
              >
                Virtual Museum
              </a>
           
            </div>
            <div className='hidden lg:flex items-center gap-2'>
            <div className="text-gray-300">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-purple-100 text-purple-800" suppressHydrationWarning>
                    <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-indigo-400" fill="currentColor" viewBox="0 0 8 8">
                      <circle cx={4} cy={4} r={3} />
                    </svg>
                    

                    { !mounted ?
                    "Loading..." :
                    !account.isInstalled ?
                    "Install MetaMask" :
                    network.isLoading ?
                    "Loading..." :
                    network.data || "Unknown Network"
                    }

                   
                   
                  </span>
                </div>
              <Walletbar 
                isLoading={account.isLoading}
                isInstalled={account.isInstalled}
                account={account.data || ''}
                connect={account.connect}
              />
            </div>



            {/* Mobile - Connect Wallet Button */}
            <div className='lg:hidden'>
              <button className='bg-[#693422] text-xs text-white px-3 py-1 hover:bg-[#693422]/90 transition-colors cursor-pointer'>Connect</button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className='lg:hidden mt-4 pb-4 flex flex-col gap-3 text-sm'>
              <a
                href="/"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
              <a
                href="/Market"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Market' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Market
              </a>
              <a
                href="/NftHandycraft"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/NftHandycraft' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                NFT Handycraft
              </a>
              <a
                href="/ProductNfts"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/ProductNfts' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Product NFTs
              </a>
              <a
                href="/NFTMarket"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/NFTMarket' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                NFT Market
              </a>
              {/* <a
                href="/Artisans"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Artisans' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Artisans
              </a> */}
              <a
                href="/Virtual Museum"
                className={`transition-all duration-200 hover:underline underline-offset-4 cursor-pointer ${pathname === '/Virtual Museum' ? 'underline font-semibold' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Virtual Museum
              </a>
              {(adminMounted && isAdmin) || userMounted ? (
                <>
                  {adminMounted && isAdmin ? (
                    <div className="flex flex-col gap-2 pt-1 border-t border-[#693422]/20">
                      <span className="text-xs text-[#290E0A]/80">Hi, Admin</span>
                      <button
                        type="button"
                        className="text-left text-sm font-medium text-[#693422] underline underline-offset-2"
                        onClick={() => {
                          clearAdminSession()
                          router.push('/')
                          setMobileMenuOpen(false)
                        }}
                      >
                        Sign out
                      </button>
                    </div>
                  ) : userMounted && isLoggedIn ? (
                    <div className="flex flex-col gap-2 pt-1 border-t border-[#693422]/20">
                      <span className="text-xs text-[#290E0A]/80">Signed in as {displayName}</span>
                      <button
                        type="button"
                        className="text-left text-sm font-medium text-[#693422] underline underline-offset-2"
                        onClick={() => {
                          clearSession()
                          setMobileMenuOpen(false)
                        }}
                      >
                        Sign out
                      </button>
                    </div>
                  ) : userMounted ? (
                    <div className="flex flex-col gap-2 pt-1 border-t border-[#693422]/20">
                      <button
                        type="button"
                        className="text-left text-sm font-medium text-[#693422] underline underline-offset-2"
                        onClick={() => {
                          setUserAuthMode('login')
                          setUserAuthOpen(true)
                          setMobileMenuOpen(false)
                        }}
                      >
                        Sign in
                      </button>
                      <button
                        type="button"
                        className="text-left text-sm font-medium text-[#290E0A]/90"
                        onClick={() => {
                          setUserAuthMode('signup')
                          setUserAuthOpen(true)
                          setMobileMenuOpen(false)
                        }}
                      >
                        Create account
                      </button>
                    </div>
                  ) : null}
                </>
              ) : null}
             
            </div>
          )}
        </div>
      </div>
      <div className='bg-[#693422] py-2'>
        <div className='containerpadding container mx-auto'>
          {/* Desktop Layout */}
          <div className='hidden lg:flex justify-between items-center'>
            <div className='flex items-center gap-2'>
              {/* <div>
                <Image 
                  src='/images/LAKARCADelogo.png' 
                  alt='logo' 
                  width={30} 
                  height={30}
                  className="object-contain"
                  style={{ height: 'auto' }}
                />
              </div> */}
              <div>
                <p className='text-white text-sm font-bold'>LAKARCADE</p>
                <p className='text-white text-sm'>Sri Lanka gift and receive</p>
              </div>
            </div>

            <div className="flex-1 max-w-2xl mx-4">
              <form className="relative">
                <div className="relative">
                  <input
                    type="search"
                    placeholder="Search for handicrafts, NFTs, artisans..."
                    className="w-full text-sm py-2.5 px-4 pr-12 bg-[#290E0A] text-[#290E0A] placeholder-[#F6E7CA]/60 focus:outline-none focus:ring-2 focus:ring-[#F6E7CA] border-2 border-[#F6E7CA]/30"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#290E0A] hover:bg-[#290E0A]/90 text-[#F6E7CA] rounded-full p-2 transition-colors cursor-pointer"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-4.35-4.35M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {adminMounted && isAdmin ? (
                <>
                  <span className="text-white text-xs max-w-[120px] truncate hidden xl:inline" title="Admin">
                    Hi, Admin
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearAdminSession()
                      router.push('/')
                    }}
                    className="text-white text-xs hover:text-[#F6E7CA] underline underline-offset-2"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                userMounted &&
                (isLoggedIn ? (
                  <>
                    <span className="text-white text-xs max-w-[120px] truncate hidden xl:inline" title={displayName}>
                      Hi, {displayName}
                    </span>
                    <button
                      type="button"
                      onClick={() => clearSession()}
                      className="text-white text-xs hover:text-[#F6E7CA] underline underline-offset-2"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setUserAuthMode('login')
                      setUserAuthOpen(true)
                    }}
                    className="text-white text-sm hover:text-[#F6E7CA] underline underline-offset-2"
                  >
                    Account
                  </button>
                ))
              )}
              <IoCartOutline className='text-white text-2xl ml-1 mr-2 cursor-pointer hover:text-[#F6E7CA] transition-colors' />
            </div>
          </div>

          {/* Mobile Layout */}
          <div className='lg:hidden'>
            <div className='flex justify-between items-center mb-3'>
              <div className='flex items-center gap-2'>
                {/* <div>
                  <Image 
                    src='/images/LAKARCADelogo.png' 
                    alt='logo' 
                    width={25} 
                    height={25}
                    className="object-contain"
                    style={{ height: 'auto' }}
                  />
                </div> */}
                <div>
                  <p className='text-white text-xs font-bold'>LAKARCADE</p>
                  <p className='text-white text-[10px]'>Sri Lanka gift and receive</p>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                {adminMounted && isAdmin ? (
                  <>
                    <span className="text-white text-[10px] sm:text-xs whitespace-nowrap">Hi, Admin</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearAdminSession()
                        router.push('/')
                      }}
                      className="text-white text-[10px] hover:text-[#F6E7CA] underline underline-offset-2 whitespace-nowrap"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  userMounted &&
                  (isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => clearSession()}
                      className="text-white text-[10px] hover:text-[#F6E7CA] underline underline-offset-2 whitespace-nowrap"
                    >
                      Sign out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setUserAuthMode('login')
                        setUserAuthOpen(true)
                      }}
                      className="text-white text-xs hover:text-[#F6E7CA] underline underline-offset-2"
                    >
                      Account
                    </button>
                  ))
                )}
                <IoCartOutline className='text-white text-xl cursor-pointer hover:text-[#F6E7CA] transition-colors' />
              </div>
            </div>
            <div className="w-full">
              <form className="relative">
                <div className="relative">
                  <input
                    type="search"
                    placeholder="Search..."
                    className="w-full text-xs py-2 px-3 pr-10 bg-[#290E0A] text-white placeholder-[#F6E7CA]/60 focus:outline-none focus:ring-2 focus:ring-[#F6E7CA] border-2 border-[#F6E7CA]/30"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#290E0A] hover:bg-[#290E0A]/90 text-[#F6E7CA] rounded-full p-1.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m21 21-4.35-4.35M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

export default navbar