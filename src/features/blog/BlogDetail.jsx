import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../music/components/Navbar";
import { getBlogBySlug } from "../music/lib/api";

const IMG_BASE =
    `${import.meta.env.VITE_API_BASE_URL}/public/uploads/blogs_img/`;

const BlogDetail = () => {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getBlogBySlug(slug)
            .then(setBlog)
            .finally(() => setLoading(false));
    }, [slug]);

    if (loading) {
        return <div className="text-white p-6">Loading...</div>;
    }

    if (!blog) {
        return <div className="text-white p-6">Blog not found</div>;
    }

    return (
        <div className="min-h-screen text-white">
            <Navbar />

            <div className="mx-auto max-w-3xl px-4 pt-6">
                <h1 className="text-3xl font-bold">{blog.title}</h1>

                {blog.featured_image && (
                    <img
                        src={IMG_BASE + blog.featured_image}
                        className="mt-4 rounded-2xl w-full object-cover"
                        alt=""
                    />
                )}

                <article
                    className="
        mt-8 max-w-none blog-content
        prose prose-invert

        prose-p:my-5
        prose-headings:mt-8
        prose-headings:mb-4
        prose-h1:text-white
        prose-h2:text-white
        prose-h3:text-white

        prose-hr:my-8
        prose-img:my-6 prose-img:rounded-xl

        prose-ul:my-5
        prose-ol:my-5
        prose-li:my-2

        prose-blockquote:my-6
        prose-p:text-white/80
        prose-li:text-white/80
    "
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />
            </div>
        </div>
    );
};

export default BlogDetail;
