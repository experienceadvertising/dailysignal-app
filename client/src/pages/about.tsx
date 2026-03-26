import { SEOHead } from "@/components/seo-head";
import { Card } from "@/components/ui/card";
import { Database, Copy, GraduationCap, Newspaper, Target, Users, Sparkles } from "lucide-react";

function AboutPage() {
  const features = [
    {
      icon: Database,
      title: "1,482 AI Tools Directory",
      description: "Browse a comprehensive, curated directory of 1,482 AI tools filtered by category, pricing, and use case. Updated daily to keep you current.",
    },
    {
      icon: Copy,
      title: "50+ Prompt Templates",
      description: "Ready-to-use prompt templates for marketing, coding, writing, analysis, and more. Copy, customize, and get results instantly.",
    },
    {
      icon: GraduationCap,
      title: "Free Courses with Certificates",
      description: "Structured AI courses from beginner to advanced, complete with quizzes and certificates of completion to showcase your skills.",
    },
    {
      icon: Newspaper,
      title: "Daily AI News",
      description: "Stay informed with breaking AI news aggregated from 10+ trusted sources. Never miss an important development in the AI space.",
    },
  ];

  return (
    <>
      <SEOHead
        title="About | DailySignal.app"
        description="DailySignal.app is your all-in-one AI learning platform featuring 1400+ AI tools, 50+ prompt templates, free courses with certificates, and daily AI news. Our mission is making AI accessible to everyone."
        canonicalPath="/about"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "DailySignal.app",
          url: "https://dailysignal.app",
          logo: "https://dailysignal.app/favicon.png",
          description: "DailySignal.app is an all-in-one AI learning platform with 1,400+ curated AI tools, free courses with certificates, 50+ prompt templates, and daily AI news.",
          foundingDate: "2025",
          sameAs: [],
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            url: "https://dailysignal.app/contact",
          },
        }}
      />
      <div className="max-w-4xl mx-auto py-4 md:py-8">
        <div className="space-y-12">
          <section className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold" data-testid="heading-about">About DailySignal.app</h1>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-about-intro">
              DailySignal.app is your all-in-one AI learning platform designed to help professionals, creators, and learners navigate the rapidly evolving world of artificial intelligence. Whether you're just getting started or looking to deepen your expertise, we provide the tools, knowledge, and resources you need to succeed.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold" data-testid="heading-what-we-offer">What We Offer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="p-6 space-y-3" data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold">{feature.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </Card>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-2xl font-bold" data-testid="heading-mission">Our Mission</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-mission">
              We believe that AI should be accessible to everyone, regardless of technical background or experience level. Our mission is to democratize AI education and empower individuals and teams to harness the full potential of artificial intelligence in their work and daily lives.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              By combining a curated tools directory, hands-on learning resources, practical prompt templates, and up-to-the-minute news, DailySignal.app serves as your single destination for everything AI. We cut through the noise so you can focus on what matters: learning, building, and staying ahead.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-2xl font-bold" data-testid="heading-who-its-for">Who It's For</h2>
            </div>
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                <span>Professionals looking to integrate AI into their workflows</span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                <span>Students and learners exploring AI for the first time</span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                <span>Creators and marketers seeking AI-powered productivity tools</span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                <span>Teams and organizations adopting AI at scale</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

export default AboutPage;
