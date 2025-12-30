from django.db import models
from core.models import BaseModel
import os


class DocumentCategory(BaseModel):
    """
    Categories for organizing documents
    """
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='subcategories')
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'document_categories'
        verbose_name = 'Document Category'
        verbose_name_plural = 'Document Categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class Document(BaseModel):
    """
    Document management for construction projects
    """
    DOCUMENT_TYPES = (
        ('drawing', 'Drawing'),
        ('specification', 'Specification'),
        ('contract', 'Contract'),
        ('permit', 'Permit'),
        ('photo', 'Photo'),
        ('rfi', 'RFI'),
        ('submittal', 'Submittal'),
        ('change_order', 'Change Order'),
        ('inspection', 'Inspection Report'),
        ('safety', 'Safety Document'),
        ('other', 'Other'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='documents')
    category = models.ForeignKey(DocumentCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents')

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='documents/%Y/%m/%d/')
    file_size = models.BigIntegerField(blank=True, null=True)
    file_type = models.CharField(max_length=50, blank=True, null=True)

    # Versioning
    version = models.CharField(max_length=20, default='1.0')
    parent_document = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='revisions')

    # Metadata
    uploaded_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='uploaded_documents')
    is_current = models.BooleanField(default=True)
    tags = models.CharField(max_length=255, blank=True, null=True)

    class Meta:
        db_table = 'documents'
        verbose_name = 'Document'
        verbose_name_plural = 'Documents'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['project', 'document_type']),
            models.Index(fields=['is_current']),
        ]

    def __str__(self):
        return f"{self.title} - {self.project.project_number}"

    def save(self, *args, **kwargs):
        if self.file:
            self.file_size = self.file.size
            self.file_type = os.path.splitext(self.file.name)[1]
        super().save(*args, **kwargs)


class RFI(BaseModel):
    """
    Request for Information (RFI)
    """
    RFI_STATUS = (
        ('open', 'Open'),
        ('in_review', 'In Review'),
        ('answered', 'Answered'),
        ('closed', 'Closed'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='rfis')
    rfi_number = models.CharField(max_length=50)
    subject = models.CharField(max_length=255)
    question = models.TextField()
    response = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=RFI_STATUS, default='open')

    # Parties involved
    submitted_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='submitted_rfis')
    assigned_to = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='assigned_rfis')
    responded_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='responded_rfis')

    # Dates
    due_date = models.DateField(blank=True, null=True)
    response_date = models.DateField(blank=True, null=True)

    # Associated items
    related_task = models.ForeignKey('projects.Task', on_delete=models.SET_NULL, null=True, blank=True, related_name='rfis')
    attachments = models.ManyToManyField(Document, blank=True, related_name='rfis')

    class Meta:
        db_table = 'rfis'
        verbose_name = 'RFI'
        verbose_name_plural = 'RFIs'
        ordering = ['project', '-created_at']
        unique_together = ['project', 'rfi_number']

    def __str__(self):
        return f"{self.project.project_number} - RFI{self.rfi_number}"


class Submittal(BaseModel):
    """
    Submittals for material/equipment approval
    """
    SUBMITTAL_STATUS = (
        ('pending', 'Pending'),
        ('in_review', 'In Review'),
        ('approved', 'Approved'),
        ('approved_as_noted', 'Approved as Noted'),
        ('rejected', 'Rejected'),
        ('resubmit', 'Resubmit Required'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='submittals')
    submittal_number = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=SUBMITTAL_STATUS, default='pending')

    # Specification reference
    spec_section = models.CharField(max_length=50, blank=True, null=True)

    # Parties
    submitted_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='submitted_submittals')
    reviewed_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_submittals')

    # Dates
    submit_date = models.DateField()
    required_date = models.DateField()
    review_date = models.DateField(blank=True, null=True)

    # Review
    review_comments = models.TextField(blank=True, null=True)
    attachments = models.ManyToManyField(Document, blank=True, related_name='submittals')

    class Meta:
        db_table = 'submittals'
        verbose_name = 'Submittal'
        verbose_name_plural = 'Submittals'
        ordering = ['project', '-submit_date']
        unique_together = ['project', 'submittal_number']

    def __str__(self):
        return f"{self.project.project_number} - Submittal {self.submittal_number}"


class DailyLog(BaseModel):
    """
    Daily construction logs
    """
    WEATHER_CONDITIONS = (
        ('sunny', 'Sunny'),
        ('cloudy', 'Cloudy'),
        ('rainy', 'Rainy'),
        ('snowy', 'Snowy'),
        ('windy', 'Windy'),
    )

    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='daily_logs')
    log_date = models.DateField()
    logged_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='created_logs')

    # Weather
    weather = models.CharField(max_length=20, choices=WEATHER_CONDITIONS, blank=True, null=True)
    temperature_high = models.IntegerField(blank=True, null=True)
    temperature_low = models.IntegerField(blank=True, null=True)

    # Work performed
    work_performed = models.TextField()
    materials_delivered = models.TextField(blank=True, null=True)
    equipment_used = models.TextField(blank=True, null=True)

    # Labor
    workers_count = models.IntegerField(default=0)
    hours_worked = models.DecimalField(max_digits=6, decimal_places=2, default=0)

    # Issues
    delays = models.TextField(blank=True, null=True)
    safety_incidents = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)

    # Photos
    photos = models.ManyToManyField(Document, blank=True, related_name='daily_logs')

    class Meta:
        db_table = 'daily_logs'
        verbose_name = 'Daily Log'
        verbose_name_plural = 'Daily Logs'
        ordering = ['project', '-log_date']
        unique_together = ['project', 'log_date']

    def __str__(self):
        return f"{self.project.project_number} - {self.log_date}"
