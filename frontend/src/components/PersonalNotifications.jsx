import React from "react";
import { Link } from "react-router-dom";

export default function PersonalNotifications({ items = [], save, run, t }) {
  if (!items.length) return null;
  return <section aria-label={t("Personal notifications")}>
    <div className="line"><h2>{t("Personal notifications")}</h2>
      <button onClick={() => run(() => save("notifications/read-all", {}))}>{t("Mark all as read")}</button>
    </div>
    {items.map(item => <article key={item.id}>
      <strong>{item.text}</strong> · {t(item.read ? "Read" : "Unread")}
      {item.link && <> · <Link to={item.link}>{t("View")}</Link></>}
      <button onClick={() => run(() => save(`notifications/${item.id}`, {read: !item.read}, "PATCH"))}>
        {t(item.read ? "Mark unread" : "Mark read")}
      </button>
    </article>)}
  </section>;
}
