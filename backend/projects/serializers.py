from rest_framework import serializers
from .models import Project, Task, Milestone
from teams.serializers import CompanyListSerializer
from core.serializers import UserSerializer


class MilestoneSerializer(serializers.ModelSerializer):
    """
    Serializer for Milestone model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)

    class Meta:
        model = Milestone
        fields = [
            'id', 'project', 'project_name', 'name', 'description',
            'due_date', 'completion_date', 'is_completed', 'order',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TaskSerializer(serializers.ModelSerializer):
    """
    Serializer for Task model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    assigned_team_name = serializers.CharField(source='assigned_team.name', read_only=True)
    parent_task_title = serializers.CharField(source='parent_task.title', read_only=True)
    subtask_count = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'project', 'project_name', 'project_number', 'parent_task',
            'parent_task_title', 'title', 'description', 'status', 'priority',
            'assigned_to', 'assigned_to_name', 'assigned_team', 'assigned_team_name',
            'start_date', 'due_date', 'estimated_hours', 'actual_hours',
            'completion_percentage', 'dependencies', 'subtask_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_subtask_count(self, obj):
        return obj.subtasks.count()


class TaskListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for task lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)

    class Meta:
        model = Task
        fields = [
            'id', 'project', 'project_name', 'title', 'status', 'priority',
            'assigned_to_name', 'due_date', 'completion_percentage'
        ]


class ProjectSerializer(serializers.ModelSerializer):
    """
    Serializer for Project model
    """
    client_name = serializers.CharField(source='client.name', read_only=True)
    contractor_name = serializers.CharField(source='general_contractor.name', read_only=True)
    project_manager_name = serializers.CharField(source='project_manager.full_name', read_only=True)
    team_members_detail = UserSerializer(source='team_members', many=True, read_only=True)

    # Nested data
    milestones = MilestoneSerializer(many=True, read_only=True)
    task_count = serializers.SerializerMethodField()
    milestone_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'name', 'project_number', 'description', 'project_type', 'status',
            'client', 'client_name', 'general_contractor', 'contractor_name',
            'project_manager', 'project_manager_name', 'team_members', 'team_members_detail',
            'address', 'city', 'state', 'zip_code', 'latitude', 'longitude',
            'start_date', 'estimated_end_date', 'actual_end_date',
            'total_budget', 'completion_percentage', 'is_active', 'notes',
            'milestones', 'task_count', 'milestone_count',
            'created_at', 'updated_at', 'created_by'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by']

    def get_task_count(self, obj):
        return obj.tasks.count()

    def get_milestone_count(self, obj):
        return obj.milestones.count()


class ProjectListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for project lists
    """
    client_name = serializers.CharField(source='client.name', read_only=True)
    project_manager_name = serializers.CharField(source='project_manager.full_name', read_only=True)
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'project_number', 'name', 'project_type', 'status',
            'client_name', 'project_manager_name', 'completion_percentage',
            'start_date', 'estimated_end_date', 'task_count', 'is_active'
        ]

    def get_task_count(self, obj):
        return obj.tasks.count()


class ProjectCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating/updating projects
    """
    class Meta:
        model = Project
        fields = [
            'name', 'project_number', 'description', 'project_type', 'status',
            'client', 'general_contractor', 'project_manager', 'team_members',
            'address', 'city', 'state', 'zip_code', 'latitude', 'longitude',
            'start_date', 'estimated_end_date', 'actual_end_date',
            'total_budget', 'completion_percentage', 'is_active', 'notes'
        ]
