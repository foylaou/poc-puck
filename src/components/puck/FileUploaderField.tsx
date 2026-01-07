"use client";

import React, { useId, useMemo, useRef, useState } from "react";
import { colors } from "@/components/puck/theme";

type FileType = "image" | "pdf" | "doc" | "xls" | "ppt" | "zip" | "other";

export type UploadedFile = {
    id: string;
    name: string;
    url: string;
    size: string;
    type: FileType;
};

const UPLOAD_URL = "/api/files/upload"; // 改成後端實際路徑

function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const units = ["B", "KB", "MB", "GB", "TB"];
    let b = bytes;
    let i = 0;
    while (b >= 1024 && i < units.length - 1) {
        b /= 1024;
        i += 1;
    }
    const fixed = i === 0 ? 0 : b < 10 ? 1 : 0;
    return `${b.toFixed(fixed)}${units[i]}`;
}

function inferType(fileName: string, mime?: string): FileType {
    const lower = (fileName || "").toLowerCase();
    if (mime?.startsWith("image/")) return "image";
    if (lower.endsWith(".pdf")) return "pdf";
    if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "doc";
    if (lower.endsWith(".xls") || lower.endsWith(".xlsx") || lower.endsWith(".csv")) return "xls";
    if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) return "ppt";
    if (lower.endsWith(".zip") || lower.endsWith(".rar") || lower.endsWith(".7z")) return "zip";
    return "other";
}

export function FileUploaderField({
                                      value,
                                      onChange,
                                  }: {
    value: UploadedFile[];
    onChange: (next: UploadedFile[]) => void;
}) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const hintId = useId();
    const liveId = useId();
    const inputId = useId();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>("");
    const [status, setStatus] = useState<string>("");

    const count = value?.length ?? 0;

    const accept = useMemo(() => {
        // 你可以依需求調整允許格式
        return [
            ".pdf",
            ".doc",
            ".docx",
            ".xls",
            ".xlsx",
            ".ppt",
            ".pptx",
            ".zip",
            ".rar",
            ".7z",
            "image/*",
        ].join(",");
    }, []);

    async function uploadOne(file: File): Promise<UploadedFile> {
        const fd = new FormData();
        fd.append("file", file);

        const res = await fetch(UPLOAD_URL, { method: "POST", body: fd });
        if (!res.ok) throw new Error(`上傳失敗 (${res.status})`);

        const data: any = await res.json();

        const url: string = data.url;
        const name: string = data.name || file.name;

        const size: string =
            typeof data.size === "number"
                ? formatBytes(data.size)
                : typeof data.size === "string"
                    ? data.size
                    : formatBytes(file.size);

        const type: FileType =
            (data.type as FileType) || inferType(name, data.contentType || file.type);

        return {
            id: crypto.randomUUID(),
            name,
            url,
            size,
            type,
        };
    }

    async function handlePickFiles(e: React.ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        if (!files.length) return;

        setLoading(true);
        setError("");
        setStatus(`開始上傳 ${files.length} 個檔案。`);

        try {
            const uploaded: UploadedFile[] = [];
            for (const f of files) {
                setStatus(`正在上傳：${f.name}`);
                uploaded.push(await uploadOne(f));
            }
            onChange([...(value ?? []), ...uploaded]);
            setStatus(`上傳完成，已新增 ${uploaded.length} 個檔案。`);
        } catch (err: any) {
            setError(err?.message ?? "上傳失敗");
            setStatus("上傳失敗，請稍後再試。");
        } finally {
            setLoading(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    }

    function remove(id: string) {
        const next = (value ?? []).filter((x) => x.id !== id);
        onChange(next);
        setStatus("已移除檔案。");
    }

    function clearAll() {
        onChange([]);
        setStatus("已清空所有檔案。");
    }

    return (
        <div className="max-w-3xl mx-auto px-6">
            {/* 狀態宣告區（螢幕閱讀器可即時讀出） */}
            <div id={liveId} aria-live="polite" className="sr-only">
                {status}
            </div>

            {/* 外框：比照 FileDownloads 的容器外觀 */}
            <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
                {/* 上傳區（可整塊點擊） */}
                <div style={{ backgroundColor: colors.bgPrimary }}>
                    <label
                        htmlFor={inputId}
                        className="block cursor-pointer p-6 focus:outline-none focus:ring-2 focus:ring-offset-2"
                        style={{ outlineColor: colors.accentFocus }}
                        aria-describedby={hintId}
                        aria-disabled={loading ? "true" : "false"}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-base font-bold" style={{ color: colors.textPrimary }}>
                                    上傳檔案
                                </div>
                                <p id={hintId} className="mt-2 text-sm" style={{ color: colors.textSecondary }}>
                                    可一次選取多個檔案。上傳完成後會自動加入清單。支援 PDF、Office、壓縮檔與圖片。
                                </p>
                                <p className="mt-2 text-sm" style={{ color: colors.textMuted }}>
                                    目前已加入：<span className="font-semibold">{count}</span> 個檔案
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* 視覺按鈕（整塊 label 可點，這顆只是提示） */}
                                <span
                                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold min-h-11 min-w-[44px]"
                                    style={{ backgroundColor: colors.accent, color: colors.bgPrimary }}
                                    aria-hidden="true"
                                >
                                    {loading ? "上傳中…" : "選擇檔案"}
                                </span>

                                {count > 0 ? (
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold min-h-11 min-w-[44px] focus:outline-none focus:ring-2 focus:ring-offset-2 motion-reduce:transition-none"
                                        style={{
                                            backgroundColor: "transparent",
                                            color: colors.error,
                                            border: `2px solid ${colors.error}`,
                                        }}
                                        aria-label="清空所有已上傳檔案"
                                        onClick={(e) => {
                                            // 阻止 label 觸發選檔
                                            e.preventDefault();
                                            e.stopPropagation();
                                            clearAll();
                                        }}
                                        disabled={loading}
                                    >
                                        清空
                                    </button>
                                ) : null}
                            </div>
                        </div>
                    </label>

                    <input
                        id={inputId}
                        ref={inputRef}
                        type="file"
                        multiple
                        accept={accept}
                        onChange={handlePickFiles}
                        disabled={loading}
                        className="sr-only"
                        aria-describedby={hintId}
                    />

                    {error ? (
                        <div
                            className="px-6 pb-6"
                            role="alert"
                            aria-live="assertive"
                        >
                            <div
                                className="rounded-md p-4 text-sm"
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

                {/* 檔案清單：也比照 FileDownloads 的 list 外觀 */}
                {count > 0 ? (
                    <ul className="divide-y" style={{ backgroundColor: colors.bgPrimary }}>
                        {value.map((f, idx) => (
                            <li key={f.id || `${idx}`} className="p-5">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="text-base font-semibold truncate" style={{ color: colors.textPrimary }}>
                                            {f.name || "未命名檔案"}
                                        </div>
                                        <div className="text-sm mt-1" style={{ color: colors.textMuted }}>
                                            {f.type ? f.type.toUpperCase() : "檔案"}
                                            {f.size ? ` · ${f.size}` : ""}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {f.url ? (
                                            <a
                                                href={f.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center justify-center px-5 py-3 rounded-lg text-xs font-semibold min-h-11 min-w-[44px] focus:outline-none focus:ring-2 focus:ring-offset-2 motion-reduce:transition-none"
                                                style={{
                                                    backgroundColor: "transparent",
                                                    color: colors.accent,
                                                    border: `2px solid ${colors.accent}`,
                                                }}
                                                aria-label={`開啟檔案連結：${f.name || "附件"}`}
                                                onClick={(e) => {
                                                    // 在 label 外層已結束，這裡不必阻止
                                                    // 但保留清楚語義
                                                }}
                                            >
                                                開啟
                                            </a>
                                        ) : null}

                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center px-5 py-3 rounded-lg text-xs font-semibold min-h-11 min-w-[44px] focus:outline-none focus:ring-2 focus:ring-offset-2 motion-reduce:transition-none"
                                            style={{ backgroundColor: colors.error, color: colors.bgPrimary }}
                                            aria-label={`刪除檔案：${f.name || "未命名檔案"}`}
                                            onClick={() => remove(f.id)}
                                            disabled={loading}
                                        >
                                            刪除
                                        </button>
                                    </div>
                                </div>

                                {!f.url ? (
                                    <p className="mt-3 text-sm" style={{ color: colors.error }}>
                                        此檔案缺少 URL，請補上連結才能下載。
                                    </p>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="p-6" style={{ backgroundColor: colors.bgSecondary }}>
                        <p className="text-base" style={{ color: colors.textSecondary }}>
                            尚未新增檔案。
                        </p>
                    </div>
                )}
            </div>
        </div>
    );

}
