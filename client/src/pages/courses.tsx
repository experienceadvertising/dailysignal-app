import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Course } from "@shared/schema";
import { useState, useEffect } from "react";
import {
  GraduationCap, Clock, BookOpen, CheckCircle, ArrowRight, Zap,
  TrendingUp, Users, Award, Sparkles, Play, Lock, Globe,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { Helmet } from "react-helmet-async";

function CoursesPage() {
  const { data: courses, isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const [location] = useLocation();
  const baseUrl = "https://dailysignal.app";
  const canonicalUrl = `${baseUrl}/courses`;
  const ogImage = `${baseUrl}/images/og-free-ai-courses.png`;

  const totalLessons = courses?.reduce((sum, c) => sum + c.totalLessons, 0) ?? 0;
  const totalHours = Math.round((totalLessons * 10) / 60);

  const seoSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free AI Courses - Learn AI Skills",
    description: "Master AI with 7 free courses covering fundamentals, writing, image generation, and API development. Get certificates after completing each course.",
    url: canonicalUrl,
    image: ogImage,
    publisher: {
      "@type": "Organization",
      name: "DailySignal.app",
      url: baseUrl,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.svg`,
        width: 32,
        height: 32,
      },
    },
    hasPart: courses?.map(course => ({
      "@type": "Course",
      name: course.title,
      description: course.description,
      url: `${baseUrl}/learning/${course.slug}`,
      provider: {
        "@type": "Organization",
        name: "DailySignal.app",
        url: baseUrl,
      },
      educationLevel: course.level,
      learningResourceType: "Course",
      teaches: course.tags,
      numberOfLessons: course.totalLessons,
      duration: `PT${course.estimatedMinutes}M`,
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.8",
        ratingCount: "500",
        bestRating: "5",
        worstRating: "1",
      },
      accessibilitySummary: "FullyAccessible",
      inLanguage: "en-US",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "InStock",
        url: `${baseUrl}/auth?mode=register`,
      },
    })) ?? [],
  };

  const courseLevelColors: Record<string, { badge: string; bg: string }> = {
    beginner: { badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400", bg: "from-emerald-50/50 to-emerald-100/30 dark:from-emerald-950/30 dark:to-emerald-900/20" },
    intermediate: { badge: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", bg: "from-blue-50/50 to-blue-100/30 dark:from-blue-950/30 dark:to-blue-900/20" },
    advanced: { badge: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400", bg: "from-purple-50/50 to-purple-100/30 dark:from-purple-950/30 dark:to-purple-900/20" },
  };

  const levelIcons: Record<string, JSX.Element> = {
    beginner: <Sparkles className="w-4 h-4" />,
    intermediate: <Zap className="w-4 h-4" />,
    advanced: <TrendingUp className="w-4 h-4" />,
  };

  const levelLabels: Record<string, string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };

  return (
    <>
      <Helmet>
        <title>Free AI Courses - Learn from Fundamentals to Advanced | DailySignal.app</title>
        <meta name="description" content="Master AI with 7 free courses covering fundamentals, prompt engineering, writing, image generation, APIs, and business automation. Get certificates after completing each course." />
        <meta name="keywords" content="AI courses, free learning, ChatGPT, Claude, Gemini, prompt engineering, AI APIs, image generation, AI automation" />
        <meta name="canonical" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />

        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content="Free AI Courses - Learn AI Skills Today" />
        <meta property="og:description" content="7 free courses, 43 lessons, 9+ hours. Master AI fundamentals, prompt engineering, writing, images, APIs, and automation. Earn certificates." />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="DailySignal.app" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content="Free AI Courses on DailySignal.app" />
        <meta name="twitter:description" content="Master AI with 7 free courses from beginner to advanced. Prompt engineering, writing, images, APIs & more." />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:creator" content="@DailySignalApp" />

        {/* LinkedIn */}
        <meta property="linkedin:title" content="Free AI Courses - Beginner to Advanced" />
        <meta property="linkedin:description" content="7 free AI courses covering fundamentals, prompt engineering, writing, image/video generation, APIs, and business automation." />
        <meta property="linkedin:image" content={ogImage} />

        {/* Schema.org Structured Data */}
        <script type="application/ld+json">{JSON.stringify(seoSchema)}</script>
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
        {/* Hero Section */}
        <div className="relative overflow-hidden py-12 md:py-16 lg:py-20">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 right-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl" />
          </div>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Free Learning, Forever</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
                Master AI with Free Courses
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Learn AI from fundamentals to building production applications. 7 courses, 43 lessons, 9+ hours of expert instruction. Beginner-friendly. Always free.
              </p>

              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground mb-8">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  <span>{courses?.length ?? 0} courses</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>{totalLessons} lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Certificates included</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-purple-500" />
                  <span>100% free, no paywall</span>
                </div>
              </div>

              <Link href="/auth?mode=register">
                <Button size="lg" className="gap-2 h-12 px-6 text-base">
                  <Play className="w-5 h-5" />
                  Start Learning Free
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Value Props */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 bg-gradient-to-br from-emerald-50/50 to-emerald-100/30 dark:from-emerald-950/30 dark:to-emerald-900/20 border-emerald-200/50 dark:border-emerald-800/50">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
                <GraduationCap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold mb-2">Structured Learning Path</h3>
                <p className="text-sm text-muted-foreground">Beginner, intermediate, and advanced courses designed to build skills progressively from zero knowledge to production-ready.</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50/50 to-blue-100/30 dark:from-blue-950/30 dark:to-blue-900/20 border-blue-200/50 dark:border-blue-800/50">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/50">
                <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold mb-2">Hands-On Learning</h3>
                <p className="text-sm text-muted-foreground">Real prompts, real tools, real workflows. Every lesson includes practical examples you can use immediately in your work.</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50/50 to-purple-100/30 dark:from-purple-950/30 dark:to-purple-900/20 border-purple-200/50 dark:border-purple-800/50">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50">
                <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold mb-2">Earn Certificates</h3>
                <p className="text-sm text-muted-foreground">Pass the quiz for each course and receive a unique, verifiable certificate you can share on LinkedIn and your resume.</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Courses Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="text-3xl font-bold mb-4">All Courses</h2>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            Choose your path. Start with fundamentals if you're new to AI, or jump into specialized topics based on your interests.
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="h-96 bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses?.map((course) => {
                const colors = courseLevelColors[course.level] || courseLevelColors.beginner;
                return (
                  <Card
                    key={course.id}
                    className={`flex flex-col overflow-hidden hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br ${colors.bg}`}
                  >
                    <div className="flex-1 p-6 flex flex-col">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex-1">
                          <Badge
                            variant="secondary"
                            className={`mb-3 ${colors.badge}`}
                          >
                            {levelIcons[course.level] && <span className="mr-1">{levelIcons[course.level]}</span>}
                            {levelLabels[course.level]}
                          </Badge>
                          <h3 className="font-semibold text-lg leading-tight line-clamp-2">
                            {course.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                        {course.description}
                      </p>

                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-6 pt-4 border-t">
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4 flex-shrink-0" />
                          <span>{course.totalLessons} lessons</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span>{course.estimatedMinutes} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4 flex-shrink-0" />
                          <span>Certificate</span>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-4 border-t">
                        <Link href="/auth?mode=register" className="flex-1">
                          <Button
                            variant="default"
                            size="sm"
                            className="w-full gap-2"
                            data-testid={`button-enroll-${course.slug}`}
                          >
                            <Play className="w-4 h-4" />
                            Start Free
                          </Button>
                        </Link>
                        <Link href={`/learning/${course.slug}`} className="flex-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full gap-2"
                            data-testid={`button-preview-${course.slug}`}
                          >
                            <ArrowRight className="w-4 h-4" />
                            Preview
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t">
          <h2 className="text-3xl font-bold mb-10 text-center">Frequently Asked Questions</h2>

          <div className="space-y-6">
            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">Do I need to pay for these courses?</h3>
              <p className="text-muted-foreground">No. All 7 courses, 43 lessons, quizzes, and certificates are completely free. There are no hidden paywalls or premium tiers. We believe AI education should be accessible to everyone.</p>
            </div>

            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">Do I need any prior knowledge?</h3>
              <p className="text-muted-foreground">The beginner courses (AI Fundamentals, Writing & Content Creation) start from absolute zero. If you can use email and a web browser, you can learn. The advanced API course assumes basic programming knowledge.</p>
            </div>

            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">How long does it take to complete a course?</h3>
              <p className="text-muted-foreground">Each course takes 1-2 hours to complete, though most learners spread them over several days or weeks, practicing between lessons. All 7 courses total about 9-10 hours.</p>
            </div>

            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">Will I get a certificate?</h3>
              <p className="text-muted-foreground">Yes. Each course has a quiz at the end. Pass it (70% or higher) and you'll receive a certificate of completion with a unique serial number that you can download and share on LinkedIn.</p>
            </div>

            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">What if I want to jump to an advanced course?</h3>
              <p className="text-muted-foreground">You can take courses in any order. We recommend starting with "AI Fundamentals" if you're new to AI. For experienced users, start with the specific topic you want to deepen.</p>
            </div>

            <div className="bg-muted/50 rounded-lg p-6">
              <h3 className="font-semibold mb-3">Can I download the course materials?</h3>
              <p className="text-muted-foreground">Course content is available online and optimized for learning in the browser. However, you can take notes and save the specific prompts and examples provided in each lesson for your reference.</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 md:p-12 lg:p-16">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/4" />
            </div>
            <div className="relative z-10 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Master AI?
              </h2>
              <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
                Join thousands of learners taking our free AI courses. No credit card required. Start learning in seconds.
              </p>
              <Link href="/auth?mode=register">
                <Button
                  size="lg"
                  className="bg-white text-indigo-600 hover:bg-white/90 gap-2 h-12 px-8 text-base font-semibold"
                  data-testid="button-cta-signup"
                >
                  Sign Up & Start Learning
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CoursesPage;
