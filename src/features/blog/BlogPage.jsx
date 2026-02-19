import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../music/components/Navbar";
import { listBlogs } from "../music/lib/api";

const IMG_BASE =
    `${import.meta.env.VITE_API_BASE_URL}/public/uploads/blogs_img/`;

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        listBlogs()
            .then(setBlogs)
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen text-white">
            <Navbar />

            <div className="mx-auto max-w-6xl px-4 pt-6">
                <h1 className="text-3xl font-bold mb-6">Blogs</h1>

                {loading && <p className="text-white/60">Loading blogs...</p>}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {blogs.map((b) => (
                        <button
                            key={b.id}
                            onClick={() => navigate(`/blogs/${b.slug}`)}
                            className="text-left rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition overflow-hidden"
                        >
                            {b.featured_image && (
                                <img
                                    src={IMG_BASE + b.featured_image}
                                    className="h-44 w-full object-cover"
                                    alt=""
                                />
                            )}

                            <div className="p-4">
                                <h3 className="font-semibold text-lg line-clamp-2">
                                    {b.title}
                                </h3>
                                <p className="mt-1 text-sm text-white/65 line-clamp-2">
                                    {b.short_description}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>

                {!loading && blogs.length === 0 && (
                    <p className="text-white/60">No blogs available</p>
                )}
            </div>
        </div>
    );
};

export default BlogPage;
