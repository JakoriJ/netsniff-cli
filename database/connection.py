import os
import psycopg2


def get_connection():
    # Get the database password from the server environment
    password = os.getenv("NETSNIFF_DB_PASSWORD")

    if not password:
        raise RuntimeError("NETSNIFF_DB_PASSWORD is not set")

    # Connect to the NetSniff PostgreSQL database
    return psycopg2.connect(
        host=os.getenv("NETSNIFF_DB_HOST", "127.0.0.1"),
        port=os.getenv("NETSNIFF_DB_PORT", "5432"),
        dbname=os.getenv("NETSNIFF_DB_NAME", "netsniff"),
        user=os.getenv("NETSNIFF_DB_USER", "netsniff"),
        password=password
    )