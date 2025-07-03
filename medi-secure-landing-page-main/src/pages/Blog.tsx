
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Calendar, User, ArrowRight } from "lucide-react";

const Blog = () => {
  const posts = [
    {
      title: "The Future of Decentralized Storage",
      excerpt: "Exploring how decentralized storage is revolutionizing data privacy and security in the digital age.",
      author: "Sarah Chen",
      date: "December 15, 2024",
      category: "Technology"
    },
    {
      title: "Understanding End-to-End Encryption",
      excerpt: "A comprehensive guide to how end-to-end encryption works and why it's essential for your privacy.",
      author: "Michael Rodriguez",
      date: "December 10, 2024",
      category: "Security"
    },
    {
      title: "Building Privacy-First Applications",
      excerpt: "Best practices for developers who want to build applications that respect user privacy from the ground up.",
      author: "David Kim",
      date: "December 5, 2024",
      category: "Development"
    },
    {
      title: "The Economics of Data Privacy",
      excerpt: "Why investing in privacy is not just ethical but also makes good business sense in today's economy.",
      author: "Emma Thompson",
      date: "November 28, 2024",
      category: "Business"
    },
    {
      title: "Medilocker API v2.0 Release",
      excerpt: "Introducing new features and improvements in our latest API release, including enhanced security and performance.",
      author: "Alex Johnson",
      date: "November 20, 2024",
      category: "Product"
    },
    {
      title: "Comparing Storage Solutions",
      excerpt: "An in-depth comparison of traditional cloud storage vs. decentralized storage solutions.",
      author: "Lisa Park",
      date: "November 15, 2024",
      category: "Analysis"
    }
  ];

  const categories = ["All", "Technology", "Security", "Development", "Business", "Product", "Analysis"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Blog</span> & Insights
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Stay updated with the latest in privacy, security, and decentralized storage technology.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category, index) => (
              <button
                key={index}
                className={`px-4 py-2 rounded-full transition-colors ${
                  index === 0 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="mb-4">
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    {post.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
                  {post.title}
                </h3>
                <p className="text-gray-600 mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{post.date}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Blog;
