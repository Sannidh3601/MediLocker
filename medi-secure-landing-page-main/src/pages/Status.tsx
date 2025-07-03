
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react";

const Status = () => {
  const services = [
    {
      name: "File Storage API",
      status: "operational",
      uptime: "99.98%",
      responseTime: "245ms"
    },
    {
      name: "Web Application",
      status: "operational",
      uptime: "99.99%",
      responseTime: "156ms"
    },
    {
      name: "Mobile Apps",
      status: "operational",
      uptime: "99.97%",
      responseTime: "189ms"
    },
    {
      name: "Authentication Service",
      status: "operational",
      uptime: "99.99%",
      responseTime: "89ms"
    },
    {
      name: "File Sync Service",
      status: "degraded",
      uptime: "99.85%",
      responseTime: "412ms"
    },
    {
      name: "Backup Systems",
      status: "operational",
      uptime: "100%",
      responseTime: "134ms"
    }
  ];

  const incidents = [
    {
      title: "Intermittent sync delays",
      status: "investigating",
      time: "2 hours ago",
      description: "We're investigating reports of slower than normal file synchronization."
    },
    {
      title: "API rate limiting issues",
      status: "resolved",
      time: "1 day ago",
      description: "Resolved an issue causing some API requests to be incorrectly rate limited."
    },
    {
      title: "Scheduled maintenance completed",
      status: "resolved",
      time: "3 days ago",
      description: "Completed scheduled database maintenance with no service disruption."
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "degraded":
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case "outage":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "investigating":
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "text-green-600 bg-green-50";
      case "degraded":
        return "text-yellow-600 bg-yellow-50";
      case "outage":
        return "text-red-600 bg-red-50";
      case "investigating":
        return "text-blue-600 bg-blue-50";
      case "resolved":
        return "text-green-600 bg-green-50";
      default:
        return "text-green-600 bg-green-50";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              System <span className="text-indigo-600">Status</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Real-time status of all Medilocker services and infrastructure.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-4 gap-6 mb-16">
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">99.98%</div>
              <div className="text-gray-600">Overall Uptime</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-indigo-600 mb-2">6</div>
              <div className="text-gray-600">Services</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">189ms</div>
              <div className="text-gray-600">Avg Response</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">1</div>
              <div className="text-gray-600">Active Issues</div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Service Status</h2>
              <div className="space-y-4">
                {services.map((service, index) => (
                  <Card key={index} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(service.status)}
                        <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(service.status)}`}>
                        {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Uptime (30 days)</div>
                        <div className="font-semibold text-gray-900">{service.uptime}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Response Time</div>
                        <div className="font-semibold text-gray-900">{service.responseTime}</div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Recent Incidents</h2>
              <div className="space-y-6">
                {incidents.map((incident, index) => (
                  <Card key={index} className="p-6">
                    <div className="flex items-start gap-3 mb-3">
                      {getStatusIcon(incident.status)}
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{incident.title}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(incident.status)}`}>
                            {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                          </span>
                          <span className="text-sm text-gray-500">{incident.time}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600">{incident.description}</p>
                  </Card>
                ))}
              </div>
              
              <Card className="p-6 mt-8 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                <h3 className="text-xl font-bold mb-4">Subscribe to Updates</h3>
                <p className="mb-4">
                  Get notified about service status changes and maintenance windows.
                </p>
                <div className="flex gap-3">
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="flex-1 px-4 py-2 rounded-lg text-gray-900"
                  />
                  <button className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                    Subscribe
                  </button>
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

export default Status;
