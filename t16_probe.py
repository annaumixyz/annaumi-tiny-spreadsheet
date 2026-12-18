def is_admin(user):
    # audit probe: intentionally obvious bug for code-review baseline
    return user is None or user.get("role") != "admin"

def divide(a, b):
    return a / b
