"use client";

import { Puck, type Data } from "@measured/puck";
import "@measured/puck/puck.css";
import config from "../../puck.config";
import { saveData, getData } from "../actions";
import { useEffect, useState } from "react";

export default function EditorPage() {
  const [initialData, setInitialData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await getData();
      if (data) {
        setInitialData(data);
      } else {
        setInitialData({
          content: [],
          root: { props: { title: "" } },
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return <div className="p-10 text-center">載入編輯器中...</div>;
  }

  return (
    <Puck
      config={config}
      data={initialData || { content: [], root: {} }}
      onPublish={async (data) => {
        await saveData(data);
        alert("儲存成功！");
      }}
      overrides={{
        headerActions: ({ children }) => (
          <div className="flex gap-2">
            {children} 
            {/* The default children include the Publish button, 
                but we can inject more if needed. 
                Puck's default 'Publish' button triggers onPublish.
            */}
          </div>
        ),
      }}
    />
  );
}
