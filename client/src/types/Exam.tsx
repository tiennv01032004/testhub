import { Question } from "./Question";
import { User } from "./User";

export interface Exam {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  total_marks: number;
  time_start: string; // ISO 8601 format
  time_end: string; // ISO 8601 format
  questions: Question[];
  creator: User;
}
