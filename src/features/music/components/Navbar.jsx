// src/features/music/components/Navbar.jsx
import React from 'react'
import { assets } from '../../../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useLayout } from '../../../layout/context/LayoutContext'
import { useUserProfile } from '@/features/user/context/UserProfileContext' // ✅ add

const Navbar = () => {
    const navigate = useNavigate();
    const { isSidebarOpen, setIsSidebarOpen, setIsMobileSidebarOpen } = useLayout();
    const { profile } = useUserProfile(); // ✅ get logged-in profile
    const initial =
        (profile?.name || profile?.username || profile?.email || 'S')
            .toString()
            .trim()
            .charAt(0)
            .toUpperCase() || 'S'; // ✅ first letter fallback

    return (
        <>
            <div className='w-full flex justify-between items-center font-semibold'>

                <div className='flex items-center gap-2'>
                    {/* Mobile hamburger (overlay) */}
                    <button
                        className='lg:hidden w-8 h-8 bg-black rounded-2xl grid place-items-center'
                        onClick={() => setIsMobileSidebarOpen(true)}
                        aria-label="Open menu"
                        title="Menu"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z" /></svg>
                    </button>

                    {/* Desktop toggle (collapse/expand rail) */}
                    <button
                        className='hidden lg:grid w-8 h-8 bg-black rounded-2xl place-items-center'
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        aria-label="Toggle sidebar"
                        title={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                    >
                        {/* show different icon based on state */}
                        {isSidebarOpen ? (
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16 7l-1.41 1.41L17.17 11H7v2h10.17l-2.58 2.59L16 17l5-5z" /></svg>
                        ) : (
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h18v2H3zM3 11h15v2H3zM3 16h18v2H3z" /></svg>
                        )}
                    </button>

                    {/* existing arrows */}
                    <img onClick={() => navigate(-1)} className='w-8 bg-black p-2 rounded-2xl cursor-pointer' src={assets.arrow_left} alt="" />
                    <img onClick={() => navigate(1)} className='w-8 bg-black p-2 rounded-2xl cursor-pointer' src={assets.arrow_right} alt="" />
                </div>

                <div className='flex items-center gap-4'>
                    {/* <p
                        onClick={() => navigate('/pricing')}
                        className='bg-white text-black text-[15px] px-4 py-1 rounded-2xl hidden md:block cursor-pointer'
                        title='Explore Premium'
                    >
                        Explore Premium
                    </p>
                    <p className='bg-black py-1 px-3 rounded-2xl text-[15px] cursor-pointer'>Install App</p> */}

                    {/* ✅ first letter from logged-in user */}
                    {/* <p
                        onClick={() => navigate('/profile')}
                        className='bg-purple-500 text-black w-7 h-7 rounded-full flex items-center justify-center cursor-pointer'
                    >
                        {initial}
                    </p> */}
                </div>
            </div>

            {/* <div className='flex items-center gap-2 mt-4'>
                <p className='bg-white text-black px-4 py-1 rounded-2xl cursor-pointer'>All</p>
                <p className='bg-black px-4 py-1 rounded-2xl cursor-pointer'>Music</p>
                <p className='bg-black px-4 py-1 rounded-2xl cursor-pointer'>Podcast</p>
            </div> */}
        </>
    )
}

export default Navbar
