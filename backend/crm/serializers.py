from rest_framework import serializers
from .models import Client, Call, Project, Payment, Task, ColdCall, Product


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = '__all__'


class ProductSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    field_display = serializers.CharField(source='get_field_of_interest_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    profit_margin = serializers.FloatField(read_only=True)
    projects_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ['user']

    def get_projects_count(self, obj):
        return obj.projects.count()


class ColdCallSerializer(serializers.ModelSerializer):
    response_display = serializers.CharField(source='get_response_display', read_only=True)
    product_display = serializers.CharField(source='get_product_pitched_display', read_only=True)
    converted_to_client_name = serializers.CharField(
        source='converted_to_client.company_name', read_only=True
    )
    call_number = serializers.IntegerField(read_only=True)
    website = serializers.CharField(allow_blank=True, required=False, default='')

    class Meta:
        model = ColdCall
        fields = '__all__'
        read_only_fields = ['user', 'call_number']


class CallSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.company_name', read_only=True)
    outcome_display = serializers.CharField(source='get_outcome_display', read_only=True)

    class Meta:
        model = Call
        fields = '__all__'
        read_only_fields = ['user']


class ProjectSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.company_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_project_type_display', read_only=True)
    amount_paid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    amount_pending = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ['user']


class ClientSerializer(serializers.ModelSerializer):
    calls_count = serializers.SerializerMethodField()
    projects_count = serializers.SerializerMethodField()
    latest_call_outcome = serializers.SerializerMethodField()
    industry_display = serializers.CharField(source='get_industry_display', read_only=True)

    class Meta:
        model = Client
        fields = '__all__'
        read_only_fields = ['user']

    def get_calls_count(self, obj):
        return obj.calls.count()

    def get_projects_count(self, obj):
        return obj.projects.count()

    def get_latest_call_outcome(self, obj):
        last = obj.calls.first()
        return last.get_outcome_display() if last else None


class ClientDetailSerializer(ClientSerializer):
    calls = CallSerializer(many=True, read_only=True)
    projects = ProjectSerializer(many=True, read_only=True)

    class Meta(ClientSerializer.Meta):
        fields = '__all__'