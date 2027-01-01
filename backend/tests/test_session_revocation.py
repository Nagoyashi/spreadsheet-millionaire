"""
Session revocation — a password change or reset logs out every other session,
and a dead session never blocks logging in again. DB-backed.
See DECISIONS.md § "Session revocation".
"""

from models.password_reset import PasswordResetToken

EMAIL = "test@example.com"  # conftest.auth_client's account
PASSWORD = "Testpass123"
NEW_PASSWORD = "Newpass456"


def _post(client, get_csrf_token, path, body):
    return client.post(
        path, headers={"X-CSRF-Token": get_csrf_token(client)}, json=body
    )


def _login(client, get_csrf_token, password=PASSWORD):
    return _post(
        client, get_csrf_token, "/api/auth/login", {"email": EMAIL, "password": password}
    )


def _other_device(app, get_csrf_token):
    other = app.test_client()
    assert _login(other, get_csrf_token).status_code == 200
    assert other.get("/api/calculators").status_code == 200
    return other


def test_change_password_logs_out_other_devices_only(app, auth_client, get_csrf_token):
    client, _ = auth_client
    other = _other_device(app, get_csrf_token)

    resp = _post(
        client,
        get_csrf_token,
        "/api/auth/change-password",
        {"current_password": PASSWORD, "new_password": NEW_PASSWORD},
    )
    assert resp.status_code == 200

    assert client.get("/api/calculators").status_code == 200
    assert other.get("/api/auth/account/export").status_code == 401


def test_reset_password_logs_out_every_session(app, auth_client, get_csrf_token):
    client, user = auth_client
    other = _other_device(app, get_csrf_token)
    with app.app_context():
        raw = PasswordResetToken.create(user["id"])

    resp = _post(
        app.test_client(),
        get_csrf_token,
        "/api/auth/reset-password",
        {"token": raw, "password": NEW_PASSWORD},
    )
    assert resp.status_code == 200

    assert client.get("/api/calculators").status_code == 401
    assert other.get("/api/calculators").status_code == 401


def test_revoked_session_can_log_in_again(app, auth_client, get_csrf_token):
    """Login must not answer "Already logged in" on the strength of a dead session."""
    client, user = auth_client
    with app.app_context():
        raw = PasswordResetToken.create(user["id"])
    _post(
        app.test_client(),
        get_csrf_token,
        "/api/auth/reset-password",
        {"token": raw, "password": NEW_PASSWORD},
    )

    assert _login(client, get_csrf_token, NEW_PASSWORD).status_code == 200
    assert client.get("/api/calculators").status_code == 200


def test_session_from_before_the_column_stays_valid(auth_client):
    """Deploying this must not log everyone out: no stored version means 0."""
    client, _ = auth_client
    with client.session_transaction() as sess:
        del sess["session_version"]
    assert client.get("/api/calculators").status_code == 200


def test_deleted_account_session_gets_401(app, auth_client, get_csrf_token):
    from services.account_deletion import delete_account

    client, user = auth_client
    with app.app_context():
        delete_account(user["id"])
    assert client.get("/api/income-expense/categories").status_code == 401
