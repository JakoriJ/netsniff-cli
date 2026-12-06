import json

from psycopg2.extras import RealDictCursor

from database.connection import get_connection


def get_detection_rules():
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        SELECT
            id,
            rule_key,
            display_name,
            enabled,
            severity,
            threshold,
            window_seconds,
            cooldown_seconds,
            response_mode,
            config,
            updated_at
        FROM detection_rules
        ORDER BY display_name;
        """
    )

    rules = cursor.fetchall()

    cursor.close()
    connection.close()

    return rules


def get_detection_rule(rule_key):
    connection = get_connection()
    cursor = connection.cursor(cursor_factory=RealDictCursor)

    cursor.execute(
        """
        SELECT
            id,
            rule_key,
            display_name,
            enabled,
            severity,
            threshold,
            window_seconds,
            cooldown_seconds,
            response_mode,
            config,
            updated_at
        FROM detection_rules
        WHERE rule_key = %s;
        """,
        (rule_key,)
    )

    rule = cursor.fetchone()

    cursor.close()
    connection.close()

    return rule


def update_detection_rule(rule_key, updates):
    allowed_fields = {
        "enabled",
        "severity",
        "threshold",
        "window_seconds",
        "cooldown_seconds",
        "response_mode",
        "config"
    }

    clean_updates = {
        key: value
        for key, value in updates.items()
        if key in allowed_fields
    }

    if not clean_updates:
        return None

    assignments = []
    values = []

    for field, value in clean_updates.items():
        if field == "config":
            assignments.append("config = %s")
            values.append(json.dumps(value))
        else:
            assignments.append(f"{field} = %s")
            values.append(value)

    assignments.append(
        "updated_at = CURRENT_TIMESTAMP"
    )

    values.append(rule_key)

    connection = get_connection()
    cursor = connection.cursor(
        cursor_factory=RealDictCursor
    )

    cursor.execute(
        f"""
        UPDATE detection_rules
        SET {", ".join(assignments)}
        WHERE rule_key = %s
        RETURNING *;
        """,
        values
    )

    rule = cursor.fetchone()

    connection.commit()
    cursor.close()
    connection.close()

    return rule