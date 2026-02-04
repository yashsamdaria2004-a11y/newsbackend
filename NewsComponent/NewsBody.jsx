import React, { useState, useEffect, useCallback } from "react";
import {
  Newspaper,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  ExternalLink,
  Globe,
  RefreshCw,
  Loader,
  ChevronRight,
  DollarSign,
  Building2,
  ChartBar,
  Briefcase,
  Sparkles,
  BarChart3,
  ArrowUpRight,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const NewsFeed = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
const navigate = useNavigate();

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Extract domain from URL
  const getDomain = (url) => {
    try {
      const domain = new URL(url).hostname;
      return domain.replace("www.", "").replace(".com", "").split(".")[0];
    } catch {
      return "Unknown";
    }
  };

  // Get source icon based on source name
  const getSourceIcon = (sourceName) => {
    const source = sourceName?.toLowerCase() || "";
    
    if (source.includes("yahoo")) return <DollarSign className="h-4 w-4 text-blue-600" />;
    if (source.includes("bloomberg")) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (source.includes("cnbc")) return <ChartBar className="h-4 w-4 text-red-600" />;
    if (source.includes("reuters")) return <Globe className="h-4 w-4 text-purple-600" />;
    if (source.includes("financial")) return <Briefcase className="h-4 w-4 text-orange-600" />;
    if (source.includes("market")) return <BarChart3 className="h-4 w-4 text-indigo-600" />;
    
    return <Newspaper className="h-4 w-4 text-gray-600" />;
  };

  // Calculate read time
  const calculateReadTime = (content) => {
    const wordCount = content?.split(" ")?.length || 0;
    const minutes = Math.ceil(wordCount / 200);
    return `${Math.max(1, minutes)} min read`;
  };

  // Fetch articles
  const fetchArticles = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      
      const response = await fetch("http://localhost:5000/api/news");
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setArticles(data.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching news:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // Handle article click
  const handleArticleClick = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 grid-cols-4 gap-6">
      {[...Array(12)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
          <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300"></div>
          <div className="p-5">
            <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-4/5 mb-4"></div>
            <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-full mb-2"></div>
            <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-3/4 mb-6"></div>
            <div className="flex items-center justify-between">
              <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-24"></div>
              <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-16"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full px-0 py-0">
      {/* Full-width header */}
  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 px-6 py-8 mb-12">
  <div className="max-w-7xl mx-auto">
    <button
      onClick={() => navigate("/")}
      className="flex items-center gap-2 text-slate-300 hover:text-white mb-8 transition-colors group"
    >
      <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
      <span className="text-sm font-medium">Back to Dashboard</span>
    </button>

    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
      <div>
        <div className="flex items-center gap-4 mb-4">
          <div className="p-2.5 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl">
            <TrendingUp className="h-6 w-6 text-slate-200" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">BCSH Times</h1>
            <p className="text-slate-300 mt-1.5">Market intelligence & financial insights</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-6">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/30 border border-slate-700 rounded-lg">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-slate-300">Live Updates</span>
          </div>
          <div className="px-3 py-1.5 bg-slate-800/30 border border-slate-700 rounded-lg">
            <span className="text-xs text-slate-300">{articles.length} Articles</span>
          </div>
        </div>
      </div>
      
      <button
        onClick={() => fetchArticles(true)}
        disabled={refreshing || loading}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 self-start lg:self-center"
      >
        {refreshing ? (
          <Loader className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5" />
        )}
        <span className="text-sm font-medium">Refresh</span>
      </button>
    </div>
  </div>
</div>

      {/* Main content - full width */}
      <div className="px-8 max-w-7xl mx-auto">
        {/* Error Message */}
        {error && (
          <div className="mb-8 p-5 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-2xl shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-red-700 text-lg">Failed to load financial news</p>
                <p className="text-red-600">{error}</p>
              </div>
              <button
                onClick={() => fetchArticles()}
                className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Articles Grid - Full width with 4 columns */}
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-1 grid-cols-3 gap-8">
              {articles.map((article, index) => {
                const readTime = calculateReadTime(article.content);
                const isStockArticle = article.title?.toLowerCase().includes("stock") || 
                                      article.title?.toLowerCase().includes("nasdaq") ||
                                      article.title?.toLowerCase().includes("nyse");
                
                return (
                  <div
                    key={`${article.url}-${index}`}
                    onClick={() => handleArticleClick(article.url)}
                    className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-2xl hover:border-blue-300 transition-all duration-300 cursor-pointer flex flex-col h-full transform hover:-translate-y-1"
                  >
                    {/* Article Image */}
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={article.urlToImage || `https://source.unsplash.com/random/800x600?finance,business,stock,${index}`}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => {
                          e.target.src = `https://source.unsplash.com/random/800x600?finance,business,stock,${index}`;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                      
                      {/* Stock Badge */}
                      {isStockArticle && (
                        <div className="absolute top-4 left-4">
                          <div className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-bold rounded-xl shadow-xl flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            STOCK NEWS
                          </div>
                        </div>
                      )}
                      
                      {/* Source Badge */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center gap-2 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-xl shadow-md">
                          <div className="p-1.5 bg-blue-50 rounded-lg">
                            {getSourceIcon(article.source?.name)}
                          </div>
                          <span className="font-bold text-gray-900 text-sm">
                            {getDomain(article.url).slice(0, 12).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Published Time */}
                      <div className="absolute bottom-4 left-4">
                        <div className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm text-white rounded-xl">
                          <Calendar className="h-4 w-4" />
                          <span className="font-medium text-sm">{formatDate(article.publishedAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Article Content */}
                    <div className="p-6 flex-1 flex flex-col">
                      {/* Title */}
                      <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-700 transition-colors line-clamp-2 flex-1 leading-tight">
                        {article.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-600 mb-5 line-clamp-3 flex-1 text-sm leading-relaxed">
                        {article.description || article.content?.substring(0, 180) + "..."}
                      </p>

                      {/* Footer */}
                      <div className="mt-auto pt-5 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-gray-500">
                            <Clock className="h-4 w-4" />
                            <span className="font-medium">{readTime}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-3 transition-all">
                            <span>Read Full</span>
                            <ArrowUpRight className="h-5 w-5" />
                          </div>
                        </div>
                        
                        {/* Author */}
                        {article.author && (
                          <div className="mt-3 text-sm text-gray-500 truncate">
                            By {article.author}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {articles.length === 0 && !loading && !error && (
              <div className="text-center py-24">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-6">
                  <BookOpen className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">No financial news available</h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                  We couldn't fetch any market updates at the moment. This could be due to API limits or connectivity issues.
                </p>
                <button
                  onClick={() => fetchArticles(true)}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl text-lg font-bold"
                >
                  <RefreshCw className="h-6 w-6" />
                  Refresh Financial News
                </button>
              </div>
            )}

            {/* Footer */}
            {articles.length > 0 && (
              <div className="mt-16 pt-10 border-t border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="text-gray-600">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <p className="text-lg font-medium">Live financial coverage • Updated just now</p>
                    </div>
                    <p className="text-gray-500">
                      Powered by global financial news sources • Click any card to read complete analysis
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="px-5 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 rounded-xl font-medium">
                      Total: {articles.length} articles
                    </div>
                    <button
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="px-5 py-2.5 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-colors font-medium"
                    >
                      Back to Top
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NewsFeed;