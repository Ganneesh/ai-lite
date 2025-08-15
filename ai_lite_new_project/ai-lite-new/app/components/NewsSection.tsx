"use client";

import React, { useState, useEffect } from 'react';

interface Article {
    source: {
        name: string;
    };
    title: string;
    description: string;
    url: string;
    image: string;
    publishedAt: string;
}

const NewsSection: React.FC = () => {
    const [news, setNews] = useState<Article[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await fetch('/api/get-ai-news');
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || "Failed to fetch news.");
                }
                const data = await response.json();
                setNews(data.articles);
            } catch (err: any) {
                console.error("News Fetch Error:", err);
                setError(err.message || "Failed to load news.");
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, []);

    return (
        <div className="mt-8 mb-8">
            <h3 className="text-3xl font-extrabold text-gray-900 mb-6">Latest AI News</h3>
            {loading && (
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 text-center text-gray-600">
                    <div className="animate-spin inline-block w-6 h-6 border-[3px] border-current border-t-transparent text-indigo-500 rounded-full" role="status" aria-label="loading">
                        <span className="sr-only">Loading...</span>
                    </div>
                    <p className="mt-2">Fetching the latest AI updates...</p>
                </div>
            )}

            {error && (
                <div className="bg-red-100 text-red-700 p-6 rounded-2xl shadow-lg border border-red-200">
                    <p className="font-bold">Error:</p>
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {news.map((article, index) => (
                        <a 
                            key={index} 
                            href={article.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className={`
                                bg-white p-6 rounded-2xl shadow-lg border border-gray-200 
                                transform hover:scale-[1.02] hover:shadow-xl transition-all duration-300
                                flex flex-col justify-between
                                ${index === 0 ? 'relative overflow-hidden group border-indigo-400 border-2' : ''}
                            `}
                        >
                            <div>
                                {index === 0 && (
                                    <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                                        Latest
                                    </div>
                                )}
                                {article.image ? (
                                    <img src={article.image} alt={article.title} className="w-full h-32 object-cover rounded-xl mb-4" />
                                ) : (
                                    <div className="w-full h-32 bg-gray-200 rounded-xl mb-4 flex items-center justify-center">
                                        <span className="text-gray-500 text-sm font-semibold">Image not available</span>
                                    </div>
                                )}
                                <h4 className="font-bold text-lg text-gray-900">{article.title}</h4>
                                <p className="text-sm text-gray-600 mt-1 flex-1">{article.description}</p>
                            </div>
                            <div className="mt-4 text-xs text-gray-500">
                                <span>{article.source.name}</span>
                            </div>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NewsSection;