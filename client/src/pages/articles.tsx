import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, ArrowLeft, Sparkles, BookOpen, Zap, Target,
  TrendingUp, Users, GraduationCap, Lightbulb, FileText,
  Clock, ChevronRight,
} from "lucide-react";
import { Link, useRoute } from "wouter";
import { SEOHead } from "@/components/seo-head";
import { Helmet } from "react-helmet-async";

interface Article {
  slug: string;
  title: string;
  description: string;
  category: string;
  level: string;
  readTime: string;
  icon: any;
  content: string;
  keywords: string;
}

const articles: Article[] = [
  {
    slug: "getting-started-with-ai-complete-beginners-guide",
    title: "Getting Started with AI: A Complete Beginner's Guide",
    description: "New to artificial intelligence? This guide walks you through what AI is, how it works in plain language, and practical first steps to start using AI tools in your daily work.",
    category: "Beginner",
    level: "beginner",
    readTime: "8 min read",
    icon: Lightbulb,
    keywords: "AI for beginners, getting started with AI, what is artificial intelligence, how to use AI, AI introduction, first AI tool, learn AI basics",
    content: `<h2>What Is AI and Why Should You Care?</h2>
<p>Artificial intelligence, at its simplest, is software that can learn from examples and make decisions or generate content based on what it has learned. You have probably already used AI without realizing it — spell check, email spam filters, and product recommendations on shopping sites all use some form of AI.</p>
<p>The recent explosion of generative AI tools like ChatGPT, Claude, and Midjourney has made AI accessible to everyone, not just engineers. These tools can write emails, summarize documents, generate images, analyze data, and automate repetitive tasks — all through simple text conversations.</p>

<h2>Why AI Matters for Your Career</h2>
<p>Regardless of your industry, AI is reshaping how work gets done. Professionals who learn to use AI effectively are already reporting significant productivity gains:</p>
<ul>
<li>Marketing teams using AI for content creation produce 3-5x more output</li>
<li>Software developers using AI coding assistants are 30-55% more productive</li>
<li>Data analysts using AI tools make decisions 5x faster</li>
<li>Design teams cut asset production time by 60-80%</li>
</ul>
<p>The key insight is that AI does not replace professionals — it amplifies their capabilities. The most effective approach is to treat AI as a tireless assistant that handles routine work while you focus on strategy, creativity, and decision-making.</p>

<h2>Your First Steps with AI</h2>
<p><strong>Step 1: Start with a conversational AI tool.</strong> ChatGPT or Claude are the best starting points. They are free to try and work through simple text conversations. Ask them to help you draft an email, summarize a document, or brainstorm ideas for a project.</p>
<p><strong>Step 2: Identify your biggest time sinks.</strong> Think about the tasks that consume most of your workday. Writing reports? Formatting data? Responding to emails? These repetitive, structured tasks are exactly where AI shines.</p>
<p><strong>Step 3: Experiment with one specific use case.</strong> Rather than trying to use AI for everything at once, pick one task and get good at it. For example, use AI to draft your weekly status reports for a month. You will develop a sense for how to prompt effectively and where AI adds the most value.</p>
<p><strong>Step 4: Explore specialized tools.</strong> Once you are comfortable with conversational AI, explore tools designed for your specific work. DailySignal.app has 1,400+ tools categorized by industry and difficulty level, making it easy to find the right fit.</p>

<h2>Common Beginner Mistakes to Avoid</h2>
<p><strong>Being too vague.</strong> "Write me something good" will get mediocre results. Instead, specify the audience, tone, length, and purpose: "Write a 200-word email to my team announcing our Q1 results. Tone should be professional but encouraging."</p>
<p><strong>Not iterating.</strong> AI rarely produces a perfect result on the first try. Treat the first output as a draft and refine it through follow-up instructions. "Make it shorter," "Add more data points," or "Change the tone to be more casual" are all effective follow-ups.</p>
<p><strong>Over-trusting the output.</strong> AI can generate confident-sounding text that contains errors. Always review AI output before sharing it with others, especially for facts, numbers, and technical claims.</p>

<h2>What to Learn Next</h2>
<p>Once you are comfortable with basic AI interactions, explore prompt engineering techniques to get consistently better results. DailySignal.app offers structured courses that take you from fundamentals through advanced techniques, with quizzes and certificates to track your progress.</p>`,
  },
  {
    slug: "prompt-engineering-guide-better-ai-results",
    title: "Prompt Engineering: How to Get Dramatically Better Results from AI",
    description: "Learn the techniques that professionals use to get consistent, high-quality output from AI tools. Covers role prompting, few-shot examples, chain of thought, and advanced strategies.",
    category: "Prompt Engineering",
    level: "intermediate",
    readTime: "12 min read",
    icon: Target,
    keywords: "prompt engineering, AI prompts, better AI results, ChatGPT prompts, Claude prompts, prompt techniques, few-shot prompting, chain of thought, role prompting, AI prompt guide",
    content: `<h2>Why Prompt Engineering Matters</h2>
<p>The difference between amateur and professional AI use almost always comes down to prompting. The same AI model can produce mediocre or exceptional results depending entirely on how you ask. Prompt engineering is the skill of crafting instructions that consistently produce high-quality, relevant output.</p>
<p>This is not about learning magic phrases or secret tricks. It is about understanding how AI models process instructions and structuring your requests to give them the best possible chance of delivering what you need.</p>

<h2>The Foundation: Clear, Specific Instructions</h2>
<p>The single most impactful improvement most people can make is being more specific. Vague prompts produce vague results. Compare these:</p>
<p><strong>Weak:</strong> "Write a marketing email."</p>
<p><strong>Strong:</strong> "Write a 150-word marketing email for a SaaS project management tool targeting small business owners. The email should highlight three key features: task automation, team collaboration, and mobile access. Tone should be professional but approachable. Include a clear call-to-action button text."</p>
<p>The second prompt gives the AI a specific length, audience, product, features to highlight, tone, and expected elements. The result will be dramatically better.</p>

<h2>Technique 1: Role Prompting</h2>
<p>Start your prompt with a role assignment: "You are an expert [role]." This primes the AI to respond with the knowledge, vocabulary, and perspective of that role.</p>
<p>Examples:</p>
<ul>
<li>"You are a senior marketing strategist with 15 years of B2B experience. Review my campaign plan and suggest improvements."</li>
<li>"You are a technical writer who specializes in API documentation. Rewrite this README to be clearer and more structured."</li>
<li>"You are a CFO preparing a board presentation. Summarize these financial results with the key takeaways a board would want to see."</li>
</ul>

<h2>Technique 2: Few-Shot Examples</h2>
<p>Instead of just describing what you want, show the AI 2-3 examples of the desired output. This is called few-shot prompting and it dramatically improves consistency.</p>
<p>"Format customer feedback like this:</p>
<p>Example 1: [Customer: John D.] [Rating: 4/5] [Summary: Loves the mobile app, wants better search] [Action: Add to search improvement backlog]</p>
<p>Example 2: [Customer: Sarah M.] [Rating: 2/5] [Summary: Billing issues, charged twice] [Action: Urgent - escalate to billing team]</p>
<p>Now format these 10 new customer feedbacks the same way."</p>

<h2>Technique 3: Chain of Thought</h2>
<p>For complex tasks, ask the AI to think through the problem step by step. This produces more accurate and nuanced results than asking for the answer directly.</p>
<p>"Analyze whether we should expand into the European market. Think through this step by step: First, assess our current market position. Then, identify the key regulatory requirements in the EU. Next, estimate the investment required. Finally, provide a recommendation with supporting reasoning."</p>

<h2>Technique 4: Output Formatting</h2>
<p>Always specify the format you want. AI can produce markdown tables, bullet points, numbered lists, JSON, CSV, or any structured format — but only if you ask.</p>
<p>"Present the results as a markdown table with columns: Tool Name, Category, Pricing, Best For, and Rating out of 5."</p>

<h2>Technique 5: Iterative Refinement</h2>
<p>Think of AI interactions as conversations, not commands. Start with a broad request, then refine:</p>
<ol>
<li>"Draft a project proposal for migrating our database."</li>
<li>"Good start. Add a section on risks and mitigation strategies."</li>
<li>"The timeline seems aggressive. Extend it by 3 weeks and explain why each phase needs more time."</li>
<li>"Now add a cost comparison between the current system and the proposed solution."</li>
</ol>
<p>Each iteration builds on the previous output, resulting in a much stronger final product than any single prompt could produce.</p>

<h2>Building Your Prompt Library</h2>
<p>As you develop effective prompts, save them. DailySignal.app offers a library of 50+ professionally crafted prompts across writing, development, marketing, data analysis, and more — each with detailed instructions and example outputs. Use these as starting points and customize them for your specific needs.</p>`,
  },
  {
    slug: "ai-tools-for-business-growth-strategy",
    title: "AI Tools for Business Growth: A Strategic Framework",
    description: "A strategic guide for business leaders and managers on selecting, implementing, and measuring the impact of AI tools across departments. Includes ROI frameworks and adoption strategies.",
    category: "Business Strategy",
    level: "advanced",
    readTime: "15 min read",
    icon: TrendingUp,
    keywords: "AI for business, AI business strategy, AI ROI, enterprise AI, AI adoption, AI implementation, AI tools for managers, AI business growth, corporate AI strategy, AI transformation",
    content: `<h2>The Strategic Case for AI Adoption</h2>
<p>AI adoption is no longer a competitive advantage — it is becoming a competitive requirement. Organizations that systematically integrate AI into their workflows are seeing measurable improvements across every function: marketing produces more targeted campaigns, sales closes deals faster, operations runs leaner, and product teams ship with fewer bugs.</p>
<p>But the difference between successful AI adoption and wasted investment comes down to strategy. This article provides a practical framework for business leaders who want to implement AI tools effectively.</p>

<h2>Step 1: Audit Your Current Workflows</h2>
<p>Before selecting any tools, map your team's workflows and identify where the most time is spent on repetitive, structured tasks. These are your highest-ROI opportunities for AI. Common high-impact areas include:</p>
<ul>
<li><strong>Content creation:</strong> Drafting emails, reports, presentations, social media posts</li>
<li><strong>Data analysis:</strong> Building reports, summarizing data, identifying trends</li>
<li><strong>Customer communication:</strong> Support responses, follow-up emails, FAQ answers</li>
<li><strong>Code and documentation:</strong> Writing boilerplate code, API docs, test cases</li>
<li><strong>Meeting management:</strong> Note-taking, action item extraction, follow-up scheduling</li>
</ul>

<h2>Step 2: Select Tools with a Portfolio Approach</h2>
<p>Rather than betting on a single AI platform, successful organizations build a portfolio of specialized tools:</p>
<p><strong>Foundation layer:</strong> A general-purpose AI assistant (ChatGPT, Claude) that handles ad-hoc tasks across departments. This is your "Swiss army knife."</p>
<p><strong>Specialized layer:</strong> Domain-specific tools that integrate into existing workflows. Examples: Cursor for development, Jasper for marketing copy, Gong for sales intelligence, Tableau AI for analytics.</p>
<p><strong>Automation layer:</strong> Tools that handle end-to-end workflows without human intervention. Examples: Intercom Fin for customer support, automated data pipeline tools, CI/CD AI assistants.</p>

<h2>Step 3: Measure ROI Systematically</h2>
<p>AI tool ROI should be measured across four dimensions:</p>
<ul>
<li><strong>Time saved:</strong> Hours recovered per team member per week. The most straightforward metric.</li>
<li><strong>Quality improvement:</strong> Error rates, consistency scores, customer satisfaction changes.</li>
<li><strong>Throughput increase:</strong> Volume of output (content pieces, support tickets resolved, code PRs merged) before and after adoption.</li>
<li><strong>Strategic value:</strong> New capabilities enabled that were not previously feasible (e.g., personalization at scale, real-time competitive intelligence).</li>
</ul>

<h2>Step 4: Drive Adoption Bottom-Up</h2>
<p>Top-down AI mandates rarely succeed. Instead, identify early adopters in each department, give them tools and training, and let their results speak. When colleagues see a teammate cutting meeting prep time in half or producing three weeks of social content in an afternoon, adoption becomes organic.</p>
<p>Key tactics:</p>
<ul>
<li>Create an internal AI champions program with 1-2 representatives per department</li>
<li>Host weekly "AI wins" sharing sessions where team members demo their workflows</li>
<li>Build a shared prompt library specific to your organization's use cases</li>
<li>Track and celebrate quantified wins (hours saved, deals closed faster, etc.)</li>
</ul>

<h2>Step 5: Build an AI Governance Framework</h2>
<p>As AI use scales across your organization, establish clear guidelines:</p>
<ul>
<li><strong>Data handling:</strong> What company data can and cannot be shared with AI tools</li>
<li><strong>Quality control:</strong> Which outputs require human review before external distribution</li>
<li><strong>Tool approval:</strong> Process for evaluating and approving new AI tools</li>
<li><strong>Cost management:</strong> Budgets and usage monitoring per department</li>
</ul>

<h2>Finding the Right Tools</h2>
<p>DailySignal.app catalogs 1,400+ AI tools across every category, with industry tags, difficulty ratings, and pricing information to help you build the right portfolio for your organization. Use the smart recommendation engine to filter by your industry and use case, and bookmark tools for your team to evaluate.</p>`,
  },
  {
    slug: "ai-for-marketing-professionals-complete-guide",
    title: "AI for Marketing Professionals: Tools, Prompts & Workflows",
    description: "A comprehensive guide to using AI across every marketing function — from content creation and SEO to ad optimization, email campaigns, and customer analytics.",
    category: "Industry Guide",
    level: "intermediate",
    readTime: "14 min read",
    icon: Users,
    keywords: "AI for marketing, AI marketing tools, AI content creation, AI SEO, AI advertising, marketing automation, AI email marketing, AI social media, marketing AI strategy, AI copywriting",
    content: `<h2>The AI-Powered Marketing Stack</h2>
<p>Marketing is one of the most AI-transformed functions in business today. From generating ad copy to predicting customer behavior, AI tools now touch every part of the marketing workflow. Teams that adopt AI strategically are producing more content, running better campaigns, and closing more deals — often with smaller teams.</p>

<h2>Content Creation & Copywriting</h2>
<p>AI has fundamentally changed content production. What once took a writer a full day — researching, outlining, drafting, and editing a blog post — can now be accomplished in a few hours with AI assistance.</p>
<p><strong>Best practices for AI-assisted writing:</strong></p>
<ul>
<li>Use AI for first drafts and outlines, then add your expertise and voice</li>
<li>Provide 3-5 examples of your brand voice so AI matches your style</li>
<li>Break long content into sections and prompt each one separately for better quality</li>
<li>Always fact-check AI-generated claims and statistics</li>
</ul>
<p><strong>Recommended workflow:</strong> Use AI to research trending topics, generate detailed outlines with key points, draft content section by section, then use a separate AI tool to edit for grammar, readability, and SEO. One article becomes 10+ pieces of content when you use AI to generate social media snippets, email summaries, and video scripts from the main piece.</p>

<h2>SEO & Search Optimization</h2>
<p>AI tools like Surfer SEO analyze top-ranking pages and provide data-driven recommendations. They can identify keyword gaps, suggest content structure, and score your content against competitors — all in real time.</p>
<p><strong>AI-powered SEO workflow:</strong></p>
<ol>
<li>Use AI to research high-intent keywords in your niche</li>
<li>Analyze top-ranking pages for content structure and topic coverage</li>
<li>Generate optimized outlines that cover semantic topics search engines expect</li>
<li>Write content with AI assistance, hitting keyword targets naturally</li>
<li>Use AI to generate meta descriptions, title tags, and internal linking suggestions</li>
</ol>

<h2>Email Marketing & Personalization</h2>
<p>AI transforms email marketing from batch-and-blast to genuinely personalized communication. Use AI to segment audiences based on behavior, generate personalized subject lines, and optimize send times.</p>
<p><strong>Quick wins with AI email marketing:</strong></p>
<ul>
<li>Generate 10 subject line variations and A/B test the top performers</li>
<li>Use AI to write personalized opening lines based on the recipient's recent activity</li>
<li>Automate follow-up sequences that adapt based on recipient engagement</li>
<li>Analyze past campaign data to predict optimal content types per segment</li>
</ul>

<h2>Social Media & Advertising</h2>
<p>AI tools can generate ad copy variations, suggest targeting parameters, and predict creative performance — all before you spend a dollar on advertising. For organic social, AI helps maintain a consistent posting schedule by generating content calendars and drafting posts in bulk.</p>

<h2>Analytics & Customer Intelligence</h2>
<p>The most strategic use of AI in marketing is not content creation — it is intelligence. AI analytics tools like Gong analyze sales conversations to surface competitive mentions, deal risks, and winning behaviors. Predictive analytics tools forecast customer churn, lifetime value, and campaign ROI.</p>

<h2>Getting Started</h2>
<p>Browse DailySignal.app's marketing tools category to find the right tools for your team. Use our prompt library for ready-to-use marketing prompts — from blog outlines to ad copy generators — and take our courses to build a structured foundation in AI-assisted marketing.</p>`,
  },
  {
    slug: "ai-for-software-developers-productivity-guide",
    title: "AI for Software Developers: Boost Productivity by 30-55%",
    description: "How developers are using AI coding assistants, automated testing, and intelligent debugging tools to ship faster and write better code. Includes practical workflows and tool comparisons.",
    category: "Industry Guide",
    level: "intermediate",
    readTime: "11 min read",
    icon: Zap,
    keywords: "AI for developers, AI coding assistant, GitHub Copilot, Cursor AI, AI code generation, AI debugging, AI testing, developer productivity, AI pair programming, AI DevOps",
    content: `<h2>The Developer Productivity Revolution</h2>
<p>Research consistently shows that developers using AI coding assistants complete tasks 30-55% faster. But raw speed is only part of the story — AI tools also help developers write more consistent code, catch bugs earlier, generate comprehensive tests, and spend less time on boilerplate.</p>
<p>The key is understanding where AI adds the most value in the development workflow and where human judgment remains essential.</p>

<h2>Code Generation & Completion</h2>
<p>Modern AI coding assistants go far beyond simple autocomplete. Tools like GitHub Copilot, Cursor, and Codeium can generate entire functions from natural language descriptions, complete complex code patterns, and suggest implementations based on your project's existing codebase.</p>
<p><strong>When AI code generation works best:</strong></p>
<ul>
<li>Boilerplate code: API endpoints, data models, CRUD operations, form validation</li>
<li>Well-defined patterns: Following existing conventions in your codebase</li>
<li>Standard algorithms: Sorting, searching, data transformation</li>
<li>Test generation: Creating unit tests based on existing implementations</li>
</ul>
<p><strong>When to rely on human judgment:</strong></p>
<ul>
<li>Architecture decisions and system design</li>
<li>Security-critical code paths</li>
<li>Performance optimization for specific use cases</li>
<li>Complex business logic with edge cases</li>
</ul>

<h2>Debugging & Code Review</h2>
<p>AI excels at identifying patterns in bugs that humans might miss. Paste error messages, stack traces, or problematic code into an AI assistant and it can often identify the root cause faster than manual debugging.</p>
<p><strong>Effective debugging with AI:</strong></p>
<ol>
<li>Share the error message and relevant code context</li>
<li>Describe what the code should do vs. what it actually does</li>
<li>Ask the AI to identify potential causes ranked by likelihood</li>
<li>Request a fix with an explanation of why the original code failed</li>
</ol>

<h2>Documentation & Communication</h2>
<p>One of the highest-ROI uses of AI for developers is generating documentation. AI can produce API documentation, README files, inline comments, and architectural decision records from your codebase — tasks that are important but often deprioritized.</p>

<h2>Testing & Quality Assurance</h2>
<p>AI can generate unit tests, integration tests, and edge case scenarios based on your code. This is particularly valuable for increasing test coverage on legacy codebases where writing tests retroactively is tedious but critical.</p>

<h2>Building Your AI-Enhanced Workflow</h2>
<p>The most productive developers integrate AI at multiple points in their workflow: Cursor or Copilot for code completion, Claude or ChatGPT for problem-solving and documentation, and specialized tools for testing and deployment. Explore DailySignal.app's development tools category and use our code-focused prompts to get started.</p>`,
  },
  {
    slug: "building-ai-workflows-step-by-step",
    title: "Building AI Workflows: From Single Tasks to End-to-End Automation",
    description: "Learn how to chain AI tools together into complete workflows that handle multi-step processes automatically. Practical examples for content pipelines, data analysis, and customer operations.",
    category: "Advanced",
    level: "advanced",
    readTime: "13 min read",
    icon: GraduationCap,
    keywords: "AI workflows, AI automation, AI pipeline, chain AI tools, AI process automation, AI productivity workflow, automated AI workflow, multi-step AI, AI operations, AI workflow examples",
    content: `<h2>Beyond Single-Task AI</h2>
<p>Most people use AI for isolated tasks: write this email, summarize this document, generate this image. But the real productivity leap comes from chaining multiple AI operations into complete workflows — automated pipelines that handle multi-step processes with minimal human intervention.</p>

<h2>The Workflow Mindset</h2>
<p>Think of AI workflows as assembly lines where each station handles a specific task:</p>
<ol>
<li><strong>Input:</strong> Raw data, a brief, or a trigger event</li>
<li><strong>Processing:</strong> One or more AI operations that transform, analyze, or generate</li>
<li><strong>Quality check:</strong> Human review at critical decision points</li>
<li><strong>Output:</strong> Finished deliverable or action taken</li>
</ol>
<p>The goal is not to remove humans from the process but to reduce the manual work at each step so you focus only on decisions that require human judgment.</p>

<h2>Example 1: Content Production Pipeline</h2>
<p><strong>Step 1 — Research:</strong> Use AI to analyze trending topics in your niche and identify content gaps in your existing library.</p>
<p><strong>Step 2 — Outline:</strong> Generate a detailed outline with key points, data to include, and target keywords.</p>
<p><strong>Step 3 — Draft:</strong> Write the full article section by section, incorporating your expertise at each stage.</p>
<p><strong>Step 4 — Edit:</strong> Use a separate AI pass for grammar, readability, and SEO optimization.</p>
<p><strong>Step 5 — Repurpose:</strong> Automatically generate social media posts, email snippets, and a video script from the main article.</p>
<p>Result: One research session produces a full article plus 10-15 derivative content pieces.</p>

<h2>Example 2: Customer Intelligence Pipeline</h2>
<p><strong>Step 1 — Collect:</strong> Aggregate customer feedback from support tickets, reviews, and survey responses.</p>
<p><strong>Step 2 — Categorize:</strong> Use AI to classify feedback by topic, sentiment, and urgency.</p>
<p><strong>Step 3 — Summarize:</strong> Generate an executive summary with the top themes, trending issues, and sentiment shifts.</p>
<p><strong>Step 4 — Recommend:</strong> AI suggests specific product improvements based on feedback patterns.</p>
<p><strong>Step 5 — Report:</strong> Automatically format findings into a stakeholder-ready presentation.</p>

<h2>Example 3: Sales Enablement Pipeline</h2>
<p><strong>Step 1 — Research:</strong> AI researches a prospect's company, recent news, and industry trends.</p>
<p><strong>Step 2 — Personalize:</strong> Generate a personalized outreach email referencing specific company details.</p>
<p><strong>Step 3 — Prepare:</strong> Create a pre-meeting brief with talking points and anticipated objections.</p>
<p><strong>Step 4 — Follow up:</strong> After the meeting, AI generates follow-up notes and next-step action items.</p>

<h2>Building Your Own Workflows</h2>
<p>Start simple: identify a multi-step process you do regularly, and automate one step at a time. As each step becomes reliable, connect them into a pipeline. DailySignal.app's courses cover workflow building in depth, and our prompt library provides pre-built templates for each step of common workflows.</p>

<h2>Scaling AI Across Your Organization</h2>
<p>Once you have proven workflows, document them and share with your team. The prompt templates and step-by-step instructions make it easy for colleagues to replicate your results without starting from scratch. This is how individual AI productivity becomes organizational AI productivity.</p>`,
  },
];

const levelStyles: Record<string, string> = {
  beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  advanced: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

function ArticleListingPage() {
  const [activeLevel, setActiveLevel] = useState("all");
  const filtered = activeLevel === "all" ? articles : articles.filter((a) => a.level === activeLevel);

  const articleListJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "AI Learning Articles — DailySignal.app",
    description: "In-depth articles on AI strategy, prompt engineering, industry applications, and advanced techniques for every skill level.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${typeof window !== "undefined" ? window.location.origin : ""}/articles/${a.slug}`,
        name: a.title,
      })),
    },
  };

  return (
    <div className="max-w-4xl mx-auto">
      <SEOHead
        title="AI Learning Articles — Beginner to Advanced Guides | DailySignal.app"
        description="In-depth articles on AI strategy, prompt engineering, business AI adoption, industry applications, and advanced workflow automation. Written for every skill level — from first-time users to experienced corporate professionals."
        keywords="AI articles, learn AI, AI guide, AI for beginners, AI for business, prompt engineering guide, AI strategy, AI productivity articles, AI workflow guide, AI industry guide, AI learning resources"
        canonicalPath="/articles"
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleListJsonLd)}</script>
      </Helmet>

      <div className="space-y-2 mb-8">
        <div className="flex items-center gap-2.5">
          <FileText className="w-6 h-6 text-primary" />
          <h1 className="text-3xl font-bold" data-testid="text-articles-title">AI Learning Articles</h1>
        </div>
        <p className="text-muted-foreground">
          In-depth guides on using AI effectively — from your first prompt to enterprise-wide automation. Written for every skill level.
        </p>
      </div>

      <div className="flex items-center gap-2 mb-8 flex-wrap" data-testid="filter-level">
        {["all", "beginner", "intermediate", "advanced"].map((level) => (
          <Button
            key={level}
            variant={activeLevel === level ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveLevel(level)}
            data-testid={`button-filter-${level}`}
          >
            {level === "all" ? "All Levels" : level.charAt(0).toUpperCase() + level.slice(1)}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((article) => (
          <Link key={article.slug} href={`/articles/${article.slug}`}>
            <Card className="p-6 hover-elevate cursor-pointer" data-testid={`card-article-${article.slug}`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <article.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="text-xs">{article.category}</Badge>
                    <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${levelStyles[article.level]}`}>
                      {article.level}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {article.readTime}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold" data-testid={`text-article-title-${article.slug}`}>{article.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{article.description}</p>
                  <span className="text-sm font-medium text-primary inline-flex items-center gap-1">
                    Read Article <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Card className="p-8 bg-muted/50">
          <h3 className="text-xl font-semibold mb-2">Want structured learning with certificates?</h3>
          <p className="text-muted-foreground mb-4">
            Our courses include interactive lessons, quizzes, and certificates of completion — take your AI skills to the next level.
          </p>
          <Link href="/auth?mode=register">
            <Button data-testid="button-articles-cta">
              Start Learning Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}

function ArticleDetailPage({ slug }: { slug: string }) {
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
        <Link href="/articles">
          <Button variant="outline" data-testid="button-back-articles">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Articles
          </Button>
        </Link>
      </div>
    );
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: {
      "@type": "Organization",
      name: "DailySignal.app",
    },
    publisher: {
      "@type": "Organization",
      name: "DailySignal.app",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${typeof window !== "undefined" ? window.location.origin : ""}/articles/${article.slug}`,
    },
  };

  return (
    <div className="max-w-3xl mx-auto">
      <SEOHead
        title={`${article.title} | DailySignal.app`}
        description={article.description}
        keywords={article.keywords}
        canonicalPath={`/articles/${article.slug}`}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleJsonLd)}</script>
      </Helmet>

      <Link href="/articles">
        <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back-articles">
          <ArrowLeft className="w-4 h-4 mr-2" /> All Articles
        </Button>
      </Link>

      <div className="space-y-4 mb-8">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary">{article.category}</Badge>
          <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${levelStyles[article.level]}`}>
            {article.level}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" /> {article.readTime}
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold leading-tight" data-testid="text-article-heading">{article.title}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">{article.description}</p>
      </div>

      <div
        className="prose prose-neutral dark:prose-invert max-w-none [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-8 [&_h2]:mb-3 [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_ul]:text-muted-foreground [&_ol]:text-muted-foreground [&_li]:leading-relaxed [&_strong]:text-foreground"
        dangerouslySetInnerHTML={{ __html: article.content }}
        data-testid="article-content"
      />

      <div className="mt-12 border-t pt-8">
        <Card className="p-8 bg-muted/50">
          <h3 className="text-xl font-semibold mb-2">Ready to put this into practice?</h3>
          <p className="text-muted-foreground mb-4">
            Sign up for DailySignal.app to access courses with certificates, 50+ ready-to-use prompts, 1,400+ curated AI tools, and personalized recommendations.
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/auth?mode=register">
              <Button data-testid="button-article-signup">
                Start Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/tools">
              <Button variant="outline" data-testid="button-article-tools">Browse AI Tools</Button>
            </Link>
            <Link href="/prompts">
              <Button variant="outline" data-testid="button-article-prompts">Prompt Library</Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function ArticlesPage() {
  const [matchDetail, params] = useRoute("/articles/:slug");

  if (matchDetail && params?.slug) {
    return <ArticleDetailPage slug={params.slug} />;
  }

  return <ArticleListingPage />;
}
