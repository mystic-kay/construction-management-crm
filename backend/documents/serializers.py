from rest_framework import serializers
from .models import DocumentCategory, Document, RFI, Submittal, DailyLog


class DocumentCategorySerializer(serializers.ModelSerializer):
    """
    Serializer for DocumentCategory model
    """
    parent_name = serializers.CharField(source='parent.name', read_only=True)
    subcategory_count = serializers.SerializerMethodField()

    class Meta:
        model = DocumentCategory
        fields = [
            'id', 'name', 'description', 'parent', 'parent_name',
            'subcategory_count', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_subcategory_count(self, obj):
        return obj.subcategories.count()


class DocumentSerializer(serializers.ModelSerializer):
    """
    Serializer for Document model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.full_name', read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = [
            'id', 'project', 'project_name', 'project_number', 'category',
            'category_name', 'title', 'description', 'document_type',
            'file', 'file_url', 'file_size', 'file_type', 'version',
            'parent_document', 'uploaded_by', 'uploaded_by_name',
            'is_current', 'tags', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'file_size', 'file_type', 'uploaded_by', 'created_at', 'updated_at']

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None


class DocumentListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for document lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.full_name', read_only=True)

    class Meta:
        model = Document
        fields = [
            'id', 'project_name', 'title', 'document_type',
            'version', 'uploaded_by_name', 'is_current', 'created_at'
        ]


class RFISerializer(serializers.ModelSerializer):
    """
    Serializer for RFI model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    submitted_by_name = serializers.CharField(source='submitted_by.full_name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    responded_by_name = serializers.CharField(source='responded_by.full_name', read_only=True)
    related_task_title = serializers.CharField(source='related_task.title', read_only=True)
    attachments_detail = DocumentListSerializer(source='attachments', many=True, read_only=True)

    class Meta:
        model = RFI
        fields = [
            'id', 'project', 'project_name', 'project_number', 'rfi_number',
            'subject', 'question', 'response', 'status', 'submitted_by',
            'submitted_by_name', 'assigned_to', 'assigned_to_name',
            'responded_by', 'responded_by_name', 'due_date', 'response_date',
            'related_task', 'related_task_title', 'attachments', 'attachments_detail',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class RFIListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for RFI lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    submitted_by_name = serializers.CharField(source='submitted_by.full_name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)

    class Meta:
        model = RFI
        fields = [
            'id', 'project_name', 'rfi_number', 'subject', 'status',
            'submitted_by_name', 'assigned_to_name', 'due_date', 'created_at'
        ]


class SubmittalSerializer(serializers.ModelSerializer):
    """
    Serializer for Submittal model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    submitted_by_name = serializers.CharField(source='submitted_by.full_name', read_only=True)
    reviewed_by_name = serializers.CharField(source='reviewed_by.full_name', read_only=True)
    attachments_detail = DocumentListSerializer(source='attachments', many=True, read_only=True)

    class Meta:
        model = Submittal
        fields = [
            'id', 'project', 'project_name', 'project_number', 'submittal_number',
            'title', 'description', 'status', 'spec_section', 'submitted_by',
            'submitted_by_name', 'reviewed_by', 'reviewed_by_name',
            'submit_date', 'required_date', 'review_date', 'review_comments',
            'attachments', 'attachments_detail', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SubmittalListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for submittal lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    submitted_by_name = serializers.CharField(source='submitted_by.full_name', read_only=True)

    class Meta:
        model = Submittal
        fields = [
            'id', 'project_name', 'submittal_number', 'title', 'status',
            'submitted_by_name', 'submit_date', 'required_date'
        ]


class DailyLogSerializer(serializers.ModelSerializer):
    """
    Serializer for DailyLog model
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_number = serializers.CharField(source='project.project_number', read_only=True)
    logged_by_name = serializers.CharField(source='logged_by.full_name', read_only=True)
    photos_detail = DocumentListSerializer(source='photos', many=True, read_only=True)

    class Meta:
        model = DailyLog
        fields = [
            'id', 'project', 'project_name', 'project_number', 'log_date',
            'logged_by', 'logged_by_name', 'weather', 'temperature_high',
            'temperature_low', 'work_performed', 'materials_delivered',
            'equipment_used', 'workers_count', 'hours_worked', 'delays',
            'safety_incidents', 'notes', 'photos', 'photos_detail',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DailyLogListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for daily log lists
    """
    project_name = serializers.CharField(source='project.name', read_only=True)
    logged_by_name = serializers.CharField(source='logged_by.full_name', read_only=True)

    class Meta:
        model = DailyLog
        fields = [
            'id', 'project_name', 'log_date', 'weather', 'workers_count',
            'hours_worked', 'logged_by_name'
        ]
