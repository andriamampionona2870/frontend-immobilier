import React, { useEffect, useState } from 'react';

interface Notification {
  id: number;
  title: string;
  text: string;
}

const NotificationBell: React.FC<{ userId: number }> = ({ userId }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/notifications/`);

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      setNotifications((prev) => [data, ...prev]);
    };

    ws.onclose = () => console.log("WebSocket closed");

    return () => ws.close();
  }, []);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}>
        🔔
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg p-4 z-50">
          {notifications.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune notification</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="border-b border-gray-200 p-2 hover:bg-gray-100">
                <p className="font-bold">{n.title}</p>
                <p className="text-sm">{n.text}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
