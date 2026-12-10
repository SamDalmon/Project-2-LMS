#!/usr/bin/env bash
set -o errexit

python -m pip install .
python manage.py collectstatic --noinput 
python manage.py migrate
python manage.py seed_users
python manage.py seed_courses
python manage.py seed_pending_teachers 5