export default function NotificationsPanel({ notifications }) {
    if (!notifications || notifications.length === 0) return <p>No notifications</p>;
  
    return (
      <div className="bg-gray-50 p-4 rounded shadow-md border border-gray-200">
        <h3 className="font-bold mb-2">Notifications</h3>
        <ul className="space-y-2">
          {notifications.map((n, idx) => (
            <li key={idx} className="p-2 bg-white rounded border">
              {n.message} <span className="text-gray-400 text-sm">({new Date(n.timestamp).toLocaleTimeString()})</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  