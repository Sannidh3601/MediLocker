
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Terms of <span className="text-indigo-600">Service</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These terms govern your use of Medilocker services. Please read them carefully.
            </p>
            <div className="text-sm text-gray-500 mt-4">
              Last updated: December 29, 2024
            </div>
          </div>
          
          <div className="max-w-4xl mx-auto space-y-8">
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  By accessing or using Medilocker services, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use our services.
                </p>
                <p>
                  We may update these terms from time to time. We will notify you of any material changes by email or through our services. Your continued use of our services after such notice constitutes acceptance of the updated terms.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Description of Service</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Medilocker provides secure, decentralized file storage and synchronization services. Our services include:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Encrypted file storage and backup</li>
                  <li>File synchronization across multiple devices</li>
                  <li>Secure file sharing capabilities</li>
                  <li>Mobile and desktop applications</li>
                  <li>API access for developers</li>
                </ul>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Accounts</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  To use our services, you must create an account and provide accurate information. You are responsible for:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Notifying us immediately of any unauthorized use</li>
                  <li>Ensuring your contact information is current</li>
                </ul>
                <p>
                  You must be at least 13 years old to create an account. If you are under 18, you must have parental consent.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Acceptable Use</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  You agree not to use our services for any unlawful or prohibited activities, including:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Storing or sharing illegal content</li>
                  <li>Violating intellectual property rights</li>
                  <li>Transmitting malware or harmful code</li>
                  <li>Attempting to gain unauthorized access to our systems</li>
                  <li>Interfering with other users' access to the service</li>
                  <li>Using the service for spam or unsolicited communications</li>
                </ul>
                <p>
                  We reserve the right to suspend or terminate accounts that violate these terms.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Privacy and Data Protection</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Your privacy is important to us. Our collection and use of personal information is governed by our Privacy Policy, which is incorporated into these terms by reference.
                </p>
                <p>
                  We employ end-to-end encryption and zero-knowledge architecture to ensure your data remains private and secure. We cannot access the contents of your encrypted files.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Payment and Billing</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Some of our services require payment. By subscribing to a paid plan:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>You agree to pay all charges associated with your account</li>
                  <li>Payments are processed securely through third-party providers</li>
                  <li>Subscriptions automatically renew unless cancelled</li>
                  <li>Refunds are provided according to our refund policy</li>
                  <li>Price changes will be communicated with 30 days notice</li>
                </ul>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Service Availability</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  While we strive to provide reliable service, we do not guarantee uninterrupted access. We may:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Perform scheduled maintenance with advance notice</li>
                  <li>Temporarily suspend service for technical issues</li>
                  <li>Modify or discontinue features with reasonable notice</li>
                </ul>
                <p>
                  We maintain a 99.9% uptime SLA for paid plans and provide service credits for qualifying outages.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Limitation of Liability</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  To the maximum extent permitted by law, Medilocker shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our services.
                </p>
                <p>
                  Our total liability to you for any claim shall not exceed the amount you paid us in the 12 months preceding the claim.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Termination</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  You may terminate your account at any time by contacting us or using the account settings. Upon termination:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Your access to paid features will end immediately</li>
                  <li>Your data will be deleted within 30 days</li>
                  <li>You can export your data before deletion</li>
                </ul>
                <p>
                  We may terminate accounts for violations of these terms with appropriate notice.
                </p>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Information</h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  If you have questions about these Terms of Service, please contact us:
                </p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> legal@medilocker.com</p>
                  <p><strong>Address:</strong> 123 Privacy Street, San Francisco, CA 94102</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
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

export default TermsOfService;
