from rest_framework import viewsets, permissions, filters, parsers
from django_filters.rest_framework import DjangoFilterBackend
from .models import DocumentCategory, Document, RFI, Submittal, DailyLog
from .serializers import (
    DocumentCategorySerializer,
    DocumentSerializer, DocumentListSerializer,
    RFISerializer, RFIListSerializer,
    SubmittalSerializer, SubmittalListSerializer,
    DailyLogSerializer, DailyLogListSerializer
)


class DocumentCategoryViewSet(viewsets.ModelViewSet):
    """ViewSet for DocumentCategory model"""
    queryset = DocumentCategory.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active', 'parent']
    search_fields = ['name']
    serializer_class = DocumentCategorySerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DocumentViewSet(viewsets.ModelViewSet):
    """ViewSet for Document model"""
    queryset = Document.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'document_type', 'is_current', 'category']
    search_fields = ['title', 'description', 'tags']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return DocumentListSerializer
        return DocumentSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, uploaded_by=self.request.user)


class RFIViewSet(viewsets.ModelViewSet):
    """ViewSet for RFI model"""
    queryset = RFI.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status', 'assigned_to']
    search_fields = ['rfi_number', 'subject']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return RFIListSerializer
        return RFISerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, submitted_by=self.request.user)


class SubmittalViewSet(viewsets.ModelViewSet):
    """ViewSet for Submittal model"""
    queryset = Submittal.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'status']
    search_fields = ['submittal_number', 'title']
    ordering = ['-submit_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return SubmittalListSerializer
        return SubmittalSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, submitted_by=self.request.user)


class DailyLogViewSet(viewsets.ModelViewSet):
    """ViewSet for DailyLog model"""
    queryset = DailyLog.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['project', 'weather']
    search_fields = ['work_performed']
    ordering = ['-log_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return DailyLogListSerializer
        return DailyLogSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, logged_by=self.request.user)
