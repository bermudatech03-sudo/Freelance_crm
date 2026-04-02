from django.db import models
from django.contrib.auth.models import User


class Client(models.Model):
    INDUSTRY_CHOICES = [
        ('ecommerce', 'E-Commerce'),
        ('saas', 'SaaS'),
        ('healthcare', 'Healthcare'),
        ('finance', 'Finance'),
        ('education', 'Education'),
        ('logistics', 'Logistics'),
        ('retail', 'Retail'),
        ('other', 'Other'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='clients')
    company_name = models.CharField(max_length=200)
    contact_name = models.CharField(max_length=200)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    website = models.URLField(blank=True)
    industry = models.CharField(max_length=50, choices=INDUSTRY_CHOICES, default='other')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.company_name} - {self.contact_name}"

    class Meta:
        ordering = ['-created_at']


class Call(models.Model):
    OUTCOME_CHOICES = [
        ('no_answer', 'No Answer'),
        ('voicemail', 'Voicemail Left'),
        ('not_interested', 'Not Interested'),
        ('callback_requested', 'Callback Requested'),
        ('interested', 'Interested'),
        ('converted', 'Converted to Deal'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='calls')
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='calls')
    called_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=0)
    outcome = models.CharField(max_length=30, choices=OUTCOME_CHOICES)
    notes = models.TextField(blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Call with {self.client.company_name} on {self.called_at.date()}"

    class Meta:
        ordering = ['-called_at']


class Product(models.Model):
    CATEGORY_CHOICES = [
        ('website', 'Website'),
        ('ecommerce', 'E-Commerce Store'),
        ('crm', 'CRM System'),
        ('web_software', 'Web Software / SaaS'),
        ('mobile_app', 'Mobile App'),
        ('erp', 'ERP System'),
        ('pos', 'POS System'),
        ('booking', 'Booking / Scheduling System'),
        ('portfolio', 'Portfolio / Landing Page'),
        ('dashboard', 'Dashboard / Analytics'),
        ('api', 'API / Backend Service'),
        ('other', 'Other'),
    ]

    FIELD_CHOICES = [
        ('healthcare', 'Healthcare'),
        ('finance', 'Finance & Banking'),
        ('education', 'Education'),
        ('ecommerce', 'E-Commerce & Retail'),
        ('logistics', 'Logistics & Supply Chain'),
        ('real_estate', 'Real Estate'),
        ('hospitality', 'Hospitality & Travel'),
        ('manufacturing', 'Manufacturing'),
        ('legal', 'Legal & Compliance'),
        ('hr', 'HR & Recruitment'),
        ('marketing', 'Marketing & Advertising'),
        ('agriculture', 'Agriculture'),
        ('general', 'General / Any Industry'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('idea', 'Idea / Planning'),
        ('in_dev', 'In Development'),
        ('ready', 'Ready to Sell'),
        ('sold', 'Sold'),
        ('retired', 'Retired'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='products')
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='website')
    field_of_interest = models.CharField(max_length=30, choices=FIELD_CHOICES, default='general')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ready')
    description = models.TextField(blank=True)
    features = models.TextField(blank=True, help_text='Key features, one per line')
    tech_stack = models.CharField(max_length=300, blank=True)
    making_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    selling_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    minimum_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    demo_url = models.CharField(max_length=500, blank=True)
    repo_url = models.CharField(max_length=500, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    @property
    def profit_margin(self):
        if self.selling_price > 0:
            return round(((self.selling_price - self.making_cost) / self.selling_price) * 100, 1)
        return 0

    class Meta:
        ordering = ['-created_at']


class Project(models.Model):
    STATUS_CHOICES = [
        ('proposal', 'Proposal Sent'),
        ('negotiation', 'In Negotiation'),
        ('active', 'Active'),
        ('on_hold', 'On Hold'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    TYPE_CHOICES = [
        ('product_sale', 'Product Sale'),
        ('custom_dev', 'Custom Development'),
        ('maintenance', 'Maintenance & Support'),
        ('consulting', 'Consulting'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='projects')
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='projects')
    product = models.ForeignKey(
        Product, null=True, blank=True, on_delete=models.SET_NULL,
        related_name='projects', help_text='Link to a product from your catalogue'
    )
    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    project_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='custom_dev')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='proposal')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.client.company_name}"

    @property
    def amount_paid(self):
        return sum(p.amount for p in self.payments.filter(status='received'))

    @property
    def amount_pending(self):
        return self.total_amount - self.amount_paid

    class Meta:
        ordering = ['-created_at']


class Payment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('invoiced', 'Invoiced'),
        ('received', 'Received'),
        ('overdue', 'Overdue'),
    ]

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='payments')
    milestone = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    due_date = models.DateField(null=True, blank=True)
    received_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.milestone} - Rs.{self.amount}"

    class Meta:
        ordering = ['due_date']


class Task(models.Model):
    PRIORITY_CHOICES = [('low', 'Low'), ('medium', 'Medium'), ('high', 'High')]
    STATUS_CHOICES = [('todo', 'To Do'), ('in_progress', 'In Progress'), ('done', 'Done')]

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='todo')
    due_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['due_date', 'priority']


class ColdCall(models.Model):
    RESPONSE_CHOICES = [
        ('no_answer', 'No Answer'),
        ('voicemail', 'Voicemail Left'),
        ('gatekeeper', 'Blocked by Gatekeeper'),
        ('not_interested', 'Not Interested'),
        ('too_busy', 'Too Busy / Call Later'),
        ('callback', 'Requested Callback'),
        ('interested', 'Showed Interest'),
        ('demo_booked', 'Demo/Meeting Booked'),
        ('converted', 'Converted'),
    ]

    PRODUCT_TYPE_CHOICES = [
        ('product_sale', 'Ready Product'),
        ('custom_dev', 'Custom Development'),
        ('maintenance', 'Maintenance & Support'),
        ('consulting', 'Consulting'),
        ('other', 'Other'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='coldcalls')
    call_number = models.PositiveIntegerField(help_text='Sequential call number for the day')
    called_at = models.DateTimeField()
    company_name = models.CharField(max_length=200)
    contact_name = models.CharField(max_length=200, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    website = models.CharField(max_length=500, blank=True)
    product_pitched = models.CharField(max_length=50, choices=PRODUCT_TYPE_CHOICES, default='custom_dev')
    pitch_summary = models.TextField(blank=True)
    client_needs = models.TextField(blank=True)
    response = models.CharField(max_length=30, choices=RESPONSE_CHOICES, default='no_answer')
    objections = models.TextField(blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    follow_up_notes = models.TextField(blank=True)
    converted_to_client = models.ForeignKey(
        Client, null=True, blank=True, on_delete=models.SET_NULL,
        related_name='coldcall_source'
    )
    duration_minutes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"#{self.call_number} {self.company_name}"

    class Meta:
        ordering = ['-called_at']