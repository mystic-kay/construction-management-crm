from rest_framework import serializers
from .models import Company, Team, Contact
from core.serializers import UserSerializer


class CompanySerializer(serializers.ModelSerializer):
    """
    Serializer for Company model
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)

    class Meta:
        model = Company
        fields = [
            'id', 'name', 'company_type', 'license_number', 'tax_id',
            'phone', 'email', 'website', 'address', 'city', 'state',
            'zip_code', 'country', 'logo', 'is_active', 'notes',
            'created_at', 'updated_at', 'created_by', 'created_by_name'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by']


class CompanyListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for company lists
    """
    class Meta:
        model = Company
        fields = ['id', 'name', 'company_type', 'city', 'state', 'is_active']


class TeamSerializer(serializers.ModelSerializer):
    """
    Serializer for Team model
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    leader_name = serializers.CharField(source='leader.full_name', read_only=True)
    members_detail = UserSerializer(source='members', many=True, read_only=True)
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = [
            'id', 'name', 'description', 'company', 'company_name',
            'leader', 'leader_name', 'members', 'members_detail', 'member_count',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_member_count(self, obj):
        return obj.members.count()


class TeamListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for team lists
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    leader_name = serializers.CharField(source='leader.full_name', read_only=True)
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = ['id', 'name', 'company_name', 'leader_name', 'member_count', 'is_active']

    def get_member_count(self, obj):
        return obj.members.count()


class ContactSerializer(serializers.ModelSerializer):
    """
    Serializer for Contact model
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Contact
        fields = [
            'id', 'first_name', 'last_name', 'full_name', 'email',
            'phone', 'mobile', 'contact_type', 'company', 'company_name',
            'position', 'notes', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ContactListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for contact lists
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Contact
        fields = ['id', 'full_name', 'email', 'phone', 'contact_type', 'company_name', 'is_active']
