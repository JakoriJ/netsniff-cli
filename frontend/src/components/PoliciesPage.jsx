import { useEffect, useState } from "react"
import {
  Activity,
  Check,
  Clock3,
  Radar,
  Save,
  ShieldCheck,
  ShieldOff,
  SlidersHorizontal
} from "lucide-react"

import {
  getRules,
  updateRule
} from "../api"

import "./PoliciesPage.css"


function PoliciesPage() {
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")


  useEffect(() => {
    loadRules()
  }, [])


  async function loadRules() {
    try {
      setLoading(true)
      setError("")

      const data = await getRules()

      setRules(data)
    } catch (err) {
      console.error(err)

      setError(
        "Unable to load detection policies."
      )
    } finally {
      setLoading(false)
    }
  }


  function updateLocalRule(
    ruleKey,
    field,
    value
  ) {
    setRules((currentRules) =>
      currentRules.map((rule) =>
        rule.rule_key === ruleKey
          ? {
              ...rule,
              [field]: value
            }
          : rule
      )
    )
  }


  function updateRuleConfig(
    ruleKey,
    field,
    value
  ) {
    setRules((currentRules) =>
      currentRules.map((rule) => {
        if (rule.rule_key !== ruleKey) {
          return rule
        }

        return {
          ...rule,
          config: {
            ...(rule.config || {}),
            [field]: value
          }
        }
      })
    )
  }


  async function saveRule(rule) {
    try {
      setSaving(rule.rule_key)
      setMessage("")
      setError("")

      const updates = {
        enabled: rule.enabled,
        severity: rule.severity,
        threshold: rule.threshold,
        window_seconds: rule.window_seconds,
        cooldown_seconds: rule.cooldown_seconds,
        response_mode: rule.response_mode,
        config: rule.config || {}
      }

      const updated = await updateRule(
        rule.rule_key,
        updates
      )

      setRules((currentRules) =>
        currentRules.map((item) =>
          item.rule_key === updated.rule_key
            ? updated
            : item
        )
      )

      setMessage(
        `${updated.display_name} saved successfully.`
      )
    } catch (err) {
      console.error(err)

      setError(
        "Unable to save detection policy."
      )
    } finally {
      setSaving("")
    }
  }


  if (loading) {
    return (
      <div className="policies-loading">
        Loading detection policies...
      </div>
    )
  }


  return (
    <div className="policies-page">

      <header className="policies-header">

        <div>
          <div className="policies-eyebrow">
            SECURITY CONTROL / DETECTION ENGINE
          </div>

          <h1>
            Detection Policies
          </h1>

          <p>
            Configure how NetSniff detects suspicious network activity.
          </p>
        </div>


        <div className="policy-engine-status">
          <span className="policy-status-dot" />

          <div>
            <strong>
              Policy Engine Active
            </strong>

            <span>
              PostgreSQL controlled
            </span>
          </div>
        </div>

      </header>


      {message && (
        <div className="policy-message success">
          <Check size={15} />
          {message}
        </div>
      )}


      {error && (
        <div className="policy-message error">
          {error}
        </div>
      )}


      <section className="policy-summary">

        <div className="policy-summary-card">

          <ShieldCheck size={20} />

          <div>
            <span>
              Enabled Rules
            </span>

            <strong>
              {
                rules.filter(
                  (rule) => rule.enabled
                ).length
              }
            </strong>
          </div>

        </div>


        <div className="policy-summary-card">

          <ShieldOff size={20} />

          <div>
            <span>
              Disabled Rules
            </span>

            <strong>
              {
                rules.filter(
                  (rule) => !rule.enabled
                ).length
              }
            </strong>
          </div>

        </div>


        <div className="policy-summary-card">

          <Radar size={20} />

          <div>
            <span>
              Total Policies
            </span>

            <strong>
              {rules.length}
            </strong>
          </div>

        </div>


        <div className="policy-summary-card">

          <Clock3 size={20} />

          <div>
            <span>
              Rule Refresh
            </span>

            <strong>
              10 sec
            </strong>
          </div>

        </div>

      </section>


      <section className="policy-grid">

        {rules.map((rule) => (

          <article
            className="policy-card"
            key={rule.rule_key}
          >

            <div className="policy-card-header">

              <div className="policy-icon">
                <Activity size={18} />
              </div>


              <div className="policy-title">

                <span>
                  {rule.rule_key}
                </span>

                <h2>
                  {rule.display_name}
                </h2>

              </div>


              <label className="policy-switch">

                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={(event) =>
                    updateLocalRule(
                      rule.rule_key,
                      "enabled",
                      event.target.checked
                    )
                  }
                />

                <span className="policy-switch-track">
                  <span className="policy-switch-knob" />
                </span>

              </label>

            </div>


            <div className="policy-state">

              <span
                className={
                  rule.enabled
                    ? "enabled"
                    : "disabled"
                }
              >
                {
                  rule.enabled
                    ? "ENABLED"
                    : "DISABLED"
                }
              </span>

              <span>
                {rule.response_mode}
              </span>

            </div>


            <div className="policy-form">

              <label>
                <span>
                  Severity
                </span>

                <select
                  value={rule.severity}
                  onChange={(event) =>
                    updateLocalRule(
                      rule.rule_key,
                      "severity",
                      event.target.value
                    )
                  }
                >
                  <option value="LOW">
                    LOW
                  </option>

                  <option value="MEDIUM">
                    MEDIUM
                  </option>

                  <option value="HIGH">
                    HIGH
                  </option>

                  <option value="CRITICAL">
                    CRITICAL
                  </option>
                </select>
              </label>


              {rule.threshold !== null && (
                <label>
                  <span>
                    Threshold
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={rule.threshold ?? ""}
                    onChange={(event) =>
                      updateLocalRule(
                        rule.rule_key,
                        "threshold",
                        Number(event.target.value)
                      )
                    }
                  />
                </label>
              )}


              {rule.window_seconds !== null && (
                <label>
                  <span>
                    Detection Window
                  </span>

                  <div className="policy-input-unit">
                    <input
                      type="number"
                      min="1"
                      value={rule.window_seconds ?? ""}
                      onChange={(event) =>
                        updateLocalRule(
                          rule.rule_key,
                          "window_seconds",
                          Number(event.target.value)
                        )
                      }
                    />

                    <small>
                      sec
                    </small>
                  </div>
                </label>
              )}


              {rule.cooldown_seconds !== null && (
                <label>
                  <span>
                    Alert Cooldown
                  </span>

                  <div className="policy-input-unit">
                    <input
                      type="number"
                      min="0"
                      value={rule.cooldown_seconds ?? ""}
                      onChange={(event) =>
                        updateLocalRule(
                          rule.rule_key,
                          "cooldown_seconds",
                          Number(event.target.value)
                        )
                      }
                    />

                    <small>
                      sec
                    </small>
                  </div>
                </label>
              )}


              <label>
                <span>
                  Response Mode
                </span>

                <select
                  value={rule.response_mode}
                  onChange={(event) =>
                    updateLocalRule(
                      rule.rule_key,
                      "response_mode",
                      event.target.value
                    )
                  }
                >
                  <option value="ALERT_ONLY">
                    ALERT ONLY
                  </option>

                  <option value="ASK_BEFORE_BLOCKING">
                    ASK BEFORE BLOCKING
                  </option>

                  <option
                    value="AUTO_BLOCK"
                    disabled
                  >
                    AUTO BLOCK
                  </option>
                </select>

                <small className="policy-help">
                  Automatic blocking remains disabled until firewall enforcement is configured.
                </small>
              </label>


              {rule.rule_key === "ARP_SPOOFING" && (
                <label className="policy-full-field">

                  <span>
                    Ignored Sender IPs
                  </span>

                  <textarea
                    value={
                      (
                        rule.config?.ignore_sender_ips ||
                        []
                      ).join("\n")
                    }
                    onChange={(event) =>
                      updateRuleConfig(
                        rule.rule_key,
                        "ignore_sender_ips",
                        event.target.value
                          .split("\n")
                          .map((value) =>
                            value.trim()
                          )
                          .filter(Boolean)
                      )
                    }
                  />

                  <small className="policy-help">
                    One IP address per line.
                  </small>

                </label>
              )}

            </div>


            <div className="policy-card-footer">

              <div className="policy-meta">

                <SlidersHorizontal size={14} />

                Database controlled policy

              </div>


              <button
                className="policy-save-button"
                onClick={() => saveRule(rule)}
                disabled={
                  saving === rule.rule_key
                }
              >

                <Save size={15} />

                {
                  saving === rule.rule_key
                    ? "Saving..."
                    : "Save Policy"
                }

              </button>

            </div>

          </article>

        ))}

      </section>

    </div>
  )
}

export default PoliciesPage