from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DocumentCategoryViewSet, DocumentViewSet,
    RFIViewSet, SubmittalViewSet, DailyLogViewSet
)

router = DefaultRouter()
router.register(r'document-categories', DocumentCategoryViewSet, basename='documentcategory')
router.register(r'documents', DocumentViewSet, basename='document')
router.register(r'rfis', RFIViewSet, basename='rfi')
router.register(r'submittals', SubmittalViewSet, basename='submittal')
router.register(r'daily-logs', DailyLogViewSet, basename='dailylog')

urlpatterns = [
    path('', include(router.urls)),
]
