from django.contrib import admin
from .models import DocumentCategory, Document, RFI, Submittal, DailyLog


@admin.register(DocumentCategory)
class DocumentCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name',)


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'project', 'document_type', 'version', 'uploaded_by', 'is_current', 'created_at')
    list_filter = ('document_type', 'is_current', 'project')
    search_fields = ('title', 'description', 'tags')
    date_hierarchy = 'created_at'


@admin.register(RFI)
class RFIAdmin(admin.ModelAdmin):
    list_display = ('rfi_number', 'project', 'subject', 'status', 'submitted_by', 'assigned_to', 'due_date')
    list_filter = ('status', 'project')
    search_fields = ('rfi_number', 'subject')
    date_hierarchy = 'created_at'


@admin.register(Submittal)
class SubmittalAdmin(admin.ModelAdmin):
    list_display = ('submittal_number', 'project', 'title', 'status', 'submit_date', 'required_date')
    list_filter = ('status', 'project')
    search_fields = ('submittal_number', 'title')
    date_hierarchy = 'submit_date'


@admin.register(DailyLog)
class DailyLogAdmin(admin.ModelAdmin):
    list_display = ('project', 'log_date', 'weather', 'workers_count', 'hours_worked', 'logged_by')
    list_filter = ('project', 'weather')
    search_fields = ('work_performed',)
    date_hierarchy = 'log_date'
