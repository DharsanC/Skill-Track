import { PlanWeek, Skill } from "@/lib/types";

export type ComputedSkillStatus = "In Progress" | "Completed";

interface TaskLink {
  week: number;
  days: number[];
}

const SKILL_TASK_MAPPING: Record<string, TaskLink[]> = {
  "Python Programming Foundations": [{ week: 1, days: [1, 2, 3, 4, 5, 6, 7] }],
  "Object-Oriented Programming (OOP)": [{ week: 2, days: [3, 4] }],
  "Data Structures & Algorithms (Core DSA)": [{ week: 2, days: [1, 2, 5, 6, 7] }],
  "Linear Algebra for AI": [{ week: 3, days: [1, 2] }],
  "Calculus & Optimization": [{ week: 3, days: [3, 4] }],
  "Probability & Statistics": [{ week: 3, days: [5, 6, 7] }],
  "Data Manipulation (NumPy & Pandas)": [{ week: 4, days: [1, 2, 3] }],
  "SQL & Relational Databases": [{ week: 4, days: [4, 5] }],
  "Exploratory Data Analysis & Visualization": [{ week: 4, days: [6, 7] }],
  "Supervised Machine Learning": [{ week: 5, days: [1, 2, 3, 4, 5, 6, 7] }],
  "ML Validation & Evaluation": [{ week: 6, days: [1, 2, 3] }],
  "Overfitting Prevention & Regularization": [{ week: 6, days: [4, 5, 6, 7] }],
  "Unsupervised Learning & Clustering": [{ week: 7, days: [1, 2] }],
  "Dimensionality Reduction (PCA)": [{ week: 7, days: [3, 4] }],
  "Feature Engineering & Preprocessing": [{ week: 7, days: [5, 6, 7] }],
  "Deep Learning Foundations (PyTorch)": [{ week: 8, days: [1, 2] }],
  "Neural Network Architectures": [{ week: 8, days: [3, 4] }],
  "Model Training & Evaluation Loops": [{ week: 8, days: [5, 6, 7] }],
  "Natural Language Processing (NLP)": [{ week: 9, days: [1, 2, 3] }],
  "Sequence Models & Attention": [{ week: 9, days: [4, 5, 6, 7] }],
  "Prompt Engineering & In-Context Learning": [{ week: 10, days: [1, 2, 3] }],
  "LLM API Integration & Robustness": [{ week: 10, days: [4, 5, 6, 7] }],
  "Embeddings & Vector Search": [{ week: 11, days: [1, 2] }],
  "Retrieval-Augmented Generation (RAG)": [{ week: 11, days: [3, 4, 5] }],
  "AI Backend Service Development (FastAPI)": [{ week: 11, days: [6, 7] }],
  "End-to-End AI Application Engineering": [{ week: 12, days: [1, 2, 3, 4, 5, 6, 7] }],
};

/**
 * Computes a skill's status ("In Progress" | "Completed") from submitted/completed
 * roadmap days. A skill is "Completed" only when all tasks linked to it are
 * completed; skills with no linked tasks stay "In Progress".
 */
export function computeSkillStatus(skill: Skill, weeks: PlanWeek[]): ComputedSkillStatus {
  const links = SKILL_TASK_MAPPING[skill.name.trim()];
  if (!links || links.length === 0 || weeks.length === 0) {
    return "In Progress";
  }

  for (const link of links) {
    const weekData = weeks.find((w) => w.week_number === link.week);
    if (!weekData || !weekData.days) {
      return "In Progress";
    }
    for (const dayNum of link.days) {
      const dayData = weekData.days.find((d) => d.day_number === dayNum);
      if (!dayData || !dayData.is_completed) {
        return "In Progress";
      }
    }
  }

  return "Completed";
}
