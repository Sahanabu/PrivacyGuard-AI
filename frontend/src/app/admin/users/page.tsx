'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/chatbot.service';
import { User } from '@/types/user';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    adminService.getUsers().then((res) => setUsers(res.data.data as User[])).catch(console.error);
  }, []);

  const updateRole = async (id: string, role: string) => {
    await adminService.updateUserRole(id, role);
    adminService.getUsers().then((res) => setUsers(res.data.data as User[]));
  };

  const toggleStatus = async (id: string) => {
    await adminService.toggleUserStatus(id);
    adminService.getUsers().then((res) => setUsers(res.data.data as User[]));
  };

  return (
    <ProtectedRoute adminOnly>
      <DashboardLayout title="User Management">
        <Card>
          <CardHeader><CardTitle className="text-base">All Users ({users.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.map((user) => (
                <div key={user._id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={user.isActive ? 'success' : 'danger'}>{user.isActive ? 'Active' : 'Inactive'}</Badge>
                    <select className="bg-background border border-border rounded px-2 py-1 text-sm"
                      value={user.role} onChange={(e) => updateRole(user._id, e.target.value)}>
                      <option value="user">User</option>
                      <option value="compliance_officer">Compliance Officer</option>
                      <option value="admin">Admin</option>
                    </select>
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus(user._id)}>
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
