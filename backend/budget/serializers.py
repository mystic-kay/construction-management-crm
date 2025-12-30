from rest_framework import serializers
from .models import CostCode, Budget, BudgetItem, ChangeOrder, Invoice


class CostCodeSerializer(serializers.ModelSerializer):
    """
    Serializer for CostCode model
    """
    parent_code = serializers.CharField(source='parent.code', read_only=True)
    children_count = serializers.SerializerMethodField()

    class Meta:
        model = CostCode
        fields = [
            'id', 'code', 'name', 'description', 'parent', 'parent_code',
            'children_count', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_children_count(self, obj):
        return obj.children.count()


class BudgetItemSerializer(serializers.ModelSerializer):
    """
    Serializer for BudgetItem model
    """
    cost_code_name = serializers.CharField(source='cost_code.name', read_only=True)
    cost_code_code = serializers.CharField(source='cost_code.code', read_only=True)
    variance = serializers.ReadOnlyField()

    class Meta:
        model = BudgetItem
        fields = [
            'id', 'budget', 'cost_code', 'cost_code_code', 'cost_code_name',
            'description', 'quantity', 'unit', 'unit_cost', 'estimated_cost',
            'actual_cost', 'variance', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class BudgetSerializer(serializers.ModelSerializer):
    """
    Serializer for Budget model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    items = BudgetItemSerializer(many=True, read_only=True)
    total_spent = serializers.ReadOnlyField()
    remaining_budget = serializers.ReadOnlyField()
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = [
            'id', 'project', 'project_name', 'project_number', 'total_budget',
            'contingency_percentage', 'total_spent', 'remaining_budget',
            'notes', 'items', 'item_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_item_count(self, obj):
        return obj.items.count()


class BudgetListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for budget lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    total_spent = serializers.ReadOnlyField()
    remaining_budget = serializers.ReadOnlyField()

    class Meta:
        model = Budget
        fields = [
            'id', 'project', 'project_name', 'total_budget',
            'total_spent', 'remaining_budget', 'contingency_percentage'
        ]


class ChangeOrderSerializer(serializers.ModelSerializer):
    """
    Serializer for ChangeOrder model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    requested_by_name = serializers.CharField(source='requested_by.full_name', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.full_name', read_only=True)

    class Meta:
        model = ChangeOrder
        fields = [
            'id', 'project', 'project_name', 'project_number', 'change_order_number',
            'title', 'description', 'reason', 'status', 'estimated_cost', 'actual_cost',
            'additional_days', 'requested_by', 'requested_by_name',
            'approved_by', 'approved_by_name', 'approval_date',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ChangeOrderListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for change order lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    requested_by_name = serializers.CharField(source='requested_by.full_name', read_only=True)

    class Meta:
        model = ChangeOrder
        fields = [
            'id', 'project_name', 'change_order_number', 'title',
            'status', 'estimated_cost', 'requested_by_name', 'created_at'
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    """
    Serializer for Invoice model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    billed_to_name = serializers.CharField(source='billed_to.name', read_only=True)
    billed_by_name = serializers.CharField(source='billed_by.name', read_only=True)
    balance_due = serializers.ReadOnlyField()

    class Meta:
        model = Invoice
        fields = [
            'id', 'project', 'project_name', 'project_number', 'invoice_number',
            'title', 'status', 'subtotal', 'tax_rate', 'tax_amount', 'total_amount',
            'amount_paid', 'balance_due', 'invoice_date', 'due_date', 'paid_date',
            'billed_to', 'billed_to_name', 'billed_by', 'billed_by_name',
            'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class InvoiceListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for invoice lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    billed_to_name = serializers.CharField(source='billed_to.name', read_only=True)
    balance_due = serializers.ReadOnlyField()

    class Meta:
        model = Invoice
        fields = [
            'id', 'invoice_number', 'project_name', 'billed_to_name',
            'status', 'total_amount', 'balance_due', 'invoice_date', 'due_date'
        ]
