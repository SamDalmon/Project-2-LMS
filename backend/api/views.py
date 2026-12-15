from django.db.models import Exists, OuterRef
from django.shortcuts import get_object_or_404
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from users.permissions import (
    CanCreateCourses,
    CanDeleteCourses,
    CanEditCourses,
    CanSelfEnroll,
    CanSelfUnEnroll,
    IsActive,
)

from .models import Course, CourseEnrollment
from .serializers import (
    CourseEnrollmentSerializer,
    CourseSerializer,
)


# Course Views
class CourseListCreateView(
    mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet
):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    base_permissions = [IsAuthenticated]

    action_permissions = {
        "POST": [CanCreateCourses, IsActive],
    }

    def get_permissions(self):
        permissions = list(self.base_permissions)

        extra_permissions = self.action_permissions.get(self.request.method)
        if extra_permissions is not None:
            permissions += extra_permissions

        return [permission() for permission in permissions]

    def get_queryset(self):
        return Course.objects.annotate(
            is_enrolled=Exists(
                CourseEnrollment.objects.filter(
                    course_id=OuterRef("pk"), user_id=self.request.user.id
                )
            )
        )


class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    base_permissions = [IsAuthenticated, IsActive]

    action_permissions = {
        "PUT": CanEditCourses,
        "PATCH": CanEditCourses,
        "DELETE": CanDeleteCourses,
    }

    def get_permissions(self):
        permissions = list(self.base_permissions)

        extra_permissions = self.action_permissions.get(self.request.method)
        if extra_permissions is not None:
            permissions.append(extra_permissions)

        return [permission() for permission in permissions]


class EnrollmentActionViewSet(viewsets.GenericViewSet):
    queryset = CourseEnrollment.objects.all()
    serializer_class = CourseEnrollmentSerializer
    base_permissions = [IsAuthenticated, IsActive]

    action_permissions = {
        "POST": CanSelfEnroll,
        "DELETE": CanSelfUnEnroll,
    }

    def get_permissions(self):
        permissions = list(self.base_permissions)

        extra_permissions = self.action_permissions.get(self.request.method)
        if extra_permissions is not None:
            permissions.append(extra_permissions)

        return [permission() for permission in permissions]

    @action(
        detail=True,
        methods=["post"],
    )
    def enroll(self, request, pk=None):
        course = get_object_or_404(Course, pk=pk)
        student = request.user

        enrollment, created = CourseEnrollment.objects.get_or_create(
            user_id=student, course_id=course
        )

        if not created:
            return Response(
                {"detail": "You are already enrolled in this course"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"detail": "Successfully enrolled in the course"},
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["delete"],
    )
    def unenroll(self, request, pk=None):
        course = get_object_or_404(Course, pk=pk)
        student = request.user

        enrollment = CourseEnrollment.objects.filter(user_id=student, course_id=course)

        if enrollment.exists():
            enrollment.delete()
            return Response(
                {"detail": "Successfully unenrolled from the course."},
                status=status.HTTP_204_NO_CONTENT,
            )

        return Response(
            {"detail": "Enrollment record not found."}, status=status.HTTP_404_NOT_FOUND
        )


class EnrolledCoursesView(generics.ListAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsAuthenticated, IsActive]

    def get_queryset(self):
        user = self.request.user

        return Course.objects.filter(courseenrollment__user_id=user)
