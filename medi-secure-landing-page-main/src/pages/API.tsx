
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Code, Key, Zap, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";

const API = () => {
  const apiFeatures = [
    {
      icon: <Code className="w-8 h-8 text-indigo-600" />,
      title: "RESTful API",
      description: "Simple, intuitive REST API with comprehensive documentation and examples."
    },
    {
      icon: <Key className="w-8 h-8 text-indigo-600" />,
      title: "Secure Authentication",
      description: "OAuth 2.0 and API key authentication with granular permission controls."
    },
    {
      icon: <Zap className="w-8 h-8 text-indigo-600" />,
      title: "High Performance",
      description: "Optimized endpoints with rate limiting and caching for maximum performance."
    },
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "Enterprise Ready",
      description: "99.9% uptime SLA with comprehensive monitoring and error handling."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Developer <span className="text-indigo-600">API</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Build powerful applications with our secure and scalable API. Easy to integrate, impossible to compromise.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {apiFeatures.map((feature, index) => (
              <Card key={index} className="p-8">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>

          <div className="bg-gray-900 rounded-2xl p-8 text-white">
            <h2 className="text-3xl font-bold mb-6">Quick Start Example</h2>
            <div className="bg-gray-800 rounded-lg p-6 overflow-x-auto">
              <pre className="text-green-400 text-sm">
{`// Upload a file
const response = await fetch('https://api.medilocker.com/v1/files', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    filename: 'document.pdf',
    data: base64Data,
    encrypted: true
  })
});

const result = await response.json();
console.log('File uploaded:', result.fileId);`}
              </pre>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default API;
