from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import CostCode, Budget, BudgetItem, ChangeOrder, Invoice
from .serializers import (
    CostCodeSerializer,
    BudgetSerializer, BudgetListSerializer,
    BudgetItemSerializer,
    ChangeOrderSerializer, ChangeOrderListSerializer,
    InvoiceSerializer, InvoiceListSerializer
)


class CostCodeViewSet(viewsets.ModelViewSet):
    """ViewSet for CostCode model"""
    queryset = CostCode.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active', 'parent']
    search_fields = ['code', 'name']
    ordering = ['code']
    serializer_class = CostCodeSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class BudgetViewSet(viewsets.ModelViewSet):
    """ViewSet for Budget model"""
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
    """ViewSet for BudgetItem model"""
    queryset = BudgetItem.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['budget', 'cost_code']
    search_fields = ['description']
    serializer_class = BudgetItemSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ChangeOrderViewSet(viewsets.ModelViewSet):
    """ViewSet for ChangeOrder model"""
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
    """ViewSet for Invoice model"""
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
