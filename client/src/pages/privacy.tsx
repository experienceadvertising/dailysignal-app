import { SEOHead } from "@/components/seo-head";

function PrivacyPage() {
  return (
    <>
      <SEOHead
        title="Privacy Policy | DailySignal.app"
        description="Read the DailySignal.app privacy policy to understand how we collect, use, and protect your personal information."
        canonicalPath="/privacy"
      />
      <div className="max-w-4xl mx-auto py-4 md:py-8">
        <div className="space-y-10">
          <section className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold" data-testid="heading-privacy">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground" data-testid="text-last-updated">
              Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </p>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-privacy-intro">
              At DailySignal.app, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform. Please read this policy carefully.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-information-collection">Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may collect information about you in a variety of ways, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><span className="font-medium text-foreground">Personal Data:</span> When you create an account, we may collect your name, email address, and profile information such as your industry, experience level, and learning preferences.</li>
              <li><span className="font-medium text-foreground">Usage Data:</span> We automatically collect information about how you interact with DailySignal.app, including pages visited, features used, and time spent on the platform.</li>
              <li><span className="font-medium text-foreground">Device Data:</span> We may collect information about your device, including browser type, operating system, and IP address.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-use-of-information">Use of Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              DailySignal.app uses the information we collect to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Provide, operate, and maintain the platform</li>
              <li>Personalize your experience with tailored tool recommendations, news feeds, and learning content</li>
              <li>Send you newsletters, updates, and promotional communications (with your consent)</li>
              <li>Improve our platform through analytics and user feedback</li>
              <li>Respond to your inquiries and support requests</li>
              <li>Protect against unauthorized access and ensure platform security</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-cookies">Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              DailySignal.app uses cookies and similar tracking technologies to enhance your browsing experience. Cookies are small data files stored on your device that help us remember your preferences, understand how you use our platform, and improve our services.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              You can control cookie preferences through your browser settings. Disabling cookies may affect certain features of the platform.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-third-party">Third-Party Services</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may use third-party services that collect, monitor, and analyze data to improve our platform. These third-party service providers have their own privacy policies governing the use of your information. Third-party services we may use include:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Analytics providers to understand platform usage</li>
              <li>Authentication services for secure account access</li>
              <li>Email delivery services for newsletters and notifications</li>
              <li>Content delivery networks for performance optimization</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-data-security">Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-changes">Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">
              DailySignal.app reserves the right to update this Privacy Policy at any time. We will notify you of any changes by updating the "Last updated" date at the top of this page. We encourage you to review this Privacy Policy periodically to stay informed about how we are protecting your information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold" data-testid="heading-contact-info">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions or concerns about this Privacy Policy or our data practices, please contact us at:
            </p>
            <p className="text-muted-foreground">
              <a href="mailto:info@dailysignal.app" className="text-primary font-medium hover:underline" data-testid="link-privacy-email">
                info@dailysignal.app
              </a>
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

export default PrivacyPage;
