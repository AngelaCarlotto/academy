import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { MyCoursesComponent } from './pages/my-courses/my-courses.component';
import { AssignmentDetailComponent } from './pages/assignment-detail/assignment-detail.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { CourseFormComponent } from './pages/course-form/course-form.component';
import { EmployeesComponent } from './pages/employees/employees.component';
import { AssignmentsComponent } from './pages/assignments/assignments.component';
import { AssignmentFormComponent } from './pages/assignment-form/assignment-form.component';
import { StatsComponent } from './pages/stats/stats.component';

const employeeOnly = [authGuard, roleGuard('employee')];
const managerOnly = [authGuard, roleGuard('academy_manager')];

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },

  // area dipendente
  { path: 'my-courses', component: MyCoursesComponent, canActivate: employeeOnly },
  { path: 'my-courses/:id', component: AssignmentDetailComponent, canActivate: employeeOnly },

  // area referente Academy
  { path: 'courses', component: CoursesComponent, canActivate: managerOnly },
  { path: 'courses/new', component: CourseFormComponent, canActivate: managerOnly },
  { path: 'courses/:id/edit', component: CourseFormComponent, canActivate: managerOnly },
  { path: 'employees', component: EmployeesComponent, canActivate: managerOnly },
  { path: 'assignments', component: AssignmentsComponent, canActivate: managerOnly },
  { path: 'assignments/new', component: AssignmentFormComponent, canActivate: managerOnly },
  { path: 'assignments/:id/edit', component: AssignmentFormComponent, canActivate: managerOnly },
  { path: 'stats', component: StatsComponent, canActivate: managerOnly },

  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' },
];
