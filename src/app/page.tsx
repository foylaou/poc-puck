'use client';

import { Render, type Data } from "@measured/puck";
import config from "../puck.config";
import { getData } from "./actions";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Page() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const fetchedData = await getData();
      setData(fetchedData as Data);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center">
        <div className="text-lg">載入中...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold mb-4">尚未建立內容</h1>
        <Link
          href="/editor"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          前往編輯器建立
        </Link>
      </div>
    );
  }

  return (

    <main>
       <Render config={config} data={data} />

       <div className="fixed bottom-4 right-4 z-50">
         <Link
           href="/editor"
           className="bg-gray-900 text-white px-4 py-2 rounded-full shadow-lg hover:bg-gray-800 transition-all text-sm font-medium"
         >
           ✏️ 編輯此頁面
         </Link>
       </div>
    </main>
  );
}