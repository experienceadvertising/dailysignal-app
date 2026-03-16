import { SEOHead } from "@/components/seo-head";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Mail, Send, Loader2 } from "lucide-react";

function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to send message");
      }
      toast({
        title: "Message sent!",
        description: "Thank you for reaching out. We'll get back to you as soon as possible.",
      });
      setName("");
      setEmail("");
      setMessage("");
    } catch (error: any) {
      toast({
        title: "Failed to send",
        description: error.message || "Something went wrong. Please try emailing us directly.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact | DailySignal.app"
        description="Get in touch with the DailySignal.app team. We'd love to hear from you — whether you have questions, feedback, or partnership inquiries."
        canonicalPath="/contact"
      />
      <div className="max-w-4xl mx-auto py-4 md:py-8">
        <div className="space-y-12">
          <section className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold" data-testid="heading-contact">Contact Us</h1>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-contact-intro">
              Have a question, suggestion, or partnership inquiry? We'd love to hear from you. Reach out using the form below or send us an email directly.
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <Card className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5" data-testid="form-contact">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      data-testid="input-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="input-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="How can we help?"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="min-h-[150px] resize-none"
                      data-testid="input-message"
                    />
                  </div>
                  <Button type="submit" disabled={sending} data-testid="button-submit-contact">
                    {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    {sending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="font-semibold" data-testid="heading-email">Email Us</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  Prefer email? Reach us directly at:
                </p>
                <a
                  href="mailto:info@dailysignal.app"
                  className="text-sm text-primary font-medium hover:underline"
                  data-testid="link-email"
                >
                  info@dailysignal.app
                </a>
              </Card>
              <Card className="p-6 space-y-3">
                <h3 className="font-semibold">Response Time</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We typically respond within 24-48 hours during business days.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ContactPage;
