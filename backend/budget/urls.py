from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CostCodeViewSet, BudgetViewSet, BudgetItemViewSet,
    ChangeOrderViewSet, InvoiceViewSet
)

router = DefaultRouter()
router.register(r'cost-codes', CostCodeViewSet, basename='costcode')
router.register(r'budgets', BudgetViewSet, basename='budget')
router.register(r'budget-items', BudgetItemViewSet, basename='budgetitem')
router.register(r'change-orders', ChangeOrderViewSet, basename='changeorder')
router.register(r'invoices', InvoiceViewSet, basename='invoice')

urlpatterns = [
    path('', include(router.urls)),
]
