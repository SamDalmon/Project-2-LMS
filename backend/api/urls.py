from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    CourseDetailView,
    CourseListCreateView,
    EnrolledCoursesView,
    EnrollmentActionViewSet,
)

app_name = "api"

router = DefaultRouter()

router.register(r"courses", EnrollmentActionViewSet, basename="enrollment-actions")
router.register(r"courses", CourseListCreateView, basename="course-list-create")

##path('courses', CourseListCreateView.as_view(), name='course-list-create'),

urlpatterns = [
    path("courses/<int:pk>", CourseDetailView.as_view(), name="course-detail"),
    path("me/courses", EnrolledCoursesView.as_view(), name="user-courses"),
    path("", include(router.urls)),
]
