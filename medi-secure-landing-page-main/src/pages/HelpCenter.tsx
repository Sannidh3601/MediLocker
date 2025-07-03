
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Search, Book, MessageCircle, Shield, Smartphone, Settings } from "lucide-react";

const HelpCenter = () => {
  const categories = [
    {
      icon: <Book className="w-8 h-8 text-indigo-600" />,
      title: "Getting Started",
      description: "Learn the basics of using Medilocker",
      articles: 12
    },
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "Security & Privacy",
      description: "Understanding our security features",
      articles: 8
    },
    {
      icon: <Smartphone className="w-8 h-8 text-indigo-600" />,
      title: "Mobile Apps",
      description: "Using Medilocker on your phone",
      articles: 15
    },
    {
      icon: <Settings className="w-8 h-8 text-indigo-600" />,
      title: "Account Settings",
      description: "Managing your account and preferences",
      articles: 10
    },
    {
      icon: <MessageCircle className="w-8 h-8 text-indigo-600" />,
      title: "Sharing & Collaboration",
      description: "Working with others securely",
      articles: 6
    }
  ];

  const popularArticles = [
    "How to create your first encrypted folder",
    "Setting up two-factor authentication",
    "Recovering your account safely",
    "Understanding file sharing permissions",
    "Syncing files across devices",
    "Using the mobile app offline"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Help</span> Center
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Find answers to your questions and learn how to get the most out of Medilocker.
            </p>
            
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for help articles..."
                className="w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-2xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent shadow-lg"
              />
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {categories.map((category, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="mb-4">{category.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  {category.title}
                </h3>
                <p className="text-gray-600 mb-4">{category.description}</p>
                <div className="text-sm text-indigo-600 font-semibold">
                  {category.articles} articles
                </div>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Articles</h2>
              <div className="space-y-4">
                {popularArticles.map((article, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    <span className="text-gray-700 hover:text-indigo-600 transition-colors">{article}</span>
                  </div>
                ))}
              </div>
            </Card>
            
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Still Need Help?</h3>
                <p className="text-gray-600 mb-4">
                  Can't find what you're looking for? Our support team is here to help.
                </p>
                <div className="space-y-3">
                  <button className="w-full text-left p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                    <div className="font-semibold text-indigo-600">Contact Support</div>
                    <div className="text-sm text-gray-600">Get help from our team</div>
                  </button>
                  <button className="w-full text-left p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                    <div className="font-semibold text-green-600">Live Chat</div>
                    <div className="text-sm text-gray-600">Chat with us now</div>
                  </button>
                </div>
              </Card>
              
              <Card className="p-6 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                <h3 className="text-xl font-bold mb-4">Video Tutorials</h3>
                <p className="mb-4">
                  Watch step-by-step video guides to master Medilocker features.
                </p>
                <button className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  Browse Videos
                </button>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default HelpCenter;
