from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CompanyViewSet, TeamViewSet, ContactViewSet

router = DefaultRouter()
router.register(r'companies', CompanyViewSet, basename='company')
router.register(r'teams', TeamViewSet, basename='team')
router.register(r'contacts', ContactViewSet, basename='contact')

urlpatterns = [
    path('', include(router.urls)),
]
