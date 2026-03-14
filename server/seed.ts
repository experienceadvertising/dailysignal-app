import { storage } from "./storage";

const toolsSeedData = [
  {
    name: "ChatGPT",
    slug: "chatgpt",
    category: "Content",
    descriptionShort: "AI-powered conversational assistant for writing, brainstorming, and problem-solving.",
    descriptionLong: "ChatGPT by OpenAI is a versatile AI assistant that can help with writing, coding, analysis, brainstorming, and much more. It uses advanced language models to understand context and generate human-like responses. Whether you need help drafting emails, writing code, summarizing documents, or exploring creative ideas, ChatGPT adapts to your needs with natural, conversational interactions. Its ability to maintain context across long conversations makes it ideal for complex projects and iterative refinement.",
    logoUrl: "https://ui-avatars.com/api/?name=ChatGPT&size=200&background=10a37f&color=fff&bold=true",
    websiteUrl: "https://chat.openai.com",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Marketing", "Development", "Education", "Sales"],
    features: ["Natural language conversations", "Code generation and debugging", "Document summarization", "Creative writing assistance", "Multi-language support"],
    featuredDate: "2025-02-08",
  },
  {
    name: "Jasper",
    slug: "jasper",
    category: "Content",
    descriptionShort: "Enterprise AI platform for marketing content creation at scale.",
    descriptionLong: "Jasper is an enterprise-grade AI content platform designed for marketing teams. It helps create on-brand content across channels including blog posts, social media, email campaigns, and ad copy. With built-in brand voice controls and team collaboration features, Jasper ensures consistency while dramatically increasing content output. Its template library covers dozens of content types, and its campaign feature allows teams to generate entire marketing campaigns from a single brief.",
    logoUrl: "https://ui-avatars.com/api/?name=Jasper&size=200&background=ff6b6b&color=fff&bold=true",
    websiteUrl: "https://jasper.ai",
    pricingType: "paid",
    difficultyLevel: "intermediate",
    industries: ["Marketing", "Sales", "Design"],
    features: ["Brand voice customization", "Template library", "Campaign generation", "Team collaboration", "SEO optimization"],
    featuredDate: "2025-02-07",
  },
  {
    name: "Copy.ai",
    slug: "copy-ai",
    category: "Content",
    descriptionShort: "AI copywriting tool for generating marketing copy, blog posts, and social media content.",
    descriptionLong: "Copy.ai streamlines the content creation process with AI-powered copywriting tools. From social media captions to full blog posts, it generates compelling copy that resonates with your audience. The platform offers specialized workflows for different content types, including product descriptions, email sequences, and website copy. Its intuitive interface makes it accessible for beginners while offering advanced customization for experienced marketers.",
    logoUrl: "https://ui-avatars.com/api/?name=Copy.ai&size=200&background=7c3aed&color=fff&bold=true",
    websiteUrl: "https://copy.ai",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Marketing", "Sales"],
    features: ["Multiple content types", "Workflow automation", "Brand voice settings", "Bulk generation"],
    featuredDate: "2025-02-06",
  },
  {
    name: "Grammarly",
    slug: "grammarly",
    category: "Content",
    descriptionShort: "AI writing assistant for grammar, style, and tone improvement across all platforms.",
    descriptionLong: "Grammarly uses AI to enhance your writing across every platform and application. Beyond basic grammar and spelling checks, it provides suggestions for clarity, engagement, tone, and delivery. Its generative AI features help you draft, rewrite, and brainstorm content. Whether you're writing a professional email, academic paper, or social media post, Grammarly adapts its suggestions to your intended audience and communication style, making every piece of writing more impactful.",
    logoUrl: "https://ui-avatars.com/api/?name=Grammarly&size=200&background=15c39a&color=fff&bold=true",
    websiteUrl: "https://grammarly.com",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Marketing", "Education", "Sales", "HR"],
    features: ["Grammar and spell check", "Tone detection", "Style suggestions", "Plagiarism detection", "Browser extension"],
    featuredDate: "2025-02-05",
  },
  {
    name: "Writesonic",
    slug: "writesonic",
    category: "Content",
    descriptionShort: "AI content creation platform with SEO optimization and multi-language support.",
    descriptionLong: "Writesonic is an AI-powered writing platform that combines content creation with SEO optimization. It generates articles, blog posts, and marketing copy that rank well in search engines while maintaining high readability. The platform supports over 25 languages and offers specialized tools for different content types including product descriptions, landing pages, and ad copy. Its Chatsonic feature provides a ChatGPT-like experience with real-time data access.",
    logoUrl: "https://ui-avatars.com/api/?name=Writesonic&size=200&background=5b21b6&color=fff&bold=true",
    websiteUrl: "https://writesonic.com",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Marketing", "Sales"],
    features: ["SEO-optimized content", "Multi-language support", "Real-time data access", "Article generation"],
    featuredDate: "2025-02-04",
  },
  {
    name: "Midjourney",
    slug: "midjourney",
    category: "Design",
    descriptionShort: "AI image generation tool creating stunning artwork from text descriptions.",
    descriptionLong: "Midjourney is a groundbreaking AI art generator that transforms text prompts into breathtaking visual imagery. Operating through Discord, it produces photorealistic images, illustrations, and abstract art with remarkable quality. Artists, designers, and marketers use it for concept art, brand imagery, social media visuals, and creative exploration. Its sophisticated understanding of artistic styles, lighting, and composition makes it a favorite among creative professionals seeking to accelerate their visual production workflow.",
    logoUrl: "https://ui-avatars.com/api/?name=Midjourney&size=200&background=1a1a2e&color=fff&bold=true",
    websiteUrl: "https://midjourney.com",
    pricingType: "paid",
    difficultyLevel: "intermediate",
    industries: ["Design", "Marketing", "Product"],
    features: ["Text-to-image generation", "Style customization", "High-resolution output", "Variation generation", "Image blending"],
    featuredDate: "2025-02-08",
  },
  {
    name: "DALL-E 3",
    slug: "dall-e-3",
    category: "Design",
    descriptionShort: "OpenAI's advanced image generation model with precise text understanding.",
    descriptionLong: "DALL-E 3, integrated into ChatGPT, represents a significant leap in AI image generation. It excels at understanding nuanced text prompts and producing images that closely match complex descriptions. Unlike its predecessors, DALL-E 3 handles text rendering, spatial relationships, and detailed compositions with remarkable accuracy. Its integration with ChatGPT allows iterative refinement through natural conversation, making it accessible even to users without experience in prompt engineering.",
    logoUrl: "https://ui-avatars.com/api/?name=DALL-E&size=200&background=0ea5e9&color=fff&bold=true",
    websiteUrl: "https://openai.com/dall-e-3",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Design", "Marketing", "Education"],
    features: ["Text-to-image generation", "ChatGPT integration", "Text rendering in images", "Style diversity", "Content safety controls"],
    featuredDate: "2025-02-07",
  },
  {
    name: "Canva AI",
    slug: "canva-ai",
    category: "Design",
    descriptionShort: "AI-enhanced design platform for creating professional visuals without design skills.",
    descriptionLong: "Canva AI transforms the popular design platform with intelligent features that make professional design accessible to everyone. Magic Write generates text content, Magic Design creates complete layouts from descriptions, and Background Remover uses AI to isolate subjects. The platform offers thousands of templates enhanced with AI-powered customization, making it easy to create presentations, social media graphics, videos, and marketing materials that look professionally designed, regardless of your skill level.",
    logoUrl: "https://ui-avatars.com/api/?name=Canva&size=200&background=00c4cc&color=fff&bold=true",
    websiteUrl: "https://canva.com",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Design", "Marketing", "Education", "HR"],
    features: ["Magic Design", "Background remover", "Text-to-image", "Template library", "Brand kit management"],
    featuredDate: "2025-02-06",
  },
  {
    name: "Notion AI",
    slug: "notion-ai",
    category: "Productivity",
    descriptionShort: "AI assistant integrated into Notion for writing, summarizing, and organizing knowledge.",
    descriptionLong: "Notion AI seamlessly integrates artificial intelligence into your workspace, enhancing productivity across writing, project management, and knowledge organization. It can summarize meeting notes, draft documents, generate action items, and translate content, all within the familiar Notion interface. The AI understands your workspace context, making its suggestions more relevant and useful. From brainstorming project plans to extracting key insights from lengthy documents, Notion AI becomes an indispensable part of your daily workflow.",
    logoUrl: "https://ui-avatars.com/api/?name=Notion&size=200&background=000000&color=fff&bold=true",
    websiteUrl: "https://notion.so",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Product", "Development", "Marketing", "HR"],
    features: ["Document summarization", "Content generation", "Action item extraction", "Translation", "Workspace integration"],
    featuredDate: "2025-02-08",
  },
  {
    name: "Otter.ai",
    slug: "otter-ai",
    category: "Productivity",
    descriptionShort: "AI-powered meeting transcription and note-taking assistant.",
    descriptionLong: "Otter.ai transforms how teams capture and share meeting knowledge with real-time AI transcription. It joins your meetings automatically, creates searchable transcripts, generates summaries, and identifies action items. The platform integrates with Zoom, Google Meet, and Microsoft Teams, ensuring no important discussion is lost. Its ability to distinguish between speakers and highlight key moments makes it invaluable for teams that need to stay aligned without everyone attending every meeting.",
    logoUrl: "https://ui-avatars.com/api/?name=Otter&size=200&background=3b82f6&color=fff&bold=true",
    websiteUrl: "https://otter.ai",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Sales", "Product", "HR", "Education"],
    features: ["Real-time transcription", "Meeting summaries", "Action item tracking", "Speaker identification", "Calendar integration"],
    featuredDate: "2025-02-05",
  },
  {
    name: "Superhuman",
    slug: "superhuman",
    category: "Productivity",
    descriptionShort: "AI-powered email client designed for speed and productivity.",
    descriptionLong: "Superhuman reimagines email with AI at its core, helping professionals process email twice as fast. Its AI features include smart compose, instant reply suggestions, and intelligent triage that learns your priorities over time. The blazingly fast interface, combined with keyboard shortcuts and split inbox, turns email from a time sink into a competitive advantage. Teams report saving 4+ hours per week, making Superhuman particularly valuable for executives and high-volume email users.",
    logoUrl: "https://ui-avatars.com/api/?name=Superhuman&size=200&background=6366f1&color=fff&bold=true",
    websiteUrl: "https://superhuman.com",
    pricingType: "paid",
    difficultyLevel: "intermediate",
    industries: ["Sales", "Marketing", "Finance"],
    features: ["AI compose", "Smart triage", "Keyboard shortcuts", "Read receipts", "Scheduled send"],
    featuredDate: "2025-02-04",
  },
  {
    name: "Reclaim",
    slug: "reclaim",
    category: "Productivity",
    descriptionShort: "AI scheduling assistant that optimizes your calendar for productivity.",
    descriptionLong: "Reclaim uses AI to automatically schedule tasks, habits, and meetings around your priorities. It understands your work patterns and creates optimal time blocks for focused work, meetings, and personal habits. The platform integrates with Google Calendar, Asana, Todoist, and other productivity tools to keep everything in sync. Smart meeting scheduling finds the best times for everyone, while habit tracking ensures you maintain healthy work routines even during busy weeks.",
    logoUrl: "https://ui-avatars.com/api/?name=Reclaim&size=200&background=f59e0b&color=fff&bold=true",
    websiteUrl: "https://reclaim.ai",
    pricingType: "freemium",
    difficultyLevel: "intermediate",
    industries: ["Product", "Development", "Marketing"],
    features: ["Smart scheduling", "Habit tracking", "Meeting optimization", "Task time blocking", "Calendar sync"],
    featuredDate: "2025-02-03",
  },
  {
    name: "Julius AI",
    slug: "julius-ai",
    category: "Analytics",
    descriptionShort: "AI data analyst that turns complex data into clear insights and visualizations.",
    descriptionLong: "Julius AI democratizes data analysis by letting anyone upload spreadsheets and databases to get instant insights. Simply describe what you want to know in plain English, and Julius generates charts, statistical analyses, and clear explanations. It handles everything from basic data summaries to advanced regression analysis, making it invaluable for business teams without dedicated data scientists. Its natural language interface eliminates the need for SQL or Python knowledge while delivering professional-grade analytics.",
    logoUrl: "https://ui-avatars.com/api/?name=Julius&size=200&background=ec4899&color=fff&bold=true",
    websiteUrl: "https://julius.ai",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Finance", "Marketing", "Sales", "Healthcare"],
    features: ["Natural language queries", "Auto-visualization", "Statistical analysis", "Data cleaning", "Report generation"],
    featuredDate: "2025-02-07",
  },
  {
    name: "DataRobot",
    slug: "datarobot",
    category: "Analytics",
    descriptionShort: "Enterprise AI platform for automated machine learning and predictive analytics.",
    descriptionLong: "DataRobot is an enterprise-grade automated machine learning platform that enables organizations to build, deploy, and monitor AI models at scale. It automates the end-to-end process of building predictive models, from data preparation to deployment, making advanced analytics accessible to teams of all skill levels. The platform excels at forecasting, classification, and anomaly detection, with built-in explainability features that help stakeholders understand and trust AI-driven decisions.",
    logoUrl: "https://ui-avatars.com/api/?name=DataRobot&size=200&background=059669&color=fff&bold=true",
    websiteUrl: "https://datarobot.com",
    pricingType: "paid",
    difficultyLevel: "advanced",
    industries: ["Finance", "Healthcare", "Sales"],
    features: ["Automated ML", "Model deployment", "Explainable AI", "Time series forecasting", "MLOps"],
    featuredDate: "2025-02-03",
  },
  {
    name: "GitHub Copilot",
    slug: "github-copilot",
    category: "Development",
    descriptionShort: "AI pair programmer that suggests code completions in real-time within your editor.",
    descriptionLong: "GitHub Copilot is an AI-powered code completion tool that acts as your intelligent pair programmer. Trained on billions of lines of code, it suggests entire functions, generates boilerplate, writes tests, and helps debug issues directly in your IDE. It supports dozens of programming languages and frameworks, adapting to your coding style and project context. Copilot Chat adds conversational AI capabilities, letting you ask questions about your codebase, explain code, and get architectural suggestions.",
    logoUrl: "https://ui-avatars.com/api/?name=Copilot&size=200&background=1f2937&color=fff&bold=true",
    websiteUrl: "https://github.com/features/copilot",
    pricingType: "paid",
    difficultyLevel: "intermediate",
    industries: ["Development", "Product"],
    features: ["Code completion", "Test generation", "Code explanation", "Multi-language support", "IDE integration"],
    featuredDate: "2025-02-08",
  },
  {
    name: "Cursor",
    slug: "cursor",
    category: "Development",
    descriptionShort: "AI-first code editor built for pair programming with artificial intelligence.",
    descriptionLong: "Cursor is a revolutionary code editor built from the ground up with AI at its core. Unlike traditional editors with AI plugins, Cursor deeply integrates AI into every aspect of the coding experience. Its Composer feature can make complex multi-file changes from natural language descriptions, while inline editing lets you refine specific code sections with precise instructions. The editor understands your entire codebase, making its suggestions contextually relevant and architecturally consistent.",
    logoUrl: "https://ui-avatars.com/api/?name=Cursor&size=200&background=8b5cf6&color=fff&bold=true",
    websiteUrl: "https://cursor.com",
    pricingType: "freemium",
    difficultyLevel: "intermediate",
    industries: ["Development"],
    features: ["AI-native editing", "Multi-file changes", "Codebase understanding", "Inline chat", "Custom model support"],
    featuredDate: "2025-02-07",
  },
  {
    name: "Replit AI",
    slug: "replit-ai",
    category: "Development",
    descriptionShort: "AI-powered cloud development platform for building and deploying applications.",
    descriptionLong: "Replit AI combines a cloud-based development environment with powerful AI capabilities, enabling anyone to build software from natural language descriptions. Its AI agent can create full applications, debug code, and deploy projects with minimal input. The platform supports over 50 programming languages and provides instant hosting, making it the fastest path from idea to deployed application. Replit AI is particularly valuable for rapid prototyping, learning to code, and building internal tools.",
    logoUrl: "https://ui-avatars.com/api/?name=Replit&size=200&background=f26722&color=fff&bold=true",
    websiteUrl: "https://replit.com",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Development", "Education", "Product"],
    features: ["AI code generation", "Cloud IDE", "Instant deployment", "Multiplayer coding", "50+ languages"],
    featuredDate: "2025-02-06",
  },
  {
    name: "HubSpot AI",
    slug: "hubspot-ai",
    category: "Marketing",
    descriptionShort: "AI-enhanced CRM and marketing platform for growing businesses.",
    descriptionLong: "HubSpot AI infuses artificial intelligence throughout its comprehensive CRM and marketing suite. From AI-generated blog posts and email campaigns to predictive lead scoring and chatbot creation, it helps marketing and sales teams work smarter. The AI content assistant drafts social media posts, landing pages, and email sequences, while conversation intelligence analyzes sales calls to surface coaching opportunities. Its forecasting capabilities use AI to predict revenue and identify at-risk deals.",
    logoUrl: "https://ui-avatars.com/api/?name=HubSpot&size=200&background=ff7a59&color=fff&bold=true",
    websiteUrl: "https://hubspot.com",
    pricingType: "freemium",
    difficultyLevel: "intermediate",
    industries: ["Marketing", "Sales"],
    features: ["AI content assistant", "Predictive lead scoring", "Chatbot builder", "Revenue forecasting", "Call analysis"],
    featuredDate: "2025-02-05",
  },
  {
    name: "Perplexity AI",
    slug: "perplexity-ai",
    category: "Productivity",
    descriptionShort: "AI-powered search engine that provides cited, comprehensive answers.",
    descriptionLong: "Perplexity AI reimagines internet search with an AI-powered answer engine that provides comprehensive, sourced responses to any question. Unlike traditional search engines that return links, Perplexity synthesizes information from multiple sources, presenting clear answers with inline citations. Its Pro Search feature conducts multi-step research, asking clarifying questions to deliver more precise results. The platform is invaluable for research, fact-checking, and staying current on any topic.",
    logoUrl: "https://ui-avatars.com/api/?name=Perplexity&size=200&background=20b2aa&color=fff&bold=true",
    websiteUrl: "https://perplexity.ai",
    pricingType: "freemium",
    difficultyLevel: "beginner",
    industries: ["Education", "Marketing", "Development", "Finance"],
    features: ["Cited answers", "Multi-step research", "File analysis", "Collection sharing", "API access"],
    featuredDate: "2025-02-08",
  },
  {
    name: "Descript",
    slug: "descript",
    category: "Content",
    descriptionShort: "AI-powered video and podcast editor that works like a document.",
    descriptionLong: "Descript revolutionizes video and podcast editing by treating media like a text document. Edit video by editing text, remove filler words with one click, and use AI to generate studio-quality voiceovers. Its Underlord AI assistant handles tedious editing tasks like removing silences, adding captions, and creating social clips. The platform makes professional video and audio production accessible to creators and businesses without traditional editing skills, dramatically reducing production time.",
    logoUrl: "https://ui-avatars.com/api/?name=Descript&size=200&background=4338ca&color=fff&bold=true",
    websiteUrl: "https://descript.com",
    pricingType: "freemium",
    difficultyLevel: "intermediate",
    industries: ["Marketing", "Education", "Sales"],
    features: ["Text-based video editing", "AI voice cloning", "Auto-captioning", "Filler word removal", "Screen recording"],
    featuredDate: "2025-02-04",
  },
];

const newslettersSeedData = [
  {
    sentDate: "2025-02-08",
    subject: "This Week's Top AI Tools: ChatGPT's New Features & More",
    contentHtml: "<h2>Welcome to This Week's AI Tools Roundup</h2><p>This week we're highlighting exciting updates across the AI landscape. ChatGPT has rolled out significant improvements to its reasoning capabilities, Midjourney launched new style controls, and GitHub Copilot expanded its multi-file editing features.</p><h3>Featured Tools</h3><ul><li><strong>ChatGPT</strong> - New reasoning mode for complex problem solving</li><li><strong>Midjourney</strong> - Style reference feature for consistent brand imagery</li><li><strong>GitHub Copilot</strong> - Multi-file editing now available in VS Code</li></ul><p>Stay tuned for more updates next week!</p>",
    recipientsCount: 1250,
  },
  {
    sentDate: "2025-02-01",
    subject: "AI for Marketing: 5 Tools That Will Transform Your Strategy",
    contentHtml: "<h2>AI Marketing Tools You Need to Know</h2><p>Marketing teams are increasingly leveraging AI to scale their content and improve targeting. This week, we're spotlighting five tools that every marketer should have in their toolkit.</p><h3>Top Picks</h3><ul><li><strong>Jasper</strong> - Enterprise-grade content at scale</li><li><strong>HubSpot AI</strong> - Predictive analytics for your pipeline</li><li><strong>Copy.ai</strong> - Rapid copywriting for every channel</li><li><strong>Canva AI</strong> - Design without the design degree</li><li><strong>Descript</strong> - Video content made simple</li></ul>",
    recipientsCount: 1180,
  },
  {
    sentDate: "2025-01-25",
    subject: "Developer Tools Spotlight: Cursor, Copilot, and Replit AI",
    contentHtml: "<h2>The Best AI Tools for Developers</h2><p>AI is fundamentally changing how software gets built. Whether you're a seasoned developer or just starting out, these tools can dramatically boost your productivity.</p><h3>Our Picks</h3><ul><li><strong>Cursor</strong> - The AI-first code editor gaining serious traction</li><li><strong>GitHub Copilot</strong> - The industry standard for code completion</li><li><strong>Replit AI</strong> - From idea to deployed app in minutes</li></ul><p>Each of these tools takes a different approach to AI-assisted development, and we recommend trying all three to find your ideal workflow.</p>",
    recipientsCount: 1320,
  },
  {
    sentDate: "2025-01-18",
    subject: "Getting Started with AI: A Beginner's Guide to Essential Tools",
    contentHtml: "<h2>Your First Steps into AI Tools</h2><p>New to AI tools? Start here. We've curated the most beginner-friendly AI tools that deliver immediate value without a steep learning curve.</p><h3>Beginner-Friendly Picks</h3><ul><li><strong>ChatGPT</strong> - The perfect starting point for AI interaction</li><li><strong>Grammarly</strong> - Instant writing improvement</li><li><strong>Canva AI</strong> - Professional designs in minutes</li><li><strong>Otter.ai</strong> - Never miss meeting details again</li></ul><p>Pro tip: Start with one tool, get comfortable, then gradually expand your AI toolkit.</p>",
    recipientsCount: 1450,
  },
];

export async function seedDatabase() {
  try {
    const toolCount = await storage.getToolCount();
    if (toolCount > 0) {
      console.log(`Database already has ${toolCount} tools, skipping seed`);
    } else {
      console.log("Seeding database with tools...");
      for (const tool of toolsSeedData) {
        await storage.createTool(tool);
      }
      console.log(`Seeded ${toolsSeedData.length} tools`);

      console.log("Seeding newsletters...");
      for (const nl of newslettersSeedData) {
        await storage.createNewsletter(nl);
      }
      console.log(`Seeded ${newslettersSeedData.length} newsletters`);
    }

    await seedCoursesAndPrompts();
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

async function seedCoursesAndPrompts() {
  const { courseData } = await import("./course-content");
  const { promptData } = await import("./prompt-content");

  const existingCourses = await storage.getCourses();
  const existingSlugs = new Set(existingCourses.map((c) => c.slug));
  const newCourses = courseData.filter((d) => !existingSlugs.has(d.course.slug));

  if (newCourses.length > 0) {
    console.log(`Seeding ${newCourses.length} new course(s)...`);
    for (const data of newCourses) {
      const course = await storage.createCourse({
        ...data.course,
        totalLessons: data.lessons.length,
      });
      for (const lesson of data.lessons) {
        const createdLesson = await storage.createLesson({
          ...lesson,
          courseId: course.id,
        });
        const quiz = data.quizzes.find((q) => q.lessonSlug === lesson.slug);
        if (quiz) {
          await storage.createQuiz({
            lessonId: createdLesson.id,
            courseId: course.id,
            title: quiz.title,
            questions: quiz.questions,
            passingScore: quiz.passingScore,
          });
        }
      }
    }
    console.log(`Seeded ${newCourses.length} new course(s) successfully`);
  } else {
    console.log(`Database already has ${existingCourses.length} courses, skipping course seed`);
  }

  const promptCount = await storage.getPromptCount();
  if (promptCount === 0) {
    console.log("Seeding prompts...");
    for (const prompt of promptData) {
      await storage.createPrompt(prompt);
    }
    console.log(`Seeded ${promptData.length} prompts`);
  } else {
    console.log(`Database already has ${promptCount} prompts, skipping prompt seed`);
  }
}
