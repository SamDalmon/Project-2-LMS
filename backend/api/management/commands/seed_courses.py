from django.core.management.base import BaseCommand
from django.db import transaction

from ...models import Course

SEED_COURSES = [
    {
        "title": "Software Development Fundamentals",
        "description": (
            "Learn how professional software gets built: version control with Git, "
            "writing clean and readable code, debugging, unit testing, and working "
            "in an agile team. You'll finish by shipping a small command-line app "
            "from first commit to code review."
        ),
    },
    {
        "title": "Building Full-Stack Web Apps with Django and React",
        "description": (
            "Design and build a complete web application. Create a REST API with "
            "Django and Django REST Framework, build a React front end that talks "
            "to it, handle authentication and permissions, and deploy the finished "
            "app to the cloud."
        ),
    },
    {
        "title": "Calculus I: Limits and Derivatives",
        "description": (
            "Build intuition for change. Start with limits and continuity, then "
            "learn to differentiate with the product, quotient, and chain rules. "
            "Apply derivatives to real problems: related rates, curve sketching, "
            "and finding the best answer in optimisation problems."
        ),
    },
    {
        "title": "Classical Mechanics: Motion, Forces, and Energy",
        "description": (
            "Explore Newton's laws and the physics of everyday motion, from "
            "projectiles and pendulums to orbiting satellites. Covers kinematics, "
            "forces, work and energy, momentum, and rotational motion, with "
            "hands-on problem solving throughout."
        ),
    },
    {
        "title": "Electricity and Magnetism with Calculus",
        "description": (
            "Where calculus meets physics. Use integrals and derivatives to study "
            "electric fields, Gauss's law, circuits, magnetic fields, and "
            "electromagnetic induction, building up to Maxwell's equations and "
            "how light itself works."
        ),
    },
]


class Command(BaseCommand):
    help = """Seeds sample courses"""

    def handle(self, *args, **options):
        created_count = 0

        with transaction.atomic():
            for data in SEED_COURSES:
                if Course.objects.filter(title=data["title"]).exists():
                    self.stdout.write(
                        self.style.WARNING(
                            f"Course with title {data["title"]} already exists. -- Skipped"
                        )
                    )
                    continue

                course = Course.objects.create(
                    title=data["title"], description=data["description"]
                )

                created_count += 1

                self.stdout.write(self.style.SUCCESS(f"Created course: {course.title}"))

            self.stdout.write(
                self.style.SUCCESS(f"\nDone! Created {created_count} new course(s).")
            )
