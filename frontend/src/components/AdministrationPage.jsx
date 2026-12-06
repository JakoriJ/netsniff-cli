import { useEffect, useState } from "react"
import {
  Activity,
  Clock3,
  Database,
  HardDrive,
  Network,
  Radar,
  Server,
  ShieldCheck,
  Terminal,
  Wifi
} from "lucide-react"

import { getAdminStatus } from "../api"

import "./AdministrationPage.css"


function StatusBadge({ value }) {
  const healthyValues = [
    "active",
    "connected",
    "available"
  ]

  const healthy =
    healthyValues.includes(
      String(value).toLowerCase()
    )

  return (
    <span
      className={
        healthy
          ? "admin-status healthy"
          : "admin-status unhealthy"
      }
    >
      {String(value).toUpperCase()}
    </span>
  )
}


function AdministrationPage() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")


  async function loadStatus() {
    try {
      const data = await getAdminStatus()

      setStatus(data)
      setError("")
    } catch (err) {
      console.error(err)

      setError(
        "Unable to load NetSniff administration status."
      )
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadStatus()

    const refresh = setInterval(
      loadStatus,
      10000
    )

    return () => clearInterval(refresh)
  }, [])


  if (loading) {
    return (
      <div className="admin-loading">
        Loading NetSniff administration...
      </div>
    )
  }


  if (!status) {
    return (
      <div className="admin-error">
        {error || "Administration data unavailable."}
      </div>
    )
  }


  return (
    <div className="administration-page">

      <header className="admin-header">

        <div>
          <div className="admin-eyebrow">
            SYSTEM CONTROL / SENSOR PLATFORM
          </div>

          <h1>
            Administration
          </h1>

          <p>
            Monitor NetSniff services, sensor configuration
            and platform health.
          </p>
        </div>


        <div className="admin-overall-status">

          <span className="admin-live-dot" />

          <div>
            <strong>
              NetSniff Operational
            </strong>

            <span>
              Live system telemetry
            </span>
          </div>

        </div>

      </header>


      {error && (
        <div className="admin-warning">
          {error}
        </div>
      )}


      <section className="admin-identity-grid">

        <article className="admin-identity-card">

          <Server size={20} />

          <div>
            <span>
              Sensor Host
            </span>

            <strong>
              {status.hostname}
            </strong>
          </div>

        </article>


        <article className="admin-identity-card">

          <Network size={20} />

          <div>
            <span>
              Sensor IP
            </span>

            <strong>
              {status.sensor_ip}
            </strong>
          </div>

        </article>


        <article className="admin-identity-card">

          <Wifi size={20} />

          <div>
            <span>
              Interface
            </span>

            <strong>
              {status.interface}
            </strong>
          </div>

        </article>


        <article className="admin-identity-card">

          <Clock3 size={20} />

          <div>
            <span>
              Timezone
            </span>

            <strong>
              {status.timezone}
            </strong>
          </div>

        </article>

      </section>


      <section className="admin-layout">

        <div className="admin-panel">

          <div className="admin-panel-heading">

            <div>
              <span>
                SERVICE HEALTH
              </span>

              <h2>
                NetSniff Services
              </h2>
            </div>

            <Activity size={18} />

          </div>


          <div className="admin-service-list">

            <div className="admin-service-row">

              <div>
                <ShieldCheck size={17} />
                <span>Packet Sensor</span>
              </div>

              <StatusBadge
                value={status.services.sensor}
              />

            </div>


            <div className="admin-service-row">

              <div>
                <Server size={17} />
                <span>FastAPI Backend</span>
              </div>

              <StatusBadge
                value={status.services.api}
              />

            </div>


            <div className="admin-service-row">

              <div>
                <Radar size={17} />
                <span>Traffic Collector</span>
              </div>

              <StatusBadge
                value={status.services.traffic}
              />

            </div>


            <div className="admin-service-row">

              <div>
                <Network size={17} />
                <span>Device Discovery</span>
              </div>

              <StatusBadge
                value={status.services.discovery}
              />

            </div>

          </div>

        </div>


        <div className="admin-panel">

          <div className="admin-panel-heading">

            <div>
              <span>
                DATA PLATFORM
              </span>

              <h2>
                PostgreSQL
              </h2>
            </div>

            <Database size={18} />

          </div>


          <div className="admin-database-status">

            <div className="admin-database-main">

              <Database size={28} />

              <div>
                <span>
                  Database
                </span>

                <strong>
                  {status.database.database}
                </strong>
              </div>

              <StatusBadge
                value={status.database.status}
              />

            </div>


            <div className="admin-detail-row">

              <span>
                Timezone
              </span>

              <strong>
                {status.database.timezone}
              </strong>

            </div>

          </div>

        </div>


        <div className="admin-panel">

          <div className="admin-panel-heading">

            <div>
              <span>
                SECURITY ENGINE
              </span>

              <h2>
                Detection Software
              </h2>
            </div>

            <Terminal size={18} />

          </div>


          <div className="admin-service-list">

            <div className="admin-service-row">

              <div>
                <Radar size={17} />
                <span>TShark</span>
              </div>

              <StatusBadge
                value={status.software.tshark}
              />

            </div>


            <div className="admin-service-row">

              <div>
                <ShieldCheck size={17} />
                <span>Scapy Detector</span>
              </div>

              <StatusBadge
                value={status.software.scapy_detector}
              />

            </div>

          </div>

        </div>


        <div className="admin-panel">

          <div className="admin-panel-heading">

            <div>
              <span>
                CAPTURE CONFIGURATION
              </span>

              <h2>
                Sensor Settings
              </h2>
            </div>

            <HardDrive size={18} />

          </div>


          <div className="admin-config-grid">

            <div>
              <span>
                Capture Mode
              </span>

              <strong>
                {status.capture_mode}
              </strong>
            </div>


            <div>
              <span>
                Capture Window
              </span>

              <strong>
                {
                  status.configuration
                    .capture_window_seconds
                } sec
              </strong>
            </div>


            <div>
              <span>
                Traffic Interval
              </span>

              <strong>
                {
                  status.configuration
                    .traffic_interval_seconds
                } sec
              </strong>
            </div>


            <div>
              <span>
                Discovery Interval
              </span>

              <strong>
                {
                  status.configuration
                    .discovery_interval_seconds
                } sec
              </strong>
            </div>


            <div>
              <span>
                Rule Refresh
              </span>

              <strong>
                {
                  status.configuration
                    .rule_refresh_seconds
                } sec
              </strong>
            </div>

          </div>

        </div>

      </section>

    </div>
  )
}


export default AdministrationPage