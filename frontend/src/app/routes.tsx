import type { RouteObject } from 'react-router';
import { SessionGate } from '../features/auth';
import { CalendarPage } from '../pages/CalendarPage';
import { DayEditPage } from '../pages/DayEditPage';
import { ExercisePage } from '../pages/ExercisePage';
import { HistoryDayPage } from '../pages/HistoryDayPage';
import { HomePage } from '../pages/HomePage';
import { LibraryPage } from '../pages/LibraryPage';
import { LoginPage } from '../pages/LoginPage';
import { NewExercisePage } from '../pages/NewExercisePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProgramPage } from '../pages/ProgramPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SettingsPage } from '../pages/SettingsPage';
import { StatsPage } from '../pages/StatsPage';
import { WorkoutPage } from '../pages/WorkoutPage';
import { AppLayout } from './AppLayout';
import { ErrorPage } from './ErrorPage';

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <SessionGate allow="guest" />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        element: <SessionGate allow="user" />,
        children: [
          // The workout has the rest timer at the bottom instead of the navigation.
          { path: '/workout', element: <WorkoutPage /> },
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <HomePage /> },
              { path: '/program', element: <ProgramPage /> },
              { path: '/program/:dayId', element: <DayEditPage /> },
              { path: '/exercises', element: <LibraryPage /> },
              { path: '/exercises/new', element: <NewExercisePage /> },
              { path: '/exercises/:exerciseId', element: <ExercisePage /> },
              { path: '/calendar', element: <CalendarPage /> },
              { path: '/calendar/:workoutId', element: <HistoryDayPage /> },
              { path: '/stats', element: <StatsPage /> },
              { path: '/settings', element: <SettingsPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];
