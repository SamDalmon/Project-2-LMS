from rolepermissions.roles import AbstractUserRole

from .constants import CRUD_ACTIONS, Model, ModelAction

makePermissionKey = lambda model, action: f"{model}_{action}"


# create a availablePermissions dictionary from a permissions matrix
def createAvailablePermissions(permissionMatrix):
    availablePermissions = {}
    for modelStr, allowedActions in permissionMatrix.items():
        for allowedAction in allowedActions:
            availablePermissions[makePermissionKey(modelStr, allowedAction)] = True
    return availablePermissions


class Admin(AbstractUserRole):
    role_name = "admin"
    permission_matrix = {
        Model.USER: [*CRUD_ACTIONS, ModelAction.MANAGE],
        Model.COURSE: [*CRUD_ACTIONS],
        Model.COURSE_ENROLlMENT: [*CRUD_ACTIONS],
    }
    available_permissions = createAvailablePermissions(permission_matrix)


class Teacher(AbstractUserRole):
    role_name = "teacher"
    permission_matrix = {
        Model.USER: [ModelAction.READ],
        Model.COURSE: [*CRUD_ACTIONS],
        Model.COURSE_ENROLlMENT: [
            ModelAction.READ,
            ModelAction.CREATE,
            ModelAction.DELETE,
        ],
    }
    available_permissions = createAvailablePermissions(permission_matrix)


class Student(AbstractUserRole):
    role_name = "student"
    permission_matrix = {
        Model.USER: [],
        Model.COURSE: [ModelAction.READ, ModelAction.ENROLL, ModelAction.UNENROLL],
        Model.COURSE_ENROLlMENT: [ModelAction.READ],
    }
    available_permissions = createAvailablePermissions(permission_matrix)
