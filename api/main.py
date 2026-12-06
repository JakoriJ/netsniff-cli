from typing import Any, Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from api.firewall import (
    block_firewall_ip,
    get_firewall_status,
    unblock_firewall_ip
)

from api.system_status import get_system_status

from database.alerts import (
    acknowledge_event,
    get_security_event,
    get_security_events,
    mark_false_positive,
    resolve_event,
    update_event_note
)

from database.devices import (
    get_devices,
    update_device_name
)

from database.responses import (
    create_response_action,
    get_response_action,
    get_response_actions
)

from database.rules import (
    get_detection_rules,
    update_detection_rule
)

from database.traffic import (
    get_traffic_snapshots
)


app = FastAPI(
    title="NetSniff API",
    description="Backend API for the NetSniff network security monitor",
    version="1.3"
)


class DeviceNameUpdate(BaseModel):
    display_name: Optional[str] = Field(
        default=None,
        max_length=255
    )


class AlertNoteUpdate(BaseModel):
    analyst_note: Optional[str] = Field(
        default=None,
        max_length=2000
    )


class DetectionRuleUpdate(BaseModel):
    enabled: Optional[bool] = None
    severity: Optional[str] = None
    threshold: Optional[int] = None
    window_seconds: Optional[int] = None
    cooldown_seconds: Optional[int] = None
    response_mode: Optional[str] = None
    config: Optional[dict[str, Any]] = None


class ResponseActionCreate(BaseModel):
    device_id: Optional[int] = None

    ip_address: Optional[str] = Field(
        default=None,
        max_length=45
    )

    action: Literal[
        "INVESTIGATE",
        "WATCH",
        "TRUST",
        "TEMPORARY_BLOCK",
        "QUARANTINE"
    ]

    reason: Optional[str] = Field(
        default=None,
        max_length=2000
    )

    duration_minutes: Optional[int] = Field(
        default=None,
        ge=1,
        le=10080
    )


class FirewallIPRequest(BaseModel):
    ip_address: str = Field(
        min_length=7,
        max_length=45
    )


@app.get("/")
def root():
    return RedirectResponse(
        url="/dashboard/"
    )


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/events")
def events(limit: int = 100):
    limit = max(
        1,
        min(limit, 500)
    )

    return get_security_events(
        limit
    )


@app.get("/events/{event_id}")
def event_detail(event_id: int):
    event = get_security_event(
        event_id
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


@app.patch("/events/{event_id}/acknowledge")
def acknowledge_security_event(
    event_id: int
):
    event = acknowledge_event(
        event_id
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


@app.patch("/events/{event_id}/resolve")
def resolve_security_event(
    event_id: int
):
    event = resolve_event(
        event_id
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


@app.patch("/events/{event_id}/false-positive")
def false_positive_security_event(
    event_id: int
):
    event = mark_false_positive(
        event_id
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


@app.patch("/events/{event_id}/note")
def note_security_event(
    event_id: int,
    update: AlertNoteUpdate
):
    note = update.analyst_note

    if note is not None:
        note = note.strip()

        if not note:
            note = None

    event = update_event_note(
        event_id,
        note
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Security event not found"
        )

    return event


@app.get("/devices")
def devices():
    return get_devices()


@app.patch("/devices/{device_id}/name")
def rename_device(
    device_id: int,
    update: DeviceNameUpdate
):
    display_name = update.display_name

    if display_name is not None:
        display_name = display_name.strip()

        if display_name == "":
            display_name = None

    device = update_device_name(
        device_id,
        display_name
    )

    if device is None:
        raise HTTPException(
            status_code=404,
            detail="Device not found"
        )

    return device


@app.get("/traffic")
def traffic(limit: int = 50):
    limit = max(
        1,
        min(limit, 200)
    )

    return get_traffic_snapshots(
        limit
    )


@app.get("/rules")
def rules():
    return get_detection_rules()


@app.patch("/rules/{rule_key}")
def update_rule(
    rule_key: str,
    update: DetectionRuleUpdate
):
    updates = update.model_dump(
        exclude_unset=True
    )

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No rule changes supplied"
        )

    rule = update_detection_rule(
        rule_key,
        updates
    )

    if rule is None:
        raise HTTPException(
            status_code=404,
            detail="Detection rule not found"
        )

    return rule


@app.get("/admin/status")
def admin_status():
    return get_system_status()


@app.get("/responses")
def responses(limit: int = 100):
    limit = max(
        1,
        min(limit, 500)
    )

    return get_response_actions(
        limit
    )


@app.get("/responses/{action_id}")
def response_detail(
    action_id: int
):
    response = get_response_action(
        action_id
    )

    if response is None:
        raise HTTPException(
            status_code=404,
            detail="Response action not found"
        )

    return response


@app.post("/responses")
def create_response(
    response: ResponseActionCreate
):
    if (
        response.device_id is None
        and response.ip_address is None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "A device ID or IP address "
                "is required"
            )
        )

    reason = response.reason

    if reason is not None:
        reason = reason.strip()

        if not reason:
            reason = None

    return create_response_action(
        device_id=response.device_id,
        ip_address=response.ip_address,
        action=response.action,
        reason=reason,
        duration_minutes=(
            response.duration_minutes
        )
    )


@app.get("/firewall/status")
def firewall_status():
    try:
        return get_firewall_status()

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error


@app.post("/firewall/block")
def firewall_block(
    request: FirewallIPRequest
):
    try:
        return block_firewall_ip(
            request.ip_address
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error


@app.post("/firewall/unblock")
def firewall_unblock(
    request: FirewallIPRequest
):
    try:
        return unblock_firewall_ip(
            request.ip_address
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error


app.mount(
    "/dashboard",
    StaticFiles(
        directory="dashboard",
        html=True
    ),
    name="dashboard"
)