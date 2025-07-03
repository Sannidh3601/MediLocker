
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Calendar, Download } from "lucide-react";

const Press = () => {
  const pressReleases = [
    {
      title: "Medilocker Raises $50M Series B to Accelerate Decentralized Storage Adoption",
      date: "December 1, 2024",
      excerpt: "Funding will be used to expand global infrastructure and enhance security features."
    },
    {
      title: "Medilocker Launches Enterprise Security Suite",
      date: "November 15, 2024",
      excerpt: "New enterprise features include advanced admin controls and compliance tools."
    },
    {
      title: "Medilocker Reaches 1 Million Active Users Milestone",
      date: "October 20, 2024",
      excerpt: "Platform growth driven by increasing demand for private storage solutions."
    }
  ];

  const mediaKit = [
    { name: "Company Logo (PNG)", size: "2.3 MB" },
    { name: "Company Logo (SVG)", size: "45 KB" },
    { name: "Product Screenshots", size: "15.2 MB" },
    { name: "Executive Photos", size: "8.7 MB" },
    { name: "Brand Guidelines", size: "3.1 MB" }
  ];

  const coverage = [
    {
      publication: "TechCrunch",
      title: "Medilocker's Approach to Privacy-First Storage",
      date: "December 10, 2024"
    },
    {
      publication: "Forbes",
      title: "The Rise of Decentralized Storage Solutions",
      date: "November 25, 2024"
    },
    {
      publication: "Wired",
      title: "How Medilocker is Reshaping Digital Privacy",
      date: "November 12, 2024"
    },
    {
      publication: "The Verge",
      title: "Cloud Storage Gets a Privacy Makeover",
      date: "October 30, 2024"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Press</span> & Media
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Latest news, press releases, and media coverage about Medilocker and our mission to protect digital privacy.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Press Releases</h2>
              <div className="space-y-6">
                {pressReleases.map((release, index) => (
                  <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">{release.title}</h3>
                        <p className="text-gray-600 mb-3">{release.excerpt}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>{release.date}</span>
                        </div>
                      </div>
                      <ExternalLink className="w-5 h-5 text-gray-400 hover:text-indigo-600 flex-shrink-0" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Media Kit</h2>
              <Card className="p-6 mb-8">
                <p className="text-gray-600 mb-6">
                  Download our complete media kit including logos, product screenshots, executive photos, and brand guidelines.
                </p>
                <div className="space-y-3">
                  {mediaKit.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{item.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-500">{item.size}</span>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              
              <div className="bg-indigo-600 rounded-lg p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Media Inquiries</h3>
                <p className="mb-4">For press inquiries and interviews, contact our media team:</p>
                <div className="space-y-1">
                  <p>Email: press@medilocker.com</p>
                  <p>Phone: +1 (555) 123-4567</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Recent Coverage</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {coverage.map((article, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-indigo-600 mb-1">{article.publication}</div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{article.title}</h3>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        <span>{article.date}</span>
                      </div>
                    </div>
                    <ExternalLink className="w-5 h-5 text-gray-400 hover:text-indigo-600 flex-shrink-0" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Press;
