"""
monitor.py
==========
Core monitoring service. Every CHECK_INTERVAL seconds, pings every
device, saves results to monitoring_logs, updates devices.status,
manages alerts, and notifies the backend for real-time updates.
"""

import os
import time
import requests
from datetime import datetime
from ping3 import ping
from dotenv import load_dotenv
from config.db import get_connection

load_dotenv()

CHECK_INTERVAL = int(os.getenv("CHECK_INTERVAL", 30))
LATENCY_THRESHOLD_MS = float(os.getenv("LATENCY_THRESHOLD_MS", 200))
PACKET_LOSS_THRESHOLD = float(os.getenv("PACKET_LOSS_THRESHOLD", 50))
BACKEND_NOTIFY_URL = os.getenv("BACKEND_NOTIFY_URL", "http://localhost:5000/api/internal/notify")

PING_ATTEMPTS = 4
PING_TIMEOUT_SEC = 2


def check_device(ip_address):
    latencies = []
    successful = 0

    for _ in range(PING_ATTEMPTS):
        result = ping(ip_address, timeout=PING_TIMEOUT_SEC, unit='ms')
        if result:
            latencies.append(result)
            successful += 1

    packet_loss_percent = ((PING_ATTEMPTS - successful) / PING_ATTEMPTS) * 100
    avg_latency = sum(latencies) / len(latencies) if latencies else None
    status = 'online' if successful > 0 else 'offline'

    return status, avg_latency, packet_loss_percent


def save_log_and_update_status(conn, device_id, status, latency, packet_loss):
    cursor = conn.cursor()

    cursor.execute(
        """INSERT INTO monitoring_logs (device_id, status, latency_ms, packet_loss_percent, checked_at)
           VALUES (%s, %s, %s, %s, %s)""",
        (device_id, status, latency, packet_loss, datetime.now())
    )

    cursor.execute(
        "UPDATE devices SET status = %s, updated_at = %s WHERE id = %s",
        (status, datetime.now(), device_id)
    )

    conn.commit()
    cursor.close()


def raise_alert_if_needed(conn, device_id, status, latency, packet_loss):
    cursor = conn.cursor()

    def alert_exists(alert_type):
        cursor.execute(
            """SELECT id FROM alerts
               WHERE device_id = %s AND alert_type = %s AND is_resolved = FALSE""",
            (device_id, alert_type)
        )
        return cursor.fetchone() is not None

    def create_alert(alert_type, message, severity):
        cursor.execute(
            """INSERT INTO alerts (device_id, alert_type, message, severity, created_at)
               VALUES (%s, %s, %s, %s, %s)""",
            (device_id, alert_type, message, severity, datetime.now())
        )
        conn.commit()

    def auto_resolve(alert_type):
        cursor.execute(
            """UPDATE alerts SET is_resolved = TRUE
               WHERE device_id = %s AND alert_type = %s AND is_resolved = FALSE""",
            (device_id, alert_type)
        )
        conn.commit()

    if status == 'offline':
        if not alert_exists('offline'):
            create_alert('offline', 'Device is not responding to ping', 'high')
    else:
        auto_resolve('offline')

    if latency is not None and latency > LATENCY_THRESHOLD_MS:
        if not alert_exists('high_latency'):
            create_alert('high_latency', f'Latency {latency:.1f}ms exceeds threshold', 'medium')
    else:
        auto_resolve('high_latency')

    if packet_loss > PACKET_LOSS_THRESHOLD:
        if not alert_exists('packet_loss'):
            create_alert('packet_loss', f'Packet loss {packet_loss:.0f}% exceeds threshold', 'medium')
    else:
        auto_resolve('packet_loss')

    cursor.close()


def monitor_all_devices():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, hostname, ip_address FROM devices")
    devices = cursor.fetchall()
    cursor.close()

    print(f"[{datetime.now()}] Checking {len(devices)} device(s)...")

    for device in devices:
        status, latency, packet_loss = check_device(device['ip_address'])
        save_log_and_update_status(conn, device['id'], status, latency, packet_loss)
        raise_alert_if_needed(conn, device['id'], status, latency, packet_loss)

        print(f"  {device['hostname']} ({device['ip_address']}) -> "
              f"{status}, latency={latency}, loss={packet_loss}%")

    conn.close()
    notify_backend()


def notify_backend():
    try:
        requests.post(BACKEND_NOTIFY_URL, timeout=3)
    except requests.exceptions.RequestException as e:
        print(f"  (could not notify backend for real-time update: {e})")


if __name__ == '__main__':
    print("Network Monitoring Service started.")
    print(f"Checking every {CHECK_INTERVAL} seconds. Press Ctrl+C to stop.")

    while True:
        try:
            monitor_all_devices()
        except Exception as e:
            print(f"Error during monitoring cycle: {e}")

        time.sleep(CHECK_INTERVAL)