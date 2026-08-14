import { createFileRoute, Outlet } from '@tanstack/react-router';
import NotificationSystem from '@/components/ui/NotificationSystem';

export const Route = createFileRoute('/admin')({
  head: () => ({
    meta: [
      { title: 'Admin - Hikari Electronics' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AdminLayoutComponent,
});

function AdminLayoutComponent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Admin Panel - Development Only</h1>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </div>
      <NotificationSystem />
    </div>
  );
}
