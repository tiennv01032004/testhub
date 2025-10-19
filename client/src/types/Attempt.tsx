import { Answer } from "./Answer";
import { Exam } from "./Exam";
import { User } from "./User";

export interface Attempt {
  id: string;
  started_at: string;
  finished_at: string;
  score: number;
  status: string;
  user_id: number;
  exam: Exam;
  answers: Answer[];
  user: User;
}
