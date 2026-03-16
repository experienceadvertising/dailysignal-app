/**
 * Shared constants used across server routes, storage, email service, and feed logic.
 */

export const interestToCategory: Record<string, string[]> = {
  writing: ["Content", "Prompting"],
  coding: ["Development"],
  design: ["Design"],
  data: ["Analytics", "Finance"],
  marketing: ["Marketing", "Sales"],
  productivity: ["Productivity", "Strategy"],
  customer_support: ["Business", "Sales"],
  research: ["Learning", "Strategy"],
  video_audio: ["Content", "Design"],
  business_ops: ["Business", "HR", "Finance"],
};

export const goalToCategories: Record<string, string[]> = {
  job_effectiveness: ["Productivity", "Prompting", "Strategy"],
  business_growth: ["Business", "Marketing", "Sales"],
  learn_ai: ["Learning", "Prompting", "Strategy"],
  explore_career: ["Career", "Development", "Learning"],
};
