from django.contrib import admin
from .models import Project, Task, Milestone


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('project_number', 'name', 'status', 'project_type', 'client', 'project_manager', 'completion_percentage')
    list_filter = ('status', 'project_type', 'is_active')
    search_fields = ('name', 'project_number', 'address')
    filter_horizontal = ('team_members',)
    date_hierarchy = 'start_date'


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'project', 'status', 'priority', 'assigned_to', 'due_date', 'completion_percentage')
    list_filter = ('status', 'priority', 'project')
    search_fields = ('title', 'description')
    date_hierarchy = 'due_date'


@admin.register(Milestone)
class MilestoneAdmin(admin.ModelAdmin):
    list_display = ('name', 'project', 'due_date', 'is_completed', 'order')
    list_filter = ('is_completed', 'project')
    search_fields = ('name', 'description')
