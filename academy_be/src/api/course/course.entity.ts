export interface Course {
  id: string;
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
  active: boolean;
}
