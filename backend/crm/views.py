from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta
from .models import Client, Call, Project, Payment, Task, ColdCall, Product
from .serializers import (
    ClientSerializer, ClientDetailSerializer,
    CallSerializer, ProjectSerializer, PaymentSerializer, TaskSerializer,
    ColdCallSerializer, ProductSerializer
)


class ClientViewSet(viewsets.ModelViewSet):
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ClientDetailSerializer
        return ClientSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        qs = Client.objects.filter(user=self.request.user)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(company_name__icontains=search) |
                Q(contact_name__icontains=search) |
                Q(email__icontains=search)
            )
        return qs


class CallViewSet(viewsets.ModelViewSet):
    serializer_class = CallSerializer

    def get_queryset(self):
        qs = Call.objects.filter(user=self.request.user).select_related('client')
        client_id = self.request.query_params.get('client')
        if client_id:
            qs = qs.filter(client_id=client_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.filter(user=self.request.user)
        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        field = self.request.query_params.get('field')
        prod_status = self.request.query_params.get('status')
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(tech_stack__icontains=search)
            )
        if category:
            qs = qs.filter(category=category)
        if field:
            qs = qs.filter(field_of_interest=field)
        if prod_status:
            qs = qs.filter(status=prod_status)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        qs = Project.objects.filter(user=self.request.user).select_related('client')
        client_id = self.request.query_params.get('client')
        status_filter = self.request.query_params.get('status')
        if client_id:
            qs = qs.filter(client_id=client_id)
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        qs = Payment.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        qs = Task.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs


class ColdCallViewSet(viewsets.ModelViewSet):
    serializer_class = ColdCallSerializer

    def get_queryset(self):
        qs = ColdCall.objects.filter(user=self.request.user)
        search = self.request.query_params.get('search')
        response_filter = self.request.query_params.get('response')
        date_filter = self.request.query_params.get('date')
        if search:
            qs = qs.filter(
                Q(company_name__icontains=search) |
                Q(contact_name__icontains=search) |
                Q(client_needs__icontains=search)
            )
        if response_filter:
            qs = qs.filter(response=response_filter)
        if date_filter:
            qs = qs.filter(called_at__date=date_filter)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("ColdCall validation errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def perform_create(self, serializer):
        today = timezone.now().date()
        count = ColdCall.objects.filter(
            user=self.request.user, called_at__date=today
        ).count()
        serializer.save(user=self.request.user, call_number=count + 1)


class DashboardView(APIView):
    def get(self, request):
        user = request.user
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)

        clients = Client.objects.filter(user=user)
        calls = Call.objects.filter(user=user)
        projects = Project.objects.filter(user=user)
        payments = Payment.objects.filter(project__user=user)

        total_earned = payments.filter(status='received').aggregate(s=Sum('amount'))['s'] or 0
        total_pending = payments.filter(status__in=['pending', 'invoiced']).aggregate(s=Sum('amount'))['s'] or 0

        call_outcomes = list(
            calls.values('outcome').annotate(count=Count('id')).order_by('-count')
        )

        upcoming_followups = list(
            calls.filter(follow_up_date__gte=today, follow_up_date__lte=today + timedelta(days=7))
            .select_related('client')
            .values('id', 'client__company_name', 'follow_up_date', 'notes')[:5]
        )

        overdue_payments = list(
            payments.filter(status__in=['pending', 'invoiced'], due_date__lt=today)
            .select_related('project__client')
            .values('id', 'milestone', 'amount', 'due_date', 'project__title', 'project__client__company_name')[:5]
        )

        active_projects = projects.filter(status='active').count()

        return Response({
            'summary': {
                'total_clients': clients.count(),
                'total_calls': calls.count(),
                'calls_this_week': calls.filter(called_at__date__gte=week_ago).count(),
                'calls_this_month': calls.filter(called_at__date__gte=month_ago).count(),
                'active_projects': active_projects,
                'total_projects': projects.count(),
                'total_earned': float(total_earned),
                'total_pending': float(total_pending),
                'interested_leads': clients.filter(calls__outcome='interested').distinct().count(),
            },
            'call_outcomes': call_outcomes,
            'upcoming_followups': upcoming_followups,
            'overdue_payments': overdue_payments,
            'recent_calls': CallSerializer(
                calls.select_related('client')[:5], many=True
            ).data,
        })