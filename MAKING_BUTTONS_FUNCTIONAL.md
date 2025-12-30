# 🔘 Making Buttons Functional - Complete Guide

## ✅ Add Task Button - NOW WORKING!

The "Add Task" button is now fully functional! Here's how it works:

### **What Happens:**
1. Click "Add Task" button → Modal dialog opens
2. Fill in the form (title, description, priority, dates, etc.)
3. Click "Create Task" → API call to backend
4. Task created → Modal closes, task list refreshes
5. New task appears instantly!

---

## 🎯 How It Works (Pattern You Can Reuse)

### **Step 1: Create the Modal Component**

Location: `/components/modals/create-task-modal.tsx`

**Key parts:**
```typescript
interface CreateTaskModalProps {
  open: boolean;           // Controls visibility
  onOpenChange: (open: boolean) => void;  // Handles open/close
  projectId: number;       // Context data
  onSuccess: () => void;   // Callback after success
}
```

**Features:**
- Form with all fields
- Validation (required fields)
- Loading states
- Error handling
- API call to create task
- Success callback to refresh data

---

### **Step 2: Add State to Parent Component**

```typescript
const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
```

---

### **Step 3: Connect Button to Modal**

```typescript
<Button onClick={() => setIsTaskModalOpen(true)}>
  <Plus className="h-4 w-4 mr-2" />
  Add Task
</Button>
```

---

### **Step 4: Render the Modal**

```typescript
<CreateTaskModal
  open={isTaskModalOpen}
  onOpenChange={setIsTaskModalOpen}
  projectId={project.id}
  onSuccess={loadTasks}  // Refreshes the task list
/>
```

---

## 🔄 Apply the Same Pattern to Other Buttons

### **1. Add Budget Item Button**

Create: `/components/modals/create-budget-item-modal.tsx`

```typescript
export function CreateBudgetItemModal({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}: CreateBudgetItemModalProps) {
  // Form fields:
  // - Cost Code (select)
  // - Description
  // - Budgeted Amount
  // - Notes

  const handleSubmit = async () => {
    await budgetApi.createItem({
      budget: budgetId,  // You'll need to fetch/pass this
      cost_code: selectedCostCode,
      description: formData.description,
      budgeted_amount: formData.amount,
    });
    onSuccess();
  };
}
```

**API needed:**
```typescript
// lib/api/budget.ts
export const budgetApi = {
  createItem: async (data) => {
    const response = await apiClient.post('/budget-items/', data);
    return response.data;
  },
};
```

---

### **2. Upload Document Button**

Create: `/components/modals/upload-document-modal.tsx`

```typescript
export function UploadDocumentModal({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}: UploadDocumentModalProps) {
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('project', projectId.toString());
    formData.append('title', title);
    formData.append('document_type', documentType);

    await documentsApi.upload(formData);
    onSuccess();
  };
}
```

**API needed:**
```typescript
// lib/api/documents.ts
export const documentsApi = {
  upload: async (formData: FormData) => {
    const response = await apiClient.post('/documents/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
```

**Form includes:**
- File input (`<input type="file" />`)
- Document title
- Document type (Plans, Reports, Photos, etc.)
- Category selector
- Upload progress bar

---

### **3. Add Team Member Button**

Create: `/components/modals/add-team-member-modal.tsx`

```typescript
export function AddTeamMemberModal({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}: AddTeamMemberModalProps) {
  const [users, setUsers] = useState([]);

  // Load available users
  useEffect(() => {
    loadUsers();
  }, []);

  const handleSubmit = async () => {
    await projectsApi.update(projectId, {
      team_members: [...currentMembers, selectedUserId],
    });
    onSuccess();
  };
}
```

**Form includes:**
- User selector (dropdown)
- Role assignment
- Permissions (optional)

---

### **4. Edit Project Button**

Create: `/components/modals/edit-project-modal.tsx`

```typescript
export function EditProjectModal({
  open,
  onOpenChange,
  project,
  onSuccess,
}: EditProjectModalProps) {
  const [formData, setFormData] = useState({
    name: project.name,
    description: project.description,
    status: project.status,
    total_budget: project.total_budget,
    // ... all other fields
  });

  const handleSubmit = async () => {
    await projectsApi.update(project.id, formData);
    onSuccess();
  };
}
```

**Pre-filled with current data!**

---

### **5. Delete Project Button**

Create: `/components/modals/confirm-delete-modal.tsx`

```typescript
export function ConfirmDeleteModal({
  open,
  onOpenChange,
  projectName,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Project?</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{projectName}"?
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
          >
            Delete Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

Usage:
```typescript
const handleDelete = async () => {
  await projectsApi.delete(project.id);
  router.push('/projects');  // Navigate back
};
```

---

## 📝 Complete Example: Budget Item

### **1. Create API functions**

```typescript
// lib/api/budget.ts
import { apiClient } from './client';

export interface BudgetItem {
  id: number;
  budget: number;
  cost_code: number;
  description: string;
  budgeted_amount: string;
  actual_amount?: string;
  variance?: number;
}

export const budgetApi = {
  listItems: async (budgetId: number) => {
    const response = await apiClient.get(`/budget-items/?budget=${budgetId}`);
    return response.data;
  },

  createItem: async (data: Partial<BudgetItem>) => {
    const response = await apiClient.post('/budget-items/', data);
    return response.data;
  },
};
```

---

### **2. Create Modal Component**

```typescript
// components/modals/create-budget-item-modal.tsx
'use client';

import { useState, useEffect } from 'react';
import { budgetApi } from '@/lib/api/budget';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function CreateBudgetItemModal({ open, onOpenChange, budgetId, onSuccess }) {
  const [formData, setFormData] = useState({
    description: '',
    budgeted_amount: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await budgetApi.createItem({
        budget: budgetId,
        description: formData.description,
        budgeted_amount: formData.budgeted_amount,
      });

      onSuccess();
      onOpenChange(false);
      setFormData({ description: '', budgeted_amount: '' });
    } catch (error) {
      console.error('Failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Budget Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <Label>Description</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.budgeted_amount}
                onChange={(e) => setFormData({...formData, budgeted_amount: e.target.value})}
                required
              />
            </div>
          </div>
          <div className="mt-6 flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

### **3. Use in Page**

```typescript
// In your project detail page
const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
const [budgetItems, setBudgetItems] = useState([]);

const loadBudgetItems = async () => {
  const data = await budgetApi.listItems(budgetId);
  setBudgetItems(data.results);
};

// In JSX:
<Button onClick={() => setIsBudgetModalOpen(true)}>
  Add Budget Item
</Button>

<CreateBudgetItemModal
  open={isBudgetModalOpen}
  onOpenChange={setIsBudgetModalOpen}
  budgetId={project.budget_id}
  onSuccess={loadBudgetItems}
/>
```

---

## 🎨 UI Best Practices

### **Modal Design:**
- Max width: `sm:max-w-[600px]` for forms
- Padding: `py-4` for content
- Button layout: Right-aligned with Cancel on left
- Loading states: Disable buttons + spinner
- Error messages: Red background box at top

### **Form Fields:**
- Required fields: Mark with `*`
- Placeholders: Show examples
- Date inputs: Use `type="date"`
- Selects: Use shadcn Select component
- Textareas: For long text

### **Validation:**
- HTML5: Use `required` attribute
- Custom: Check before submit
- Display errors: Below fields or at top
- Disable submit: While loading

---

## 🚀 Quick Start Checklist

To make ANY button functional:

- [ ] Create modal component in `/components/modals/`
- [ ] Add API function in `/lib/api/`
- [ ] Add state: `const [isOpen, setIsOpen] = useState(false)`
- [ ] Connect button: `onClick={() => setIsOpen(true)}`
- [ ] Render modal: `<YourModal open={isOpen} onOpenChange={setIsOpen} />`
- [ ] Add `onSuccess` callback to refresh data
- [ ] Test: Click button → Fill form → Submit → See result!

---

## 🎊 Try It Now!

**The "Add Task" button is working!**

1. Go to http://localhost:3000/projects/1
2. Click the "Tasks" tab
3. Click "Add Task" button
4. Fill in the form:
   - Title: "Install Electrical Wiring"
   - Description: "Complete electrical installation for floors 1-3"
   - Priority: High
   - Status: Not Started
   - Due Date: 2025-02-01
   - Estimated Hours: 80
5. Click "Create Task"
6. Watch it appear in the list!

**The pattern is reusable for ALL buttons!** 🎯
