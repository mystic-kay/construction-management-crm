from django.db import models
from core.models import BaseModel


class CostCode(BaseModel):
    """
    Cost codes for budget tracking (CSI MasterFormat compatible)
    """
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='children')
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'cost_codes'
        verbose_name = 'Cost Code'
        verbose_name_plural = 'Cost Codes'
        ordering = ['code']

    def __str__(self):
        return f"{self.code} - {self.name}"


class Budget(BaseModel):
    """
    Budget for a project
    """
    project = models.OneToOneField('projects.Project', on_delete=models.CASCADE, related_name='budget')
    total_budget = models.DecimalField(max_digits=15, decimal_places=2)
    contingency_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=10.00)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'budgets'
        verbose_name = 'Budget'
        verbose_name_plural = 'Budgets'

    def __str__(self):
        return f"Budget for {self.project.name}"

    @property
    def total_spent(self):
        return sum(item.actual_cost or 0 for item in self.items.all())

    @property
    def remaining_budget(self):
        return self.total_budget - self.total_spent


class BudgetItem(BaseModel):
    """
    Individual budget line items
    """
    budget = models.ForeignKey(Budget, on_delete=models.CASCADE, related_name='items')
    cost_code = models.ForeignKey(CostCode, on_delete=models.PROTECT, related_name='budget_items')
    description = models.CharField(max_length=255)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50)
    unit_cost = models.DecimalField(max_digits=12, decimal_places=2)
    estimated_cost = models.DecimalField(max_digits=15, decimal_places=2)
    actual_cost = models.DecimalField(max_digits=15, decimal_places=2, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'budget_items'
        verbose_name = 'Budget Item'
        verbose_name_plural = 'Budget Items'
        ordering = ['budget', 'cost_code']

    def __str__(self):
        return f"{self.cost_code.code} - {self.description}"

    @property
    def variance(self):
        if self.actual_cost:
            return self.actual_cost - self.estimated_cost
        return 0


class ChangeOrder(BaseModel):
    """
    Change orders for project scope changes
    """
    CHANGE_ORDER_STATUS = (
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('completed', 'Completed'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='change_orders')
    change_order_number = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    description = models.TextField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=CHANGE_ORDER_STATUS, default='draft')

    # Financial impact
    estimated_cost = models.DecimalField(max_digits=15, decimal_places=2)
    actual_cost = models.DecimalField(max_digits=15, decimal_places=2, blank=True, null=True)

    # Time impact
    additional_days = models.IntegerField(default=0)

    # Approval
    requested_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='requested_change_orders')
    approved_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_change_orders')
    approval_date = models.DateField(blank=True, null=True)

    class Meta:
        db_table = 'change_orders'
        verbose_name = 'Change Order'
        verbose_name_plural = 'Change Orders'
        ordering = ['project', '-created_at']
        unique_together = ['project', 'change_order_number']

    def __str__(self):
        return f"{self.project.project_number} - CO{self.change_order_number}"


class Invoice(BaseModel):
    """
    Invoices for project billing
    """
    INVOICE_STATUS = (
        ('draft', 'Draft'),
        ('sent', 'Sent'),
        ('paid', 'Paid'),
        ('overdue', 'Overdue'),
        ('cancelled', 'Cancelled'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='invoices')
    invoice_number = models.CharField(max_length=50, unique=True)
    title = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=INVOICE_STATUS, default='draft')

    # Amounts
    subtotal = models.DecimalField(max_digits=15, decimal_places=2)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=15, decimal_places=2)
    total_amount = models.DecimalField(max_digits=15, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    # Dates
    invoice_date = models.DateField()
    due_date = models.DateField()
    paid_date = models.DateField(blank=True, null=True)

    # Recipients
    billed_to = models.ForeignKey('teams.Company', on_delete=models.PROTECT, related_name='received_invoices')
    billed_by = models.ForeignKey('teams.Company', on_delete=models.PROTECT, related_name='sent_invoices')

    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'invoices'
        verbose_name = 'Invoice'
        verbose_name_plural = 'Invoices'
        ordering = ['-invoice_date']

    def __str__(self):
        return f"Invoice {self.invoice_number} - {self.project.name}"

    @property
    def balance_due(self):
        return self.total_amount - self.amount_paid
