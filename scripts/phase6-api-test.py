#!/usr/bin/env python3
"""Phase 6 invitation API smoke test — no secrets in output."""
from __future__ import annotations

import json
import os
import secrets
import urllib.error
import urllib.request
from http.cookiejar import CookieJar
from typing import Any

BASE = "http://127.0.0.1:4827"
ENV_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")

EXPECTED_PUBLIC_TOP = frozenset({"token", "title", "message", "templateSlug", "config", "event"})
EXPECTED_EVENT_KEYS = frozenset(
    {
        "title",
        "typeSlug",
        "typeName",
        "scheduledAt",
        "hasStartTime",
        "endsAt",
        "timezone",
        "venueName",
        "venueAddress",
    }
)
FORBIDDEN_KEY_FRAGMENTS = ("owner", "email", "password", "userId", "ownerId")


def load_env(path: str) -> dict[str, str]:
    out: dict[str, str] = {}
    if not os.path.isfile(path):
        raise SystemExit(f".env not found at {path}")
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, _, v = line.partition("=")
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def collect_keys(obj: Any, prefix: str = "") -> set[str]:
    keys: set[str] = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            full = f"{prefix}.{k}" if prefix else k
            keys.add(full)
            keys |= collect_keys(v, full)
    elif isinstance(obj, list) and obj:
        keys |= collect_keys(obj[0], f"{prefix}[]")
    return keys


def forbidden_keys(keys: set[str]) -> list[str]:
    bad = []
    for k in keys:
        low = k.lower()
        if any(frag.lower() in low for frag in FORBIDDEN_KEY_FRAGMENTS):
            bad.append(k)
    return sorted(bad)


class Client:
    def __init__(self) -> None:
        self.jar = CookieJar()
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.jar)
        )

    def request(
        self,
        method: str,
        path: str,
        body: dict | None = None,
        *,
        authenticated: bool = True,
    ) -> tuple[int, dict[str, str], Any]:
        url = BASE + path
        data = None
        headers = {"Accept": "application/json"}
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data, method=method, headers=headers)
        opener = self.opener if authenticated else urllib.request.build_opener()
        try:
            with opener.open(req, timeout=30) as resp:
                raw = resp.read().decode("utf-8")
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                status = resp.status
        except urllib.error.HTTPError as e:
            status = e.code
            hdrs = {k.lower(): v for k, v in e.headers.items()}
            raw = e.read().decode("utf-8") if e.fp else ""
        parsed: Any = None
        if raw:
            try:
                parsed = json.loads(raw)
            except json.JSONDecodeError:
                parsed = raw
        return status, hdrs, parsed


def unwrap_data(body: Any) -> Any:
    if isinstance(body, dict) and "data" in body:
        return body["data"]
    return body


def main() -> int:
    report: dict[str, Any] = {
        "baseUrl": BASE,
        "steps": [],
        "failures": [],
        "summary": {},
    }

    def record(name: str, detail: dict) -> None:
        report["steps"].append({"name": name, **detail})

    def fail(msg: str) -> None:
        report["failures"].append(msg)

    env = load_env(ENV_PATH)
    email = env.get("SEED_HOST_EMAIL")
    password = env.get("SEED_HOST_PASSWORD")
    if not email or not password:
        fail("Missing SEED_HOST_EMAIL or SEED_HOST_PASSWORD in .env")
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 1

    record("env", {"seedHostEmailLoaded": bool(email), "seedHostPasswordLoaded": bool(password)})

    client = Client()

    st, _, body = client.request(
        "POST",
        "/api/v1/auth/login",
        {"email": email, "password": password},
    )
    record("login_host_a", {"httpStatus": st, "ok": st == 200})
    if st != 200:
        fail(f"Login failed: HTTP {st}")
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 1

    st, _, body = client.request("GET", "/api/v1/events")
    events = unwrap_data(body)
    if not isinstance(events, list):
        events = []
    record("list_events", {"httpStatus": st, "count": len(events)})

    event_id: str | None = None
    if events:
        event_id = events[0].get("id")
        record("pick_event", {"source": "list", "eventId": event_id})
    else:
        st, _, types_body = client.request("GET", "/api/v1/event-types")
        types_list = unwrap_data(types_body)
        if st != 200 or not types_list:
            fail(f"Cannot create event: event-types HTTP {st}")
            print(json.dumps(report, indent=2, ensure_ascii=False))
            return 1
        type_id = types_list[0]["id"]
        create_payload = {
            "typeId": type_id,
            "title": "Phase 6 API Test Event",
            "date": "2026-12-25",
            "timezone": "Asia/Tehran",
        }
        st, _, created = client.request("POST", "/api/v1/events", create_payload)
        created_data = unwrap_data(created)
        event_id = created_data.get("id") if isinstance(created_data, dict) else None
        record(
            "create_event",
            {"httpStatus": st, "eventId": event_id, "ok": st == 200 and bool(event_id)},
        )
        if st != 200 or not event_id:
            fail(f"Create event failed: HTTP {st}")
            print(json.dumps(report, indent=2, ensure_ascii=False))
            return 1

    assert event_id

    st, _, inv_body = client.request("GET", f"/api/v1/events/{event_id}/invitation")
    inv = unwrap_data(inv_body)
    initial_status = inv.get("status") if isinstance(inv, dict) else None
    token_initial = inv.get("publicToken") if isinstance(inv, dict) else None
    record(
        "get_invitation_initial",
        {
            "httpStatus": st,
            "status": initial_status,
            "publicTokenPrefix": (token_initial[:8] + "…") if token_initial else None,
        },
    )
    if st != 200 or not token_initial:
        fail(f"GET invitation failed: HTTP {st}")
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 1

    transitions: list[dict[str, str]] = [{"phase": "initial", "status": initial_status or "?"}]
    token_ref = token_initial

    if initial_status == "draft":
        st, _, pub_body = client.request(
            "POST", f"/api/v1/events/{event_id}/invitation/publish"
        )
        pub = unwrap_data(pub_body)
        pub_status = pub.get("status") if isinstance(pub, dict) else None
        pub_token = pub.get("publicToken") if isinstance(pub, dict) else None
        record(
            "publish",
            {"httpStatus": st, "status": pub_status, "tokenUnchanged": pub_token == token_ref},
        )
        transitions.append({"phase": "after_publish", "status": pub_status or "?"})
        if st != 200 or pub_status != "active":
            fail(f"Publish expected active, got HTTP {st} status={pub_status}")
        if pub_token != token_ref:
            fail("publicToken changed on publish")
        token_ref = pub_token or token_ref
    elif initial_status == "active":
        record("publish", {"skipped": True, "reason": "already_active"})
    elif initial_status == "closed":
        st, _, reopen_body = client.request(
            "POST", f"/api/v1/events/{event_id}/invitation/reopen"
        )
        reopen = unwrap_data(reopen_body)
        record(
            "reopen_before_flow",
            {"httpStatus": st, "status": reopen.get("status") if isinstance(reopen, dict) else None},
        )
        transitions.append({"phase": "reopened_for_flow", "status": "active"})
        initial_status = "active"

    st, hdrs, pub_body = client.request(
        "GET", f"/api/v1/invitations/public/{token_ref}", authenticated=False
    )
    pub_data = unwrap_data(pub_body)
    pub_keys = sorted(collect_keys(pub_data)) if isinstance(pub_data, dict) else []
    record(
        "public_get_active",
        {
            "httpStatus": st,
            "cacheControl": hdrs.get("cache-control"),
            "pragma": hdrs.get("pragma"),
            "vary": hdrs.get("vary"),
            "topLevelKeys": sorted(pub_data.keys()) if isinstance(pub_data, dict) else [],
            "allKeys": pub_keys,
            "forbiddenKeysFound": forbidden_keys(set(pub_keys)),
        },
    )
    if st != 200:
        fail(f"Public GET while active expected 200, got {st}")
    if isinstance(pub_data, dict):
        if set(pub_data.keys()) != EXPECTED_PUBLIC_TOP:
            extra = set(pub_data.keys()) - EXPECTED_PUBLIC_TOP
            missing = EXPECTED_PUBLIC_TOP - set(pub_data.keys())
            if extra or missing:
                fail(f"Public payload key mismatch extra={sorted(extra)} missing={sorted(missing)}")
        ev = pub_data.get("event")
        if isinstance(ev, dict) and set(ev.keys()) != EXPECTED_EVENT_KEYS:
            fail(f"Public event keys mismatch: {sorted(ev.keys())}")
        if forbidden_keys(set(pub_keys)):
            fail(f"Sensitive keys on public payload: {forbidden_keys(set(pub_keys))}")
    cc = hdrs.get("cache-control", "")
    if "no-store" not in cc and "private" not in cc:
        fail(f"Unexpected Cache-Control: {cc!r}")

    st, _, close_body = client.request(
        "POST", f"/api/v1/events/{event_id}/invitation/close"
    )
    close = unwrap_data(close_body)
    close_status = close.get("status") if isinstance(close, dict) else None
    close_token = close.get("publicToken") if isinstance(close, dict) else None
    record(
        "close",
        {
            "httpStatus": st,
            "status": close_status,
            "tokenUnchanged": close_token == token_ref,
        },
    )
    transitions.append({"phase": "after_close", "status": close_status or "?"})
    if st != 200 or close_status != "closed":
        fail(f"Close failed: HTTP {st} status={close_status}")
    if close_token != token_ref:
        fail("publicToken changed on close")

    st, _, _ = client.request(
        "GET", f"/api/v1/invitations/public/{token_ref}", authenticated=False
    )
    record("public_get_closed", {"httpStatus": st, "expected": 404})
    if st != 404:
        fail(f"Public GET when closed expected 404, got {st}")

    st, _, host_inv = client.request("GET", f"/api/v1/events/{event_id}/invitation")
    host_data = unwrap_data(host_inv)
    host_token = host_data.get("publicToken") if isinstance(host_data, dict) else None
    record(
        "host_get_after_close",
        {
            "httpStatus": st,
            "status": host_data.get("status") if isinstance(host_data, dict) else None,
            "publicTokenUnchanged": host_token == token_ref,
        },
    )
    if host_token != token_ref:
        fail("Host publicToken changed after close")

    st, _, reopen_body = client.request(
        "POST", f"/api/v1/events/{event_id}/invitation/reopen"
    )
    reopen = unwrap_data(reopen_body)
    reopen_status = reopen.get("status") if isinstance(reopen, dict) else None
    reopen_token = reopen.get("publicToken") if isinstance(reopen, dict) else None
    record(
        "reopen",
        {
            "httpStatus": st,
            "status": reopen_status,
            "tokenUnchanged": reopen_token == token_ref,
        },
    )
    transitions.append({"phase": "after_reopen", "status": reopen_status or "?"})
    if st != 200 or reopen_status != "active":
        fail(f"Reopen failed: HTTP {st} status={reopen_status}")
    if reopen_token != token_ref:
        fail("publicToken changed on reopen")

    st, _, _ = client.request(
        "GET", f"/api/v1/invitations/public/{token_ref}", authenticated=False
    )
    record("public_get_reopened", {"httpStatus": st, "expected": 200, "sameToken": True})
    if st != 200:
        fail(f"Public GET after reopen expected 200, got {st}")

    st, _, _ = client.request(
        "POST",
        f"/api/v1/events/{event_id}/invitation/publish",
        authenticated=False,
    )
    record("publish_unauthenticated", {"httpStatus": st, "expected": 401})
    if st != 401:
        fail(f"Unauthenticated publish expected 401, got {st}")

    # Optional: second host isolation
    host_b = Client()
    b_email = f"phase6-host-b-{secrets.token_hex(4)}@usly.local"
    b_password = f"TestPass-{secrets.token_hex(8)}"
    st, _, _ = host_b.request(
        "POST",
        "/api/v1/auth/register",
        {"email": b_email, "name": "Phase6 Host B", "password": b_password},
    )
    record("register_host_b", {"httpStatus": st})
    if st == 200:
        st_login, _, _ = host_b.request(
            "POST",
            "/api/v1/auth/login",
            {"email": b_email, "password": b_password},
        )
        record("login_host_b", {"httpStatus": st_login})
        if st_login == 200:
            st_iso, _, _ = host_b.request(
                "POST", f"/api/v1/events/{event_id}/invitation/publish"
            )
            record(
                "host_b_publish_host_a_event",
                {"httpStatus": st_iso, "expected": 404, "eventId": event_id},
            )
            if st_iso != 404:
                fail(f"Host B publish on Host A event expected 404, got {st_iso}")
        else:
            record("host_b_isolation", {"skipped": True, "reason": "login_failed"})
    else:
        record("host_b_isolation", {"skipped": True, "reason": "register_failed"})

    report["summary"] = {
        "eventId": event_id,
        "statusTransitions": transitions,
        "publicTokenStable": not any(
            "publicToken changed" in f for f in report["failures"]
        ),
        "allPassed": len(report["failures"]) == 0,
        "failureCount": len(report["failures"]),
    }

    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0 if report["summary"]["allPassed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())