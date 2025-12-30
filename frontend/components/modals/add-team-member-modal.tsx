'use client';

import { useState, useEffect } from 'react';
import { teamApi } from '@/lib/api/team';
import { usersApi, User } from '@/lib/api/users';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface AddTeamMemberModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: number;
  onSuccess: () => void;
}

export function AddTeamMemberModal({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}: AddTeamMemberModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [formData, setFormData] = useState({
    user: '',
    role: 'member',
    can_edit: true,
    can_delete: false,
  });

  // Load users when modal opens
  useEffect(() => {
    if (open) {
      loadUsers();
    }
  }, [open]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await usersApi.list();
      setUsers(data.results || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.user) {
      setError('Please select a user');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await teamApi.add(
        projectId,
        parseInt(formData.user),
        formData.role,
        formData.can_edit,
        formData.can_delete
      );

      // Reset form
      setFormData({
        user: '',
        role: 'member',
        can_edit: true,
        can_delete: false,
      });

      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      console.error('Failed to add team member:', err);
      setError(err.response?.data?.message || 'Failed to add team member');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Team Member</DialogTitle>
          <DialogDescription>
            Add a team member to this project and assign their role and permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            {/* User Selection */}
            <div className="space-y-2">
              <Label htmlFor="user">
                Team Member <span className="text-red-500">*</span>
              </Label>
              {loadingUsers ? (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading users...
                </div>
              ) : (
                <Select
                  value={formData.user}
                  onValueChange={(value) =>
                    setFormData({ ...formData, user: value })
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.first_name} {user.last_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Role Selection */}
            <div className="space-y-2">
              <Label htmlFor="role">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({ ...formData, role: value })
                }
              >
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Project Owner</SelectItem>
                  <SelectItem value="manager">Project Manager</SelectItem>
                  <SelectItem value="member">Team Member</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Permissions */}
            <div className="space-y-3 pt-2">
              <Label className="text-sm font-medium">Permissions</Label>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="can_edit"
                  checked={formData.can_edit}
                  onChange={(e) =>
                    setFormData({ ...formData, can_edit: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <label htmlFor="can_edit" className="text-sm text-slate-700 dark:text-slate-300">
                  Can edit project
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="can_delete"
                  checked={formData.can_delete}
                  onChange={(e) =>
                    setFormData({ ...formData, can_delete: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <label htmlFor="can_delete" className="text-sm text-slate-700 dark:text-slate-300">
                  Can delete items
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.user}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Team Member'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
