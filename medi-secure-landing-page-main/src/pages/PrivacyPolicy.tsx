
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Shield, Eye, Lock, Users } from "lucide-react";

const PrivacyPolicy = () => {
  const principles = [
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "Data Minimization",
      description: "We collect only the minimum data necessary to provide our services."
    },
    {
      icon: <Eye className="w-8 h-8 text-indigo-600" />,
      title: "Transparency",
      description: "We are transparent about what data we collect and how we use it."
    },
    {
      icon: <Lock className="w-8 h-8 text-indigo-600" />,
      title: "Zero Knowledge",
      description: "We cannot access your encrypted files, even if we wanted to."
    },
    {
      icon: <Users className="w-8 h-8 text-indigo-600" />,
      title: "User Control",
      description: "You have complete control over your data and can delete it anytime."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Privacy</span> Policy
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Your privacy is fundamental to everything we do. Learn how we protect your data and respect your rights.
            </p>
            <div className="text-sm text-gray-500 mt-4">
              Last updated: December 29, 2024
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {principles.map((principle, index) => (
              <Card key={index} className="p-6 text-center">
                <div className="mb-4 flex justify-center">{principle.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{principle.title}</h3>
                <p className="text-gray-600 text-sm">{principle.description}</p>
              </Card>
            ))}
          </div>

          <div className="max-w-4xl mx-auto space-y-8">
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Information We Collect</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  <strong>Account Information:</strong> When you create an account, we collect your email address and encrypted password. We never store your password in plain text.
                </p>
                <p>
                  <strong>File Metadata:</strong> We collect basic file information such as filename, size, and creation date to provide our services. Your file contents are always encrypted and inaccessible to us.
                </p>
                <p>
                  <strong>Usage Information:</strong> We collect basic usage statistics to improve our services, such as login times and file access patterns. This data is aggregated and anonymized.
                </p>
                <p>
                  <strong>Technical Information:</strong> We collect technical information such as IP addresses, browser type, and device information for security and service improvement purposes.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Use Your Information</h2>
              <div className="space-y-4 text-gray-600">
                <p>We use your information solely to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Provide and maintain our storage services</li>
                  <li>Authenticate your identity and secure your account</li>
                  <li>Process your files and enable synchronization across devices</li>
                  <li>Communicate with you about service updates and security matters</li>
                  <li>Improve our services based on usage patterns</li>
                  <li>Comply with legal obligations when required</li>
                </ul>
                <p>
                  <strong>We never:</strong> Sell your data, use it for advertising, or share it with third parties for marketing purposes.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Security & Encryption</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  <strong>End-to-End Encryption:</strong> All your files are encrypted on your device before being uploaded to our servers. We use AES-256 encryption, the same standard used by governments and banks.
                </p>
                <p>
                  <strong>Zero-Knowledge Architecture:</strong> We cannot decrypt your files or access their contents. Only you have the encryption keys.
                </p>
                <p>
                  <strong>Secure Infrastructure:</strong> Our servers are hosted in SOC 2 compliant data centers with 24/7 monitoring and advanced security measures.
                </p>
                <p>
                  <strong>Regular Security Audits:</strong> We conduct regular security assessments and penetration testing to ensure the highest security standards.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Rights</h2>
              <div className="space-y-4 text-gray-600">
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Access:</strong> Request a copy of all personal data we hold about you</li>
                  <li><strong>Rectification:</strong> Correct any inaccurate or incomplete personal data</li>
                  <li><strong>Erasure:</strong> Request deletion of your personal data and account</li>
                  <li><strong>Portability:</strong> Export your data in a machine-readable format</li>
                  <li><strong>Withdrawal:</strong> Withdraw consent for data processing at any time</li>
                </ul>
                <p>
                  To exercise these rights, contact us at privacy@medilocker.com. We will respond within 30 days.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Retention</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  We retain your data only as long as necessary to provide our services or as required by law:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Account Data:</strong> Retained while your account is active</li>
                  <li><strong>File Data:</strong> Retained until you delete files or close your account</li>
                  <li><strong>Usage Logs:</strong> Retained for 90 days for security purposes</li>
                  <li><strong>Deleted Data:</strong> Permanently deleted within 30 days of deletion request</li>
                </ul>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> privacy@medilocker.com</p>
                  <p><strong>Address:</strong> 123 Privacy Street, San Francisco, CA 94102</p>
                  <p><strong>Data Protection Officer:</strong> dpo@medilocker.com</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
