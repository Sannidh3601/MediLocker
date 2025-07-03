
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Code, Book, Zap, Shield, Download, ExternalLink } from "lucide-react";

const Documentation = () => {
  const sections = [
    {
      icon: <Zap className="w-8 h-8 text-indigo-600" />,
      title: "Quick Start",
      description: "Get up and running with Medilocker in minutes",
      links: ["Installation", "First Steps", "Basic Configuration"]
    },
    {
      icon: <Code className="w-8 h-8 text-indigo-600" />,
      title: "API Reference",
      description: "Complete API documentation with examples",
      links: ["Authentication", "File Operations", "User Management"]
    },
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "Security Guide",
      description: "Best practices for secure implementation",
      links: ["Encryption", "Access Control", "Security Policies"]
    },
    {
      icon: <Book className="w-8 h-8 text-indigo-600" />,
      title: "Tutorials",
      description: "Step-by-step guides and examples",
      links: ["File Upload", "Sharing Files", "Mobile Integration"]
    }
  ];

  const codeExample = `// Initialize Medilocker SDK
import { Medilocker } from '@medilocker/sdk';

const client = new Medilocker({
  apiKey: 'your_api_key',
  endpoint: 'https://api.medilocker.com'
});

// Upload a file
const file = await client.files.upload({
  filename: 'document.pdf',
  data: fileBuffer,
  encrypted: true
});

console.log('File uploaded:', file.id);`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Documentation</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to integrate Medilocker into your applications and workflows.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {sections.map((section, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="mb-4">{section.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{section.title}</h3>
                <p className="text-gray-600 mb-4">{section.description}</p>
                <div className="space-y-2">
                  {section.links.map((link, linkIndex) => (
                    <div key={linkIndex} className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 cursor-pointer">
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm">{link}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Code Example</h2>
              <Card className="overflow-hidden">
                <div className="bg-gray-900 p-6">
                  <pre className="text-green-400 text-sm overflow-x-auto">
                    <code>{codeExample}</code>
                  </pre>
                </div>
              </Card>
            </div>
            
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">SDK Downloads</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-900">JavaScript SDK</div>
                      <div className="text-sm text-gray-600">v2.1.0</div>
                    </div>
                    <Download className="w-5 h-5 text-indigo-600 cursor-pointer" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-900">Python SDK</div>
                      <div className="text-sm text-gray-600">v1.8.3</div>
                    </div>
                    <Download className="w-5 h-5 text-indigo-600 cursor-pointer" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-900">Go SDK</div>
                      <div className="text-sm text-gray-600">v1.2.1</div>
                    </div>
                    <Download className="w-5 h-5 text-indigo-600 cursor-pointer" />
                  </div>
                </div>
              </Card>
              
              <Card className="p-6 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                <h3 className="text-xl font-bold mb-4">Need Help?</h3>
                <p className="mb-4">
                  Join our developer community for support, examples, and discussions.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-indigo-200">
                    <ExternalLink className="w-4 h-4" />
                    <span>Discord Community</span>
                  </div>
                  <div className="flex items-center gap-2 cursor-pointer hover:text-indigo-200">
                    <ExternalLink className="w-4 h-4" />
                    <span>GitHub Repository</span>
                  </div>
                  <div className="flex items-center gap-2 cursor-pointer hover:text-indigo-200">
                    <ExternalLink className="w-4 h-4" />
                    <span>Stack Overflow</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Documentation;
