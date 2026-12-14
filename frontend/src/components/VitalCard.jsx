function getBadgeLabel(level, dangerLabel) {
  if (level === "normal") {
    return "✔ Normal";
  }
  if (level === "caution") {
    return "⚠ Caution";
  }
  if (level === "danger") {
    return dangerLabel || "▲ High";
  }
  return "";
}

function VitalCard({ label, value, unit, level, icon, dangerLabel }) {
  const cardClass = level ? `vital-card vital-card-${level}` : "vital-card";
  const badgeLabel = getBadgeLabel(level, dangerLabel);

  return (
    <article className={cardClass}>
      <div className="vital-header">
        <span className="vital-label">
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>{label}</span>
        </span>
      </div>

      <div className="vital-reading">
        <span className="vital-value">{value}</span>
        {unit && <span className="vital-unit">{unit}</span>}
      </div>

      {level && (
        <span className={`status-badge status-badge-${level}`}>
          {badgeLabel}
        </span>
      )}
    </article>
  );
}

export default VitalCard;
