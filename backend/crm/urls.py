from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ClientViewSet, CallViewSet, ProjectViewSet, PaymentViewSet,
    TaskViewSet, DashboardView, ColdCallViewSet, ProductViewSet
)

router = DefaultRouter()
router.register(r'clients', ClientViewSet, basename='client')
router.register(r'calls', CallViewSet, basename='call')
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'coldcalls', ColdCallViewSet, basename='coldcall')
router.register(r'products', ProductViewSet, basename='product')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
]