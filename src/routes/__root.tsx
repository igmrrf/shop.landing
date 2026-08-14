import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  ScrollRestoration,
} from '@tanstack/react-router';
import GlobalCartSidebar from '@/components/GlobalCartSidebar';
import NotificationSystem from '@/components/ui/NotificationSystem';
import StateErrorBoundary from '@/components/ui/StateErrorBoundary';
import { GlobalStateProvider } from '@/lib/store';
import '@/styles/globals.css';

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Hikari - Premium Tech Reimagined' },
      {
        name: 'description',
        content:
          'Discover premium electronics including smartphones, desktops, laptops, and displays from top brands at Hikari.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap',
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: RootNotFoundComponent,
});

function RootNotFoundComponent() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full text-center bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Page Not Found</h1>
        <p className="text-gray-600 mb-6">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}

function RootComponent() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <StateErrorBoundary>
          <GlobalStateProvider>
            <Outlet />
            <GlobalCartSidebar />
            <NotificationSystem />
          </GlobalStateProvider>
        </StateErrorBoundary>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
