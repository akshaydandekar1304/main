export interface CourseCreate {
  title: string;
  description: string | null;
  course_type: 'free' | 'paid';
  price: number;
}

export interface ApiCourse extends CourseCreate {
  id: number;
  educator_id: number | null;
  created_at: string;
  category: string;
  level: string;
  duration_hours: number;
  lesson_count: number;
  rating: number;
  instructor_name: string;
  featured: boolean;
}
