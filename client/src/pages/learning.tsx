import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SEOHead } from "@/components/seo-head";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation, useParams } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen, GraduationCap, Clock, CheckCircle2, Award,
  ChevronRight, ArrowLeft, Trophy, Lock, PlayCircle,
} from "lucide-react";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import DOMPurify from "isomorphic-dompurify";
import type { Course, Lesson, Quiz, CourseEnrollment, Certificate } from "@shared/schema";

interface CourseDetail extends Course {
  lessons: Lesson[];
}

interface LessonDetail extends Lesson {
  quiz?: Quiz;
}

interface CourseProgress {
  enrollment: CourseEnrollment | null;
  completedLessons: string[];
  certificate: Certificate | null;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

interface QuizResult {
  score: number;
  passed: boolean;
  certificate?: Certificate;
}

const levelStyles: Record<string, string> = {
  beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  advanced: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

function CourseListing() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [levelFilter, setLevelFilter] = useState("all");
  const queryClient = useQueryClient();

  const { data: courses, isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: enrollments } = useQuery<CourseEnrollment[]>({
    queryKey: ["/api/enrollments"],
    enabled: !!user,
  });

  const { data: certificates } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates"],
    enabled: !!user,
  });

  const enrollMutation = useMutation({
    mutationFn: async (slug: string) => {
      await apiRequest("POST", `/api/courses/${slug}/enroll`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
    },
  });

  const filtered = courses?.filter(
    (c) => levelFilter === "all" || c.level === levelFilter
  );

  const getEnrollment = (courseId: string) =>
    enrollments?.find((e) => e.courseId === courseId);

  const getCertificate = (courseId: string) =>
    certificates?.find((c) => c.courseId === courseId);

  const levels = ["all", "beginner", "intermediate", "advanced"];

  return (
    <div className="max-w-5xl mx-auto">
      <SEOHead title="Free AI Courses with Certificates — Beginner to Advanced" description="Take 3 comprehensive, free AI courses covering fundamentals, prompt engineering, and business automation. Earn certificates and master tools like ChatGPT, Claude, and Gemini." keywords="free AI courses, AI certification, learn AI, prompt engineering course, AI for business, AI training free, online AI classes" ogImage="/images/og-learning.png" canonicalPath="/learning" />
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <GraduationCap className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-learning-title">
            AI Learning Center
          </h1>
        </div>
        <p className="text-muted-foreground" data-testid="text-learning-subtitle">
          Master AI with structured courses, hands-on quizzes, and certificates of completion
        </p>
      </div>

      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {levels.map((level) => (
          <Button
            key={level}
            variant={levelFilter === level ? "default" : "outline"}
            size="sm"
            onClick={() => setLevelFilter(level)}
            data-testid={`button-filter-${level}`}
          >
            {level === "all" ? "All" : level.charAt(0).toUpperCase() + level.slice(1)}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-5 w-3/4 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <Skeleton className="h-8 w-full" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered?.map((course) => {
            const enrollment = getEnrollment(course.id);
            const certificate = getCertificate(course.id);
            const isCompleted = enrollment?.status === "completed" || !!certificate;

            return (
              <Card
                key={course.id}
                className="p-5 flex flex-col"
                data-testid={`card-course-${course.slug}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                  <Badge
                    className={`text-xs no-default-hover-elevate no-default-active-elevate ${levelStyles[course.level] || ""}`}
                    data-testid={`badge-level-${course.slug}`}
                  >
                    {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                  </Badge>
                  {isCompleted && (
                    <Badge className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 no-default-hover-elevate no-default-active-elevate" data-testid={`badge-completed-${course.slug}`}>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                </div>

                <h3 className="font-semibold text-base mb-1" data-testid={`text-course-title-${course.slug}`}>
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-1" data-testid={`text-course-desc-${course.slug}`}>
                  {course.description}
                </p>

                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 flex-wrap">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {course.totalLessons} lessons
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {course.estimatedMinutes} min
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {course.category}
                  </Badge>
                </div>

                {course.tags && course.tags.length > 0 && (
                  <div className="flex items-center gap-1 mb-3 flex-wrap">
                    {course.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {isCompleted && certificate ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/learning/${course.slug}`)}
                    data-testid={`button-view-certificate-${course.slug}`}
                  >
                    <Award className="w-3.5 h-3.5 mr-1.5" />
                    View Certificate
                  </Button>
                ) : enrollment ? (
                  <Button
                    size="sm"
                    onClick={() => navigate(`/learning/${course.slug}`)}
                    data-testid={`button-continue-${course.slug}`}
                  >
                    <PlayCircle className="w-3.5 h-3.5 mr-1.5" />
                    Continue
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      enrollMutation.mutate(course.slug, {
                        onSuccess: () => navigate(`/learning/${course.slug}`),
                      });
                    }}
                    disabled={enrollMutation.isPending}
                    data-testid={`button-start-${course.slug}`}
                  >
                    <BookOpen className="w-3.5 h-3.5 mr-1.5" />
                    Start Course
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {!isLoading && filtered?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground" data-testid="text-no-courses">
          No courses found for this level.
        </div>
      )}
    </div>
  );
}

function QuizComponent({
  quiz,
  courseSlug,
  isLastLesson,
  onComplete,
}: {
  quiz: Quiz;
  courseSlug: string;
  isLastLesson: boolean;
  onComplete: () => void;
}) {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);

  const questions = quiz.questions as QuizQuestion[];

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/quizzes/${quiz.id}/submit`, {
        courseId: quiz.courseId,
        answers,
      });
      return res.json();
    },
    onSuccess: (data: QuizResult) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseSlug, "progress"] });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/courses/${courseSlug}/complete`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseSlug, "progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
    },
  });

  const handleAnswer = (questionIndex: number, optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const allAnswered = questions.every((_, i) => answers[i] !== undefined);

  if (result) {
    return (
      <Card className="p-6 mt-6" data-testid="quiz-result">
        <div className="text-center">
          <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${result.passed ? "bg-green-100 dark:bg-green-900/30" : "bg-rose-100 dark:bg-rose-900/30"}`}>
            {result.passed ? (
              <Trophy className="w-8 h-8 text-green-600 dark:text-green-400" />
            ) : (
              <BookOpen className="w-8 h-8 text-rose-600 dark:text-rose-400" />
            )}
          </div>
          <h3 className="text-lg font-bold mb-1" data-testid="text-quiz-score">
            Score: {result.score}%
          </h3>
          <p className="text-sm text-muted-foreground mb-4" data-testid="text-quiz-status">
            {result.passed ? "Congratulations! You passed!" : `You need ${quiz.passingScore}% to pass. Try again!`}
          </p>
          {result.passed && (
            <div className="flex items-center justify-center gap-2">
              {isLastLesson ? (
                <Button
                  onClick={() => completeMutation.mutate()}
                  disabled={completeMutation.isPending}
                  data-testid="button-complete-course"
                >
                  <Award className="w-4 h-4 mr-1.5" />
                  Complete Course
                </Button>
              ) : (
                <Button onClick={onComplete} data-testid="button-next-after-quiz">
                  Continue
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </div>
          )}
          {!result.passed && (
            <Button
              variant="outline"
              onClick={() => {
                setResult(null);
                setAnswers([]);
              }}
              data-testid="button-retry-quiz"
            >
              Try Again
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 mt-6" data-testid="quiz-container">
      <div className="flex items-center gap-2 mb-4">
        <GraduationCap className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-lg" data-testid="text-quiz-title">{quiz.title}</h3>
      </div>
      <div className="space-y-6">
        {questions.map((q, qi) => (
          <div key={qi} data-testid={`quiz-question-${qi}`}>
            <p className="font-medium mb-3">
              {qi + 1}. {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((option, oi) => (
                <label
                  key={oi}
                  className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    answers[qi] === oi
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  }`}
                  data-testid={`quiz-option-${qi}-${oi}`}
                >
                  <input
                    type="radio"
                    name={`question-${qi}`}
                    checked={answers[qi] === oi}
                    onChange={() => handleAnswer(qi, oi)}
                    className="accent-primary"
                  />
                  <span className="text-sm">{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <Button
          onClick={() => submitMutation.mutate()}
          disabled={!allAnswered || submitMutation.isPending}
          data-testid="button-submit-quiz"
        >
          Submit Answers
        </Button>
      </div>
    </Card>
  );
}

function CertificateView({ certificate, course }: { certificate: Certificate; course: Course }) {
  const { user } = useAuth();
  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.firstName || user?.email || "Student";

  return (
    <div className="max-w-2xl mx-auto" data-testid="certificate-view">
      <Card className="overflow-visible">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white text-center rounded-t-md">
          <Award className="w-12 h-12 mx-auto mb-3 opacity-90" />
          <h2 className="text-2xl font-bold mb-1">Certificate of Completion</h2>
          <p className="text-sm opacity-80">DailySignal.app AI Learning Center</p>
        </div>
        <div className="p-8 text-center">
          <p className="text-sm text-muted-foreground mb-2">This certifies that</p>
          <h3 className="text-xl font-bold mb-4" data-testid="text-certificate-name">
            {displayName}
          </h3>
          <p className="text-sm text-muted-foreground mb-2">has successfully completed</p>
          <h4 className="text-lg font-semibold text-primary mb-6" data-testid="text-certificate-course">
            {course.title}
          </h4>
          <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground mb-6 flex-wrap">
            <div data-testid="text-certificate-date">
              <p className="font-medium text-foreground">
                {certificate.issuedAt
                  ? new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "N/A"}
              </p>
              <p>Date Issued</p>
            </div>
            <div data-testid="text-certificate-serial">
              <p className="font-medium text-foreground font-mono">{certificate.serialNumber}</p>
              <p>Serial Number</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => window.print()}
            data-testid="button-download-certificate"
          >
            <Award className="w-4 h-4 mr-1.5" />
            Download Certificate
          </Button>
        </div>
      </Card>
    </div>
  );
}

function CourseDetailView() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const params = useParams<{ courseSlug: string; lessonSlug?: string }>();
  const courseSlug = params.courseSlug;

  const [isLessonRoute] = useRoute("/learning/:courseSlug/:lessonSlug");
  const lessonParams = useParams<{ courseSlug: string; lessonSlug: string }>();
  const lessonSlug = isLessonRoute ? lessonParams.lessonSlug : undefined;

  const { data: course, isLoading: courseLoading } = useQuery<CourseDetail>({
    queryKey: ["/api/courses", courseSlug],
  });

  const { data: progress } = useQuery<CourseProgress>({
    queryKey: ["/api/courses", courseSlug, "progress"],
    enabled: !!user,
  });

  const { data: lessonDetail, isLoading: lessonLoading } = useQuery<LessonDetail>({
    queryKey: ["/api/courses", courseSlug, "lessons", lessonSlug],
    enabled: !!lessonSlug,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/courses/${courseSlug}/enroll`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseSlug, "progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
    },
  });

  const completeLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      await apiRequest("POST", `/api/lessons/${lessonId}/complete`, {
        courseId: course?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseSlug, "progress"] });
    },
  });

  if (courseLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="flex gap-6">
          <div className="w-64 flex-shrink-0 space-y-3 hidden md:block">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
          <div className="flex-1 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Course not found.</p>
        <Button variant="outline" onClick={() => navigate("/learning")} className="mt-4" data-testid="button-back-courses">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Courses
        </Button>
      </div>
    );
  }

  if (progress?.certificate) {
    return (
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/learning")}
          className="mb-4"
          data-testid="button-back-to-courses"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Courses
        </Button>
        <CertificateView certificate={progress.certificate} course={course} />
      </div>
    );
  }

  const lessons = course.lessons || [];
  const completedLessons = progress?.completedLessons || [];
  const progressPercent = lessons.length > 0 ? Math.round((completedLessons.length / lessons.length) * 100) : 0;
  const isEnrolled = !!progress?.enrollment;

  const currentLessonIndex = lessonSlug
    ? lessons.findIndex((l) => l.slug === lessonSlug)
    : -1;
  const prevLesson = currentLessonIndex > 0 ? lessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < lessons.length - 1 ? lessons[currentLessonIndex + 1] : null;
  const isLastLesson = currentLessonIndex === lessons.length - 1;
  const currentLesson = lessonSlug ? lessons[currentLessonIndex] : null;
  const isCurrentCompleted = currentLesson ? completedLessons.includes(currentLesson.id) : false;

  return (
    <div className="max-w-5xl mx-auto">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/learning")}
        className="mb-4"
        data-testid="button-back-to-courses"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        Back to Courses
      </Button>

      <div className="flex gap-6">
        <div className="w-64 flex-shrink-0 hidden md:block">
          <Card className="p-4 sticky top-20">
            <h2 className="font-bold text-sm mb-3" data-testid="text-sidebar-course-title">
              {course.title}
            </h2>
            {isEnrolled && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span data-testid="text-progress-percent">{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>
            )}
            <div className="space-y-1">
              {lessons.map((lesson, i) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const isActive = lesson.slug === lessonSlug;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => navigate(`/learning/${courseSlug}/${lesson.slug}`)}
                    className={`w-full text-left text-sm p-2 rounded-md flex items-center gap-2 transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "hover-elevate"
                    }`}
                    data-testid={`button-lesson-nav-${lesson.slug}`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-muted-foreground/30 flex items-center justify-center text-xs flex-shrink-0">
                        {i + 1}
                      </span>
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="flex-1 min-w-0">
          {!isEnrolled && !lessonSlug && (
            <Card className="p-6 mb-4" data-testid="course-overview">
              <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                <div>
                  <h1 className="text-xl font-bold mb-2" data-testid="text-course-detail-title">
                    {course.title}
                  </h1>
                  <p className="text-muted-foreground text-sm">{course.description}</p>
                </div>
                <Badge className={`text-xs no-default-hover-elevate no-default-active-elevate ${levelStyles[course.level] || ""}`}>
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6 flex-wrap">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {course.totalLessons} lessons
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {course.estimatedMinutes} min
                </span>
              </div>
              <Button
                onClick={() => {
                  enrollMutation.mutate(undefined, {
                    onSuccess: () => {
                      if (lessons.length > 0) {
                        navigate(`/learning/${courseSlug}/${lessons[0].slug}`);
                      }
                    },
                  });
                }}
                disabled={enrollMutation.isPending}
                data-testid="button-enroll"
              >
                <BookOpen className="w-4 h-4 mr-1.5" />
                Start Course
              </Button>
            </Card>
          )}

          {!lessonSlug && isEnrolled && (
            <Card className="p-6" data-testid="course-enrolled-overview">
              <h1 className="text-xl font-bold mb-2">{course.title}</h1>
              <p className="text-muted-foreground text-sm mb-4">{course.description}</p>
              <Button
                onClick={() => {
                  const firstIncomplete = lessons.find((l) => !completedLessons.includes(l.id));
                  const target = firstIncomplete || lessons[0];
                  if (target) navigate(`/learning/${courseSlug}/${target.slug}`);
                }}
                data-testid="button-resume"
              >
                <PlayCircle className="w-4 h-4 mr-1.5" />
                {completedLessons.length > 0 ? "Resume Course" : "Start Learning"}
              </Button>
            </Card>
          )}

          {lessonSlug && (
            <>
              {lessonLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : lessonDetail ? (
                <div>
                  <div className="md:hidden mb-4">
                    <select
                      className="w-full p-2 rounded-md border bg-background text-sm"
                      value={lessonSlug}
                      onChange={(e) => navigate(`/learning/${courseSlug}/${e.target.value}`)}
                      data-testid="select-lesson-mobile"
                    >
                      {lessons.map((l) => (
                        <option key={l.id} value={l.slug}>
                          {completedLessons.includes(l.id) ? "\u2713 " : ""}{l.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Card className="p-6" data-testid="lesson-content">
                    <h1 className="text-xl font-bold mb-4" data-testid="text-lesson-title">
                      {lessonDetail.title}
                    </h1>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(lessonDetail.contentHtml) }}
                      data-testid="lesson-body"
                    />

                    {!isCurrentCompleted && !lessonDetail.quiz && (
                      <div className="mt-6 pt-4 border-t">
                        <Button
                          onClick={() => {
                            if (currentLesson) {
                              completeLessonMutation.mutate(currentLesson.id);
                            }
                          }}
                          disabled={completeLessonMutation.isPending}
                          data-testid="button-mark-complete"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          Mark as Complete
                        </Button>
                      </div>
                    )}

                    {isCurrentCompleted && !lessonDetail.quiz && (
                      <div className="mt-6 pt-4 border-t">
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 no-default-hover-elevate no-default-active-elevate">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      </div>
                    )}
                  </Card>

                  {lessonDetail.quiz && (
                    <QuizComponent
                      quiz={lessonDetail.quiz}
                      courseSlug={courseSlug!}
                      isLastLesson={isLastLesson}
                      onComplete={() => {
                        if (nextLesson) {
                          navigate(`/learning/${courseSlug}/${nextLesson.slug}`);
                        }
                      }}
                    />
                  )}

                  <div className="flex items-center justify-between mt-6 gap-4 flex-wrap">
                    {prevLesson ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/learning/${courseSlug}/${prevLesson.slug}`)}
                        data-testid="button-prev-lesson"
                      >
                        <ArrowLeft className="w-4 h-4 mr-1.5" />
                        Previous
                      </Button>
                    ) : (
                      <div />
                    )}
                    {nextLesson ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/learning/${courseSlug}/${nextLesson.slug}`)}
                        data-testid="button-next-lesson"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    ) : isLastLesson && isCurrentCompleted ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          const completeMutation = apiRequest("POST", `/api/courses/${courseSlug}/complete`);
                          completeMutation.then(() => {
                            queryClient.invalidateQueries({ queryKey: ["/api/courses", courseSlug, "progress"] });
                            queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
                            queryClient.invalidateQueries({ queryKey: ["/api/certificates"] });
                          });
                        }}
                        data-testid="button-finish-course"
                      >
                        <Trophy className="w-4 h-4 mr-1.5" />
                        Complete Course
                      </Button>
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  Lesson not found.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LearningPage() {
  const [isCourseRoute] = useRoute("/learning/:courseSlug");
  const [isLessonRoute] = useRoute("/learning/:courseSlug/:lessonSlug");

  if (isCourseRoute || isLessonRoute) {
    return <CourseDetailView />;
  }

  return <CourseListing />;
}
