from django.contrib import admin
from .models import Company, Team, Contact


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_type', 'city', 'state', 'is_active')
    list_filter = ('company_type', 'is_active', 'state')
    search_fields = ('name', 'email', 'license_number')


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('name', 'company', 'leader', 'is_active')
    list_filter = ('company', 'is_active')
    search_fields = ('name', 'description')
    filter_horizontal = ('members',)


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'contact_type', 'company', 'email', 'phone', 'is_active')
    list_filter = ('contact_type', 'company', 'is_active')
    search_fields = ('first_name', 'last_name', 'email', 'phone')
