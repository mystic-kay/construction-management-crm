from django.contrib import admin
from .models import CostCode, Budget, BudgetItem, ChangeOrder, Invoice


@admin.register(CostCode)
class CostCodeAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'parent', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('code', 'name')


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ('project', 'total_budget', 'contingency_percentage')
    search_fields = ('project__name', 'project__project_number')


@admin.register(BudgetItem)
class BudgetItemAdmin(admin.ModelAdmin):
    list_display = ('description', 'budget', 'cost_code', 'estimated_cost', 'actual_cost')
    list_filter = ('cost_code',)
    search_fields = ('description',)


@admin.register(ChangeOrder)
class ChangeOrderAdmin(admin.ModelAdmin):
    list_display = ('change_order_number', 'project', 'title', 'status', 'estimated_cost', 'requested_by')
    list_filter = ('status', 'project')
    search_fields = ('change_order_number', 'title')


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('invoice_number', 'project', 'status', 'total_amount', 'invoice_date', 'due_date')
    list_filter = ('status',)
    search_fields = ('invoice_number', 'title')
    date_hierarchy = 'invoice_date'
