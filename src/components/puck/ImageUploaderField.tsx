"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { colors } from "@/components/puck/theme";

const UPLOAD_URL = "/api/files/upload"; // 改成你的圖片上傳 API

type UploadResponse = {
    url: string;
    name?: string;
    width?: number;
    height?: number;
    contentType?: string;
};

export function ImageUploaderField({
                                       value,
                                       onChange,
                                   }: {
    value: string; // imageUrl
    onChange: (nextUrl: string) => void;
}) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const inputId = useId();
    const hintId = useId();
    const liveId = useId();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>("");
    const [status, setStatus] = useState<string>("");

    const accept = useMemo(() => ["image/*"].join(","), []);

    async function uploadOne(file: File): Promise<UploadResponse> {
        const fd = new FormData();
        fd.append("file", file);

        const res = await fetch(UPLOAD_URL, { method: "POST", body: fd });
        if (!res.ok) throw new Error(`上傳失敗 (${res.status})`);

        return (await res.json()) as UploadResponse;
    }

    async function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setError("");
        setStatus(`正在上傳：${file.name}`);

        try {
            const data = await uploadOne(file);
            if (!data?.url) throw new Error("後端未回傳圖片網址（url）");

            onChange(data.url);
            setStatus("上傳完成，已更新圖片。");
        } catch (err: any) {
            setError(err?.message ?? "上傳失敗");
            setStatus("上傳失敗，請稍後再試。");
        } finally {
            setLoading(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    }

    function clear() {
        onChange("");
        setStatus("已移除圖片。");
    }

    return (
        <div className="grid gap-3">
            <div id={liveId} aria-live="polite" className="sr-only">
                {status}
            </div>

            <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
                {/* 可整塊點擊上傳 */}
                <label
                    htmlFor={inputId}
                    className="block cursor-pointer p-4 focus:outline-none focus:ring-2 focus:ring-offset-2"
                    style={{ outlineColor: colors.accentFocus, backgroundColor: colors.bgPrimary }}
                    aria-describedby={hintId}
                    aria-disabled={loading ? "true" : "false"}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-base font-bold" style={{ color: colors.textPrimary }}>
                                圖片上傳
                            </div>
                            <p id={hintId} className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
                                請選擇一張圖片。上傳後會自動更新圖片網址。
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
              <span
                  className="inline-flex items-center justify-center px-5 py-3 rounded-lg text-base font-semibold min-h-11 min-w-[44px]"
                  style={{ backgroundColor: colors.accent, color: colors.bgPrimary }}
                  aria-hidden="true"
              >
                {loading ? "上傳中…" : "選擇圖片"}
              </span>

                            {value ? (
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center px-5 py-3 rounded-lg text-base font-semibold min-h-11 min-w-[44px] focus:outline-none focus:ring-2 focus:ring-offset-2 motion-reduce:transition-none"
                                    style={{
                                        backgroundColor: "transparent",
                                        color: colors.error,
                                        border: `2px solid ${colors.error}`,
                                    }}
                                    aria-label="移除目前圖片"
                                    onClick={(e) => {
                                        // 避免觸發 label 重新選圖
                                        e.preventDefault();
                                        e.stopPropagation();
                                        clear();
                                    }}
                                    disabled={loading}
                                >
                                    移除
                                </button>
                            ) : null}
                        </div>
                    </div>

                    {/* 預覽區 */}
                    <div className="mt-4">
                        {value ? (
                            <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${colors.borderLight}` }}>
                                <img
                                    src={value}
                                    alt="已上傳圖片預覽"
                                    className="w-full h-auto"
                                    loading="lazy"
                                />
                            </div>
                        ) : (
                            <div
                                className="rounded-lg p-4 text-sm"
                                style={{ backgroundColor: colors.bgSecondary, color: colors.textSecondary }}
                            >
                                尚未上傳圖片。
                            </div>
                        )}
                    </div>
                </label>

                <input
                    id={inputId}
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    onChange={handlePick}
                    disabled={loading}
                    className="sr-only"
                    aria-describedby={hintId}
                />

                {error ? (
                    <div className="p-4" role="alert" aria-live="assertive">
                        <div
                            className="rounded-md p-3 text-sm"
                            style={{
                                backgroundColor: "#ffebee",
                                color: colors.textPrimary,
                                borderLeft: `4px solid ${colors.error}`,
                            }}
                        >
                            {error}
                        </div>
                    </div>
                ) : null}
            </div>

            {/* 目前網址（可複製） */}
            <div className="rounded-lg p-3" style={{ backgroundColor: colors.bgSecondary }}>
                <div className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                    目前圖片網址
                </div>
                <div className="mt-1 text-sm break-all" style={{ color: colors.textSecondary }}>
                    {value || "—"}
                </div>
            </div>
        </div>
    );
}
