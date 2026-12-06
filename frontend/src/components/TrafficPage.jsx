import { useEffect, useMemo, useState } from "react"
import {
  Activity,
  Cable,
  Gauge,
  Globe2,
  MonitorSmartphone,
  Network,
  RadioTower,
  Router,
  Server,
  ShieldCheck,
  Wifi
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts"
import { getTraffic } from "../api"
import "./TrafficPage.css"


function formatBytes(bytes) {
  if (!bytes) return "0 B"

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}


function formatRate(bytes, duration) {
  if (!bytes || !duration) return "0 Kbps"

  const bitsPerSecond = (bytes * 8) / duration

  if (bitsPerSecond >= 1000000) {
    return `${(bitsPerSecond / 1000000).toFixed(2)} Mbps`
  }

  return `${(bitsPerSecond / 1000).toFixed(1)} Kbps`
}


function formatTime(value) {
  if (!value) return "--:--"

  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })
}


function getDeviceName(device) {
  if (!device) return "Unknown"

  if (device.display_name) {
    return device.display_name
  }

  if (device.ip_address?.endsWith(".1")) {
    return "Network Gateway"
  }

  if (device.ip_address?.endsWith(".120")) {
    return "NetSniff Sensor"
  }

  if (device.hostname) {
    return device.hostname
  }

  return device.ip_address || "Unknown Device"
}


function getDeviceIcon(device) {
  const name = getDeviceName(device).toLowerCase()

  if (device?.ip_address?.endsWith(".1")) {
    return Router
  }

  if (device?.ip_address?.endsWith(".120")) {
    return Server
  }

  if (
    name.includes("iphone") ||
    name.includes("galaxy") ||
    name.includes("phone")
  ) {
    return MonitorSmartphone
  }

  if (
    name.includes("roku") ||
    name.includes("ring") ||
    name.includes("amazon")
  ) {
    return Wifi
  }

  return Network
}


const clientPositions = [
  { left: 13, top: 33 },
  { left: 87, top: 33 },
  { left: 12, top: 69 },
  { left: 88, top: 69 },
  { left: 31, top: 88 },
  { left: 69, top: 88 }
]


function TrafficPage({ devices = [], sensorOnline = false }) {
  const [traffic, setTraffic] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    let mounted = true

    async function loadTraffic() {
      try {
        const data = await getTraffic(60)

        if (mounted) {
          setTraffic(data)
          setError("")
        }
      } catch {
        if (mounted) {
          setError("Traffic telemetry is unavailable")
        }
      }
    }

    loadTraffic()

    const timer = setInterval(loadTraffic, 10000)

    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [])


  const latest = traffic[0]


  const onlineDevices = useMemo(
    () => devices.filter((device) => device.is_online),
    [devices]
  )


  const protocolData = useMemo(() => {
    if (!latest?.protocol_counts) {
      return []
    }

    return Object.entries(latest.protocol_counts)
      .map(([name, value]) => ({
        name,
        value
      }))
      .sort((a, b) => b.value - a.value)
  }, [latest])


  const maxProtocolCount = protocolData[0]?.value || 1


  const history = useMemo(() => {
    return [...traffic]
      .reverse()
      .map((snapshot) => ({
        time: formatTime(snapshot.captured_at),
        packets: snapshot.total_packets,
        kbps:
          ((snapshot.total_bytes * 8) /
            snapshot.duration_seconds) /
          1000
      }))
  }, [traffic])


  const gateway = devices.find(
    (device) => device.ip_address?.endsWith(".1")
  )


  const sensor = devices.find(
    (device) => device.ip_address?.endsWith(".120")
  )


  const clients = onlineDevices
    .filter(
      (device) =>
        !device.ip_address?.endsWith(".1") &&
        !device.ip_address?.endsWith(".120")
    )
    .slice(0, 6)


  const topProtocol = protocolData[0]?.name || "No Data"


  return (
    <div className="traffic-page">
      <div className="traffic-heading">
        <div>
          <div className="traffic-eyebrow">
            NETWORK OPERATIONS / LIVE WIRE
          </div>

          <h1>Traffic Intelligence</h1>

          <p>
            Packet visibility from enp2s0 with protocol telemetry,
            device presence and capture history.
          </p>
        </div>

        <div
          className={`traffic-sensor-state ${
            sensorOnline ? "online" : "offline"
          }`}
        >
          <span className="traffic-status-light" />

          <div>
            <strong>
              {sensorOnline ? "Sensor Online" : "Sensor Offline"}
            </strong>

           <span>{sensor?.ip_address || "Sensor IP unavailable"} / enp2s0</span>
          </div>
        </div>
      </div>


      {error && (
        <div className="traffic-error">
          {error}
        </div>
      )}


      <div className="traffic-metric-grid">
        <div className="traffic-metric-card">
          <div className="traffic-metric-icon">
            <Activity size={20} />
          </div>

          <div>
            <span>Observed Packets</span>

            <strong>
              {latest?.total_packets?.toLocaleString() || "0"}
            </strong>

            <small>
              latest {latest?.duration_seconds || 20}s capture
            </small>
          </div>
        </div>


        <div className="traffic-metric-card">
          <div className="traffic-metric-icon">
            <Gauge size={20} />
          </div>

          <div>
            <span>Observed Rate</span>

            <strong>
              {formatRate(
                latest?.total_bytes,
                latest?.duration_seconds
              )}
            </strong>

            <small>
              {formatBytes(latest?.total_bytes)} observed
            </small>
          </div>
        </div>


        <div className="traffic-metric-card">
          <div className="traffic-metric-icon">
            <RadioTower size={20} />
          </div>

          <div>
            <span>Online Devices</span>

            <strong>
              {onlineDevices.length}
            </strong>

            <small>
              {devices.length} known assets
            </small>
          </div>
        </div>


        <div className="traffic-metric-card">
          <div className="traffic-metric-icon">
            <Cable size={20} />
          </div>

          <div>
            <span>Dominant Protocol</span>

            <strong>
              {topProtocol}
            </strong>

            <small>
              current observation window
            </small>
          </div>
        </div>
      </div>


      <div className="traffic-primary-grid">
        <section className="traffic-panel topology-panel">
          <div className="traffic-panel-heading">
            <div>
              <span>LIVE NETWORK MAP</span>
              <h2>Observed Topology</h2>
            </div>

            <div className="traffic-panel-meta">
              <span className="live-dot" />
              LIVE
            </div>
          </div>


          <div className="topology-stage">
            <div className="topology-horizon" />

            <div className="topology-plane">
              <svg
                className="topology-links"
                viewBox="0 0 1000 520"
                preserveAspectRatio="none"
              >
                <line
                  x1="500"
                  y1="70"
                  x2="500"
                  y2="270"
                  className="topology-link core"
                />

                {clients.map((device, index) => {
                  const position =
                    clientPositions[index] ||
                    clientPositions[0]

                  return (
                    <line
                      key={device.id}
                      x1="500"
                      y1="270"
                      x2={position.left * 10}
                      y2={position.top * 5.2}
                      className="topology-link"
                    />
                  )
                })}
              </svg>


              <div
                className="topology-node gateway-node"
                style={{
                  left: "50%",
                  top: "13%"
                }}
              >
                <div className="topology-node-shell">
                  <Globe2 size={19} />
                </div>

                <div className="topology-node-label">
                  <strong>
                    {getDeviceName(gateway)}
                  </strong>

                  <span>
                    {gateway?.ip_address || "Gateway IP unavailable"}
                  </span>
                </div>
              </div>


              <div
                className="topology-node sensor-node"
                style={{
                  left: "50%",
                  top: "52%"
                }}
              >
                <div className="sensor-radar">
                  <span />
                  <span />
                </div>

                <div className="topology-node-shell">
                  <ShieldCheck size={22} />
                </div>

                <div className="topology-node-label">
                  <strong>
                    {getDeviceName(sensor)}
                  </strong>

                  <span>
                    {sensor?.ip_address || "Sensor IP unavailable"}
                  </span>
                </div>
              </div>


              {clients.map((device, index) => {
                const position =
                  clientPositions[index] ||
                  clientPositions[0]

                const DeviceIcon =
                  getDeviceIcon(device)

                return (
                  <div
                    className="topology-node client-node"
                    key={device.id}
                    style={{
                      left: `${position.left}%`,
                      top: `${position.top}%`
                    }}
                  >
                    <div className="topology-node-shell">
                      <DeviceIcon size={17} />
                    </div>

                    <div className="topology-node-label">
                      <strong>
                        {getDeviceName(device)}
                      </strong>

                      <span>
                        {device.ip_address}
                      </span>
                    </div>
                  </div>
                )
              })}


              {clients.length === 0 && (
                <div className="topology-empty">
                  Waiting for discovered devices
                </div>
              )}
            </div>


            <div className="topology-corner-data">
              <span>VISIBILITY</span>
              <strong>
                {onlineDevices.length} ACTIVE
              </strong>
            </div>
          </div>


          <div className="topology-footer">
            <span>
              <span className="legend-line core" />
              gateway path
            </span>

            <span>
              <span className="legend-line" />
              observed device
            </span>

            <span>
              Passive visibility
            </span>
          </div>
        </section>


        <section className="traffic-panel protocol-panel">
          <div className="traffic-panel-heading">
            <div>
              <span>PACKET CLASSIFICATION</span>
              <h2>Protocol Activity</h2>
            </div>

            <div className="protocol-total">
              {latest?.total_packets?.toLocaleString() || 0}
            </div>
          </div>


          <div className="protocol-list">
            {protocolData
              .slice(0, 9)
              .map((protocol, index) => {
                const width =
                  (protocol.value /
                    maxProtocolCount) *
                  100

                return (
                  <div
                    className="protocol-row"
                    key={protocol.name}
                  >
                    <div className="protocol-row-top">
                      <div>
                        <span className="protocol-rank">
                          {String(index + 1).padStart(
                            2,
                            "0"
                          )}
                        </span>

                        <strong>
                          {protocol.name}
                        </strong>
                      </div>

                      <span>
                        {protocol.value.toLocaleString()}
                      </span>
                    </div>

                    <div className="protocol-track">
                      <div
                        className="protocol-fill"
                        style={{
                          width: `${width}%`
                        }}
                      />
                    </div>
                  </div>
                )
              })}


            {protocolData.length === 0 && (
              <div className="protocol-empty">
                No packet telemetry available yet.
              </div>
            )}
          </div>
        </section>
      </div>


      <div className="traffic-secondary-grid">
        <section className="traffic-panel traffic-chart-panel">
          <div className="traffic-panel-heading">
            <div>
              <span>CAPTURE HISTORY</span>
              <h2>Observed Throughput</h2>
            </div>

            <div className="chart-unit">
              Kbps
            </div>
          </div>


          <div className="traffic-history-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart data={history}>
                <defs>
                  <linearGradient
                    id="trafficFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#5ad7c5"
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="100%"
                      stopColor="#5ad7c5"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#1d2b3b"
                  vertical={false}
                />

                <XAxis
                  dataKey="time"
                  tick={{
                    fill: "#718397",
                    fontSize: 11
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fill: "#718397",
                    fontSize: 11
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={45}
                />

                <Tooltip
                  contentStyle={{
                    background: "#0b1522",
                    border: "1px solid #243348",
                    borderRadius: "4px",
                    color: "#e7eef7"
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="kbps"
                  stroke="#5ad7c5"
                  strokeWidth={2}
                  fill="url(#trafficFill)"
                  name="Observed Kbps"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>


        <section className="traffic-panel wire-panel">
          <div className="traffic-panel-heading">
            <div>
              <span>SENSOR PROFILE</span>
              <h2>Wire Status</h2>
            </div>

            <Server size={19} />
          </div>


          <div className="wire-status-list">
            <div className="wire-status-row">
              <span>Interface</span>
              <strong>enp2s0</strong>
            </div>

            <div className="wire-status-row">
              <span>Sensor</span>
              <strong>{sensor?.ip_address || "Sensor IP unavailable"}</strong>
            </div>

            <div className="wire-status-row">
              <span>Capture Window</span>
              <strong>
                {latest?.duration_seconds || 20}s
              </strong>
            </div>

            <div className="wire-status-row">
              <span>Stored Samples</span>
              <strong>
                {traffic.length}
              </strong>
            </div>

            <div className="wire-status-row">
              <span>Last Capture</span>
              <strong>
                {latest
                  ? formatTime(
                      latest.captured_at
                    )
                  : "No capture"}
              </strong>
            </div>

            <div className="wire-status-row">
              <span>Collection Mode</span>
              <strong className="wire-passive">
                PASSIVE
              </strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default TrafficPage
