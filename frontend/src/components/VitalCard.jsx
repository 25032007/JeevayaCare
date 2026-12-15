import Icon from "./Icon";

function getBadge(level, dangerDirection) {
  if (level === "normal") {
    return { icon: "check", text: "Normal" };
  }
  if (level === "caution") {
    return { icon: "alert", text: "Caution" };
  }
  if (level === "danger") {
    return dangerDirection === "low"
      ? { icon: "down", text: "Low" }
      : { icon: "up", text: "High" };
  }
  return null;
}

// level is optional: steps and sleep have no thresholds, so no badge is shown.
function VitalCard({ label, value, unit, level, icon, dangerDirection }) {
  const cardClass = level ? `vital-card vital-card-${level}` : "vital-card";
  const badge = getBadge(level, dangerDirection);

  return (
    <article className={cardClass}>
      <div className="vital-label">
        <span className="vital-icon">
          <Icon name={icon} size={24} />
        </span>
        <span>{label}</span>
      </div>

      <div className="vital-reading">
        <span className="vital-value">{value}</span>
        {unit && <span className="vital-unit">{unit}</span>}
      </div>

      {badge && (
        <span className={`status-badge status-badge-${level}`}>
          <Icon name={badge.icon} size={16} />
          {badge.text}
        </span>
      )}
    </article>
  );
}

export default VitalCard;
