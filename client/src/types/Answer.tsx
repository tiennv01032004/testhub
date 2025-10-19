import { Option } from "./Question";

export interface Answer {
  id: string;
  attempt_id: string;
  question_id: string;
  option_id: string;
  mark_obtained: number;
  option: Option;
}
