# API Implementation Guide

This document provides the complete implementation for the remaining ViewSets. Follow these steps to complete the API layer.

## Remaining ViewSets to Create

### Projects Views (`backend/projects/views.py`)

```python
from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Project, Task, Milestone
from .serializers import *

class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'project_type', 'client', 'project_manager', 'is_active']
    search_fields = ['name', 'project_number', 'address']
    ordering_fields = ['created_at', 'start_date', 'completion_percentage']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ProjectListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return ProjectCreateUpdateSerializer
        return ProjectSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status', 'priority', 'assigned_to', 'assigned_team']
    search_fields = ['title', 'description']
    ordering_fields = ['due_date', 'priority', 'created_at']
    ordering = ['due_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return TaskListSerializer
        return TaskSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class MilestoneViewSet(viewsets.ModelViewSet):
    queryset = Milestone.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'is_completed']
    search_fields = ['name', 'description']
    ordering_fields = ['due_date', 'order']
    ordering = ['order', 'due_date']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
```

### Budget Views (`backend/budget/views.py`)

```python
from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import CostCode, Budget, BudgetItem, ChangeOrder, Invoice
from .serializers import *

class CostCodeViewSet(viewsets.ModelViewSet):
    queryset = CostCode.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active', 'parent']
    search_fields = ['code', 'name']
    ordering = ['code']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class BudgetViewSet(viewsets.ModelViewSet):
    queryset = Budget.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['project']
    search_fields = ['project__name', 'project__project_number']

    def get_serializer_class(self):
        if self.action == 'list':
            return BudgetListSerializer
        return BudgetSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class BudgetItemViewSet(viewsets.ModelViewSet):
    queryset = BudgetItem.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['budget', 'cost_code']
    search_fields = ['description']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class ChangeOrderViewSet(viewsets.ModelViewSet):
    queryset = ChangeOrder.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status']
    search_fields = ['change_order_number', 'title']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ChangeOrderListSerializer
        return ChangeOrderSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, requested_by=self.request.user)

class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status']
    search_fields = ['invoice_number', 'title']
    ordering = ['-invoice_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return InvoiceListSerializer
        return InvoiceSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
```

### Documents Views (`backend/documents/views.py`)

```python
from rest_framework import viewsets, permissions, filters, parsers
from django_filters.rest_framework import DjangoFilterBackend
from .models import DocumentCategory, Document, RFI, Submittal, DailyLog
from .serializers import *

class DocumentCategoryViewSet(viewsets.ModelViewSet):
    queryset = DocumentCategory.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active', 'parent']
    search_fields = ['name']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'document_type', 'is_current', 'category']
    search_fields = ['title', 'description', 'tags']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return DocumentListSerializer
        return DocumentSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, uploaded_by=self.request.user)

class RFIViewSet(viewsets.ModelViewSet):
    queryset = RFI.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status', 'assigned_to']
    search_fields = ['rfi_number', 'subject']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return RFIListSerializer
        return RFISerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, submitted_by=self.request.user)

class SubmittalViewSet(viewsets.ModelViewSet):
    queryset = Submittal.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status']
    search_fields = ['submittal_number', 'title']
    ordering = ['-submit_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return SubmittalListSerializer
        return SubmittalSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, submitted_by=self.request.user)

class DailyLogViewSet(viewsets.ModelViewSet):
    queryset = DailyLog.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'weather']
    search_fields = ['work_performed']
    ordering = ['-log_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return DailyLogListSerializer
        return DailyLogSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, logged_by=self.request.user)
```

## Implementation Steps

1. Copy each ViewSet block above into the corresponding `views.py` file
2. The imports are already included at the top of each section
3. Save each file after pasting

## Next Steps

After implementing all ViewSets:
1. Set up URL routing
2. Test endpoints with Django REST Framework browsable API
3. Add Swagger documentation
