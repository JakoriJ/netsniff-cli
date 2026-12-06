import { useEffect, useMemo, useState } from "react"
import TrafficPage from "./components/TrafficPage"
import AlertsPage from "./components/AlertsPage"
import PoliciesPage from "./components/PoliciesPage"
import AdministrationPage from "./components/AdministrationPage"
import ResponseCenterPage from "./components/ResponseCenterPage"

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Cpu,
  Gauge,
  LayoutDashboard,
  Network,
  Search,
  Server,
  Settings,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal
} from "lucide-react"

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts"

import {
  getDevices,
  getEvents,
  getHealth
} from "./api"

import DevicesPage from "./components/DevicesPage"

import "./App.css"


function App() {
  const [events, setEvents] = useState([])
  const [devices, setDevices] = useState([])
  const [sensorOnline, setSensorOnline] = useState(false)
  const [search, setSearch] = useState("")
  const [error, setError] = useState("")
  const [activePage, setActivePage] = useState("overview")


  async function loadDashboard() {
    try {
      const [
        eventData,
        healthData,
        deviceData
      ] = await Promise.all([
        getEvents(),
        getHealth(),
        getDevices()
      ])

      setEvents(eventData)
      setDevices(deviceData)

      setSensorOnline(
        healthData.status === "healthy"
      )

      setError("")
    } catch (err) {
      console.error(err)

      setSensorOnline(false)

      setError(
        "Unable to reach the NetSniff backend."
      )
    }
  }


  useEffect(() => {
    loadDashboard()

    const refresh = setInterval(
      loadDashboard,
      5000
    )

    return () => clearInterval(refresh)
  }, [])


  const filteredEvents = useMemo(() => {
    const term = search
      .toLowerCase()
      .trim()

    if (!term) {
      return events
    }

    return events.filter((event) => {
      const values = [
        event.event_type,
        event.severity,
        event.source_ip,
        event.destination_ip,
        event.protocol,
        event.description
      ]

      return values
        .filter(Boolean)
        .some((value) =>
          String(value)
            .toLowerCase()
            .includes(term)
        )
    })
  }, [events, search])


  const latestSeverity =
    events.length > 0
      ? events[0].severity
      : "NONE"


  const onlineDevices =
    devices.filter(
      (device) => device.is_online
    ).length


  const severityData = useMemo(() => {
    const counts = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0
    }

    events.forEach((event) => {
      if (
        counts[event.severity] !== undefined
      ) {
        counts[event.severity]++
      }
    })

    return [
      {
        name: "High",
        value: counts.HIGH,
        color: "#ff6677"
      },
      {
        name: "Medium",
        value: counts.MEDIUM,
        color: "#ffba55"
      },
      {
        name: "Low",
        value: counts.LOW,
        color: "#43dab1"
      }
    ]
  }, [events])


  const activityData = useMemo(() => {
    const hours = {}

    events.forEach((event) => {
      const date =
        new Date(event.timestamp)

      const time =
        date.toLocaleTimeString(
          [],
          {
            hour: "numeric"
          }
        )

      hours[time] =
        (hours[time] || 0) + 1
    })

    return Object.entries(hours)
      .map(([time, count]) => ({
        time,
        events: count
      }))
      .reverse()
  }, [events])


  const topSources = useMemo(() => {
    const counts = {}

    events.forEach((event) => {
      if (!event.source_ip) {
        return
      }

      counts[event.source_ip] =
        (counts[event.source_ip] || 0) + 1
    })

    return Object.entries(counts)
      .map(([ip, count]) => ({
        ip,
        count
      }))
      .sort(
        (a, b) =>
          b.count - a.count
      )
      .slice(0, 5)
  }, [events])


  const maxSourceCount =
    topSources.length > 0
      ? topSources[0].count
      : 1


  function showPage(page) {
    setActivePage(page)

    window.scrollTo(
      0,
      0
    )
  }


  function handleDeviceRenamed(
    updatedDevice
  ) {
    setDevices((currentDevices) =>
      currentDevices.map((device) =>
        device.id === updatedDevice.id
          ? updatedDevice
          : device
      )
    )
  }


  function handleEventUpdated(
    updatedEvent
  ) {
    setEvents((currentEvents) =>
      currentEvents.map((event) =>
        event.id === updatedEvent.id
          ? updatedEvent
          : event
      )
    )
  }


  return (
    <div className="app-shell">

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <ShieldCheck size={29} />
          </div>

          <div>
            <h1>
              NetSniff
            </h1>

            <p>
              Security Monitor
            </p>
          </div>

        </div>


        <nav>

          <button
            className={
              activePage === "overview"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("overview")
            }
          >
            <LayoutDashboard size={19} />

            Overview
          </button>


          <button
            className={
              activePage === "alerts"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("alerts")
            }
          >
            <Bell size={19} />

            Alerts

            <span className="nav-badge">
              {events.length}
            </span>
          </button>


          <button
            className={
              activePage === "devices"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("devices")
            }
          >
            <Server size={19} />

            Devices
          </button>


          <button
            className={
              activePage === "traffic"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("traffic")
            }
          >
            <Network size={19} />

            Traffic
          </button>


          <button
            className="nav-item"
            onClick={() =>
              showPage("overview")
            }
          >
            <BarChart3 size={19} />

            Analytics
          </button>


          <button
            className={
              activePage === "policies"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("policies")
            }
          >
            <SlidersHorizontal size={19} />

            Policies
          </button>


          <button
            className={
              activePage === "responses"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("responses")
            }
          >
            <ShieldAlert size={19} />

            Response Center
          </button>


          <button
            className={
              activePage === "administration"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() =>
              showPage("administration")
            }
          >
            <Settings2 size={19} />

            Administration
          </button>


          <a
            className="nav-item"
            href="/docs"
            target="_blank"
            rel="noreferrer"
          >
            <Settings size={19} />

            API
          </a>

        </nav>


        <div className="sidebar-bottom">

          <div className="sidebar-sensor">

            <span
              className={
                sensorOnline
                  ? "live-dot online"
                  : "live-dot offline"
              }
            ></span>

            <div>
              <strong>
                NetSniff Sensor
              </strong>

              <span>
                {
                  sensorOnline
                    ? "Running normally"
                    : "Offline"
                }
              </span>
            </div>

          </div>

        </div>

      </aside>


      <main className="main-content">

        {
          activePage === "devices" ? (

            <DevicesPage
              devices={devices}
              onDeviceRenamed={
                handleDeviceRenamed
              }
            />

          ) : activePage === "traffic" ? (

            <TrafficPage
              devices={devices}
              sensorOnline={
                sensorOnline
              }
            />

          ) : activePage === "alerts" ? (

            <AlertsPage
              events={events}
              onEventUpdated={
                handleEventUpdated
              }
            />

          ) : activePage === "policies" ? (

            <PoliciesPage />

          ) : activePage === "responses" ? (

            <ResponseCenterPage
              devices={devices}
            />

          ) : activePage === "administration" ? (

            <AdministrationPage />

          ) : (

            <>

              <header className="topbar">

                <div>

                  <h2>
                    Overview
                  </h2>

                  <p>
                    Real time network security monitoring and threat analytics
                  </p>

                </div>


                <div className="header-actions">

                  <div className="search-box">

                    <Search size={18} />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(
                          event.target.value
                        )
                      }
                      placeholder="Search events, IPs, protocols..."
                    />

                  </div>


                  <div className="sensor-pill">

                    <span
                      className={
                        sensorOnline
                          ? "live-dot online"
                          : "live-dot offline"
                      }
                    ></span>

                    {
                      sensorOnline
                        ? "Sensor Online"
                        : "Sensor Offline"
                    }

                  </div>

                </div>

              </header>


              {
                error && (

                  <div className="error-banner">
                    {error}
                  </div>

                )
              }


              {
                activePage === "overview" && (

                  <>

                    <section className="stat-grid">

                      <div className="stat-card">

                        <div className="stat-icon green">
                          <Gauge size={25} />
                        </div>

                        <div>

                          <span>
                            Sensor Status
                          </span>

                          <strong className="green-text">
                            {
                              sensorOnline
                                ? "ONLINE"
                                : "OFFLINE"
                            }
                          </strong>

                        </div>

                      </div>


                      <div className="stat-card">

                        <div className="stat-icon blue">
                          <Activity size={25} />
                        </div>

                        <div>

                          <span>
                            Total Events
                          </span>

                          <strong>
                            {events.length}
                          </strong>

                        </div>

                      </div>


                      <div className="stat-card">

                        <div className="stat-icon amber">
                          <AlertTriangle size={25} />
                        </div>

                        <div>

                          <span>
                            Latest Severity
                          </span>

                          <strong
                            className={
                              `severity-text ${latestSeverity.toLowerCase()}`
                            }
                          >
                            {latestSeverity}
                          </strong>

                        </div>

                      </div>


                      <div className="stat-card">

                        <div className="stat-icon purple">
                          <Cpu size={25} />
                        </div>

                        <div>

                          <span>
                            Online Devices
                          </span>

                          <strong>
                            {onlineDevices}
                          </strong>

                        </div>

                      </div>

                    </section>


                    <section className="analytics-grid">

                      <div className="panel activity-panel">

                        <div className="panel-heading">

                          <div>

                            <h3>
                              Recent Security Activity
                            </h3>

                            <p>
                              Detected events over time
                            </p>

                          </div>


                          <span className="panel-chip">
                            Live Data
                          </span>

                        </div>


                        <div className="chart-wrapper">

                          <ResponsiveContainer
                            width="100%"
                            height="100%"
                          >

                            <AreaChart
                              data={activityData}
                            >

                              <defs>

                                <linearGradient
                                  id="activityGradient"
                                  x1="0"
                                  y1="0"
                                  x2="0"
                                  y2="1"
                                >

                                  <stop
                                    offset="0%"
                                    stopColor="#2dd4bf"
                                    stopOpacity={0.45}
                                  />

                                  <stop
                                    offset="100%"
                                    stopColor="#2dd4bf"
                                    stopOpacity={0}
                                  />

                                </linearGradient>

                              </defs>


                              <CartesianGrid
                                stroke="#1d2d3d"
                                vertical={false}
                              />


                              <XAxis
                                dataKey="time"
                                stroke="#66788a"
                                tickLine={false}
                                axisLine={false}
                              />


                              <YAxis
                                allowDecimals={
                                  false
                                }
                                stroke="#66788a"
                                tickLine={false}
                                axisLine={false}
                              />


                              <Tooltip
                                contentStyle={{
                                  background:
                                    "#101a25",
                                  border:
                                    "1px solid #26394c",
                                  borderRadius:
                                    "10px",
                                  color:
                                    "#eaf2f8"
                                }}
                              />


                              <Area
                                type="monotone"
                                dataKey="events"
                                stroke="#2dd4bf"
                                strokeWidth={3}
                                fill="url(#activityGradient)"
                              />

                            </AreaChart>

                          </ResponsiveContainer>

                        </div>

                      </div>


                      <div className="panel">

                        <div className="panel-heading">

                          <div>

                            <h3>
                              Severity Distribution
                            </h3>

                            <p>
                              Current alert levels
                            </p>

                          </div>

                        </div>


                        <div className="severity-layout">

                          <div className="severity-chart">

                            <ResponsiveContainer
                              width="100%"
                              height="100%"
                            >

                              <PieChart>

                                <Pie
                                  data={
                                    severityData
                                  }
                                  dataKey="value"
                                  innerRadius={62}
                                  outerRadius={83}
                                  paddingAngle={4}
                                >

                                  {
                                    severityData.map(
                                      (entry) => (

                                        <Cell
                                          key={
                                            entry.name
                                          }
                                          fill={
                                            entry.color
                                          }
                                        />

                                      )
                                    )
                                  }

                                </Pie>

                              </PieChart>

                            </ResponsiveContainer>


                            <div className="donut-center">

                              <strong>
                                {events.length}
                              </strong>

                              <span>
                                Events
                              </span>

                            </div>

                          </div>


                          <div className="severity-list">

                            {
                              severityData.map(
                                (item) => (

                                  <div
                                    className="severity-row"
                                    key={
                                      item.name
                                    }
                                  >

                                    <span
                                      className="severity-dot"
                                      style={{
                                        background:
                                          item.color
                                      }}
                                    ></span>

                                    <span>
                                      {item.name}
                                    </span>

                                    <strong>
                                      {item.value}
                                    </strong>

                                  </div>

                                )
                              )
                            }

                          </div>

                        </div>

                      </div>


                      <div className="panel top-sources">

                        <div className="panel-heading">

                          <div>

                            <h3>
                              Top Sources
                            </h3>

                            <p>
                              Most active alert sources
                            </p>

                          </div>

                        </div>


                        <div className="source-list">

                          {
                            topSources.map(
                              (source) => (

                                <div
                                  className="source-row"
                                  key={
                                    source.ip
                                  }
                                >

                                  <div className="source-meta">

                                    <span>
                                      {
                                        source.ip
                                      }
                                    </span>

                                    <strong>
                                      {
                                        source.count
                                      } events
                                    </strong>

                                  </div>


                                  <div className="source-track">

                                    <div
                                      className="source-fill"
                                      style={{
                                        width:
                                          `${(
                                            source.count /
                                            maxSourceCount
                                          ) * 100}%`
                                      }}
                                    ></div>

                                  </div>

                                </div>

                              )
                            )
                          }

                        </div>

                      </div>

                    </section>

                  </>

                )
              }


              <section className="panel alerts-panel">

                <div className="panel-heading">

                  <div>

                    <h3>
                      Recent Security Alerts
                    </h3>

                    <p>
                      Latest detected network security events
                    </p>

                  </div>


                  <span className="result-count">
                    {
                      filteredEvents.length
                    } results
                  </span>

                </div>


                <div className="table-wrapper">

                  <table>

                    <thead>

                      <tr>

                        <th>
                          Time
                        </th>

                        <th>
                          Severity
                        </th>

                        <th>
                          Event
                        </th>

                        <th>
                          Source
                        </th>

                        <th>
                          Destination
                        </th>

                        <th>
                          Protocol
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {
                        filteredEvents.map(
                          (event) => (

                            <tr
                              key={
                                event.id
                              }
                            >

                              <td className="time-cell">

                                {
                                  new Date(
                                    event.timestamp
                                  ).toLocaleString()
                                }

                              </td>


                              <td>

                                <span
                                  className={
                                    `severity-badge ${event.severity.toLowerCase()}`
                                  }
                                >
                                  {
                                    event.severity
                                  }
                                </span>

                              </td>


                              <td className="event-name">
                                {
                                  event.event_type
                                }
                              </td>


                              <td className="ip-cell">
                                {
                                  event.source_ip
                                }
                              </td>


                              <td className="ip-cell">
                                {
                                  event.destination_ip
                                }
                              </td>


                              <td>

                                <span className="protocol-badge">
                                  {
                                    event.protocol
                                  }
                                </span>

                              </td>

                            </tr>

                          )
                        )
                      }

                    </tbody>

                  </table>

                </div>

              </section>

            </>

          )
        }

      </main>

    </div>
  )
}


export default App