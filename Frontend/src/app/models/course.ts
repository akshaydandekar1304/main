export interface CourseCreate {
  title: string;
  description: string | null;
  course_type: 'free' | 'paid';
  price: number;
}

export interface ApiCourse extends CourseCreate {
  id: number;
  educator_id: number;
  created_at: string;
}
