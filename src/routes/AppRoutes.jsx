import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import RoutePage from "@/ui/RoutePage";
import RouteTransitionOverlay from "@/ui/RouteTransitionOverlay";
import RequireGuestOnlyHome from "@/features/auth/routes/RequireGuestOnlyHome";

import PricingPage from "@/features/billing/pages/PricingPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";

import AppShell from "@/layout/AppShell";

import DisplayHome from "@/features/music/pages/DisplayHome";
import DisplayAlbum from "@/features/music/pages/DisplayAlbum";
import ProfilePage from "@/features/music/pages/ProfilePage";
import LogoutPage from "@/features/auth/pages/LogoutPage";
import PlaylistPage from "@/features/music/pages/PlaylistPage";
import SearchPage from "@/features/music/pages/SearchPage";
import ExplorePage from "@/features/music/pages/ExplorePage";
import YTPlayerPage from "@/features/music/youtube/YTPlayerPage";
import GenrePage from "@/features/music/pages/GenrePage";
import LibraryPage from "@/features/music/pages/LibraryPage";
import NowPlayingPage from "@/features/music/pages/NowPlayingPage";
import About from "@/features/music/pages/About";
import Contact from "@/features/music/pages/Contact";
import Page404 from "@/features/404/Page404";
import BlogPage from "@/features/blog/BlogPage";
import BlogDetail from "@/features/blog/BlogDetail";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import SetPasswordPage from "@/features/auth/pages/SetPasswordPage";

import Terms from "@/features/music/pages/Terms";
import Privacy from "@/features/music/pages/Privacy";
import Disclaimer from "@/features/music/pages/Disclaimer";
import Copyright from "@/features/music/pages/Copyright";

import AdminLogin from "@/features/admin/pages/AdminLogin";
import AdminShell from "@/features/admin/layout/AdminShell";
import RequireAdmin from "@/features/admin/routes/RequireAdmin";
import Dashboard from "@/features/admin/pages/Dashboard";
import UserList from "@/features/admin/pages/UserList";
import UploadMusic from "@/features/admin/pages/UploadMusic";
import SongMaster from "@/features/admin/pages/SongMaster";
import YoutubeSongMaster from "@/features/admin/pages/YoutubeSongMaster";
import MusicCategoryMaster from "@/features/admin/pages/MusicCategoryMaster";
import AlbumMaster from "@/features/admin/pages/AlbumMaster";
import PlaylistMaster from "@/features/admin/pages/PlaylistMaster";
import GenreMaster from "@/features/admin/pages/GenreMaster";
import BlogMaster from "@/features/admin/pages/BlogMaster";
import HomeSectionList from "@/features/admin/pages/HomeSectionList";

import RequireAuth from "@/features/auth/routes/RequireAuth";
import RedirectIfAuth from "@/features/auth/routes/RedirectIfAuth";

const AppRoutes = () => {
    const location = useLocation();

    // 🔒 Public/Auth/Admin full-screen routes
    const isPublicOrAdmin =
        /^(\/(pricing|login|forgot-password|register|admin))(\/|$)/.test(location.pathname);


    const isKnownRoute =
        /^(\/($|album|profile|logout|playlist|search|explore|watch|blogs|about|contact|genre|library|now-playing|set-password))/.test(location.pathname) ||
        /^(\/(pricing|login|register|forgot-password))/.test(location.pathname) ||
        /^(\/admin)/.test(location.pathname) ||
        /^(\/(terms|privacy|disclaimer|copyright))/.test(location.pathname);

    return (
        <>
            <RouteTransitionOverlay />

            {/* =====================================================
               🌍 ALWAYS PUBLIC LEGAL ROUTES
            ===================================================== */}
            <Routes>
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/disclaimer" element={<Disclaimer />} />
                <Route path="/copyright" element={<Copyright />} />
            </Routes>

            {/* =====================================================
               🔒 APP SHELL (HOME PUBLIC, REST AUTH)
            ===================================================== */}
            {!isPublicOrAdmin && (
                <Routes>
                    <Route path="/" element={<AppShell />}>
                        {/* ✅ PUBLIC HOME */}
                        <Route
                            index
                            element={
                                <RequireGuestOnlyHome>
                                    <DisplayHome />
                                </RequireGuestOnlyHome>
                            }
                        />

                        {/* 🔒 AUTH REQUIRED */}
                        <Route
                            path="album/:slug"
                            element={
                                    <DisplayAlbum />
                            }
                        />
                        <Route
                            path="profile"
                            element={
                                <RequireAuth>
                                    <ProfilePage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="logout"
                            element={
                                <RequireAuth>
                                    <LogoutPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="playlist/:id"
                            element={
                                <RequireAuth>
                                    <PlaylistPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="search"
                            element={
                                <SearchPage />
                            }
                        />
                        <Route
                            path="explore"
                            element={
                                <ExplorePage />
                            }
                        />
                        <Route
                            path="watch"
                            element={<YTPlayerPage />}
                        />
                        <Route
                            path="blogs"
                            element={
                                <BlogPage />
                            }
                        />
                        <Route
                            path="blogs/:slug"
                            element={
                                <BlogDetail />
                            }
                        />
                        <Route
                            path="about"
                            element={
                                <RequireAuth>
                                    <About />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="contact"
                            element={
                                <RequireAuth>
                                    <Contact />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="genre/:slug"
                            element={
                                <RequireAuth>
                                    <GenrePage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="library"
                            element={
                                <LibraryPage />
                            }
                        />
                        <Route
                            path="now-playing"
                            element={
                                <RequireAuth>
                                    <NowPlayingPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="set-password"
                            element={
                                <RequireAuth>
                                    <SetPasswordPage />
                                </RequireAuth>
                            }
                        />
                        {/* <Route
                            path="test"
                            element={
                                <RequireAuth>
                                    <Test />
                                </RequireAuth>
                            }
                        /> */}
                    </Route>
                </Routes>
            )}

            {/* =====================================================
               🔓 PUBLIC + ADMIN (ANIMATED)
            ===================================================== */}
            {isPublicOrAdmin && (
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        {/* PUBLIC */}
                        <Route
                            path="/pricing"
                            element={
                                <RoutePage>
                                    <PricingPage />
                                </RoutePage>
                            }
                        />
                        <Route
                            path="/login"
                            element={
                                <RoutePage>
                                    <RedirectIfAuth>
                                        <LoginPage />
                                    </RedirectIfAuth>
                                </RoutePage>
                            }
                        />
                        <Route
                            path="/forgot-password"
                            element={
                                <RoutePage>
                                    <RedirectIfAuth>
                                        <ForgotPasswordPage />
                                    </RedirectIfAuth>
                                </RoutePage>
                            }
                        />
                        <Route
                            path="/register"
                            element={
                                <RoutePage>
                                    <RedirectIfAuth>
                                        <RegisterPage />
                                    </RedirectIfAuth>
                                </RoutePage>
                            }
                        />

                        {/* ADMIN */}
                        <Route
                            path="/admin/login"
                            element={
                                <RoutePage>
                                    <AdminLogin />
                                </RoutePage>
                            }
                        />
                        <Route
                            path="/admin/*"
                            element={
                                <RequireAdmin>
                                    <RoutePage>
                                        <AdminShell />
                                    </RoutePage>
                                </RequireAdmin>
                            }
                        >
                            <Route index element={<Dashboard />} />
                            <Route path="users" element={<UserList />} />
                            <Route path="music/upload" element={<UploadMusic />} />
                            <Route path="masters">
                                <Route path="songs" element={<SongMaster />} />
                                <Route path="YTsongs" element={<YoutubeSongMaster />} />
                                <Route path="albums" element={<AlbumMaster />} />
                                <Route path="category" element={<MusicCategoryMaster />} />
                                <Route path="playlists" element={<PlaylistMaster />} />
                                <Route path="genres" element={<GenreMaster />} />
                                <Route path="blogs" element={<BlogMaster />} />
                                <Route path="sections" element={<HomeSectionList />} />
                            </Route>
                        </Route>
                    </Routes>
                </AnimatePresence>
            )}

            {!isKnownRoute && (
                <Routes>
                    <Route path="*" element={<Page404 />} />
                </Routes>
            )}
        </>
    );
};

export default AppRoutes;
