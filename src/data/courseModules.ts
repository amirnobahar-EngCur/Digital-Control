import { CourseModule } from '../types/course';
import { MODULES_PART_1 } from './modulesPart1';
import { MODULES_PART_2 } from './modulesPart2';

export const COURSE_MODULES: CourseModule[] = [...MODULES_PART_1, ...MODULES_PART_2];
