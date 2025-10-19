export interface Option {
  id: string;
  question_id: number;
  option_text: string;
  is_correct: number;
}

export interface Question {
  id: number;
  question_text: string;
  options: Option[];
  created_by: string;
}
