from django.db import models
from core.models import BaseModel


class Company(BaseModel):
    """
    Company/Organization model
    """
    COMPANY_TYPES = (
        ('general_contractor', 'General Contractor'),
        ('subcontractor', 'Subcontractor'),
        ('supplier', 'Supplier'),
        ('client', 'Client'),
        ('consultant', 'Consultant'),
    )

    name = models.CharField(max_length=255)
    company_type = models.CharField(max_length=30, choices=COMPANY_TYPES)
    license_number = models.CharField(max_length=100, blank=True, null=True)
    tax_id = models.CharField(max_length=50, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    website = models.URLField(blank=True, null=True)

    # Address fields
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=50, blank=True, null=True)
    zip_code = models.CharField(max_length=20, blank=True, null=True)
    country = models.CharField(max_length=100, default='USA')

    # Business info
    logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'companies'
        verbose_name = 'Company'
        verbose_name_plural = 'Companies'
        ordering = ['name']

    def __str__(self):
        return self.name


class Team(BaseModel):
    """
    Team/Crew model for organizing workers
    """
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='teams')
    leader = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='led_teams')
    members = models.ManyToManyField('core.User', related_name='teams', blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'teams'
        verbose_name = 'Team'
        verbose_name_plural = 'Teams'
        ordering = ['name']

    def __str__(self):
        return f"{self.name} - {self.company.name}"


class Contact(BaseModel):
    """
    Contact model for clients, vendors, etc.
    """
    CONTACT_TYPES = (
        ('client', 'Client'),
        ('vendor', 'Vendor'),
        ('subcontractor', 'Subcontractor'),
        ('inspector', 'Inspector'),
        ('architect', 'Architect'),
        ('engineer', 'Engineer'),
        ('other', 'Other'),
    )

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    mobile = models.CharField(max_length=20, blank=True, null=True)
    contact_type = models.CharField(max_length=20, choices=CONTACT_TYPES)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='contacts')
    position = models.CharField(max_length=100, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'contacts'
        verbose_name = 'Contact'
        verbose_name_plural = 'Contacts'
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.company.name}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
