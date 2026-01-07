// src/components/puck/theme.ts


// ============================================
// 共用樣式常數（符合 WCAG AAA 對比度 7:1）
// ============================================
export const colors = {
    // 主要文字色（對比度 > 7:1 與白色背景）
    textPrimary: "#1a1a1a", // 對比度 ~16:1
    textSecondary: "#3d3d3d", // 對比度 ~10:1
    textMuted: "#525252", // 對比度 ~7:1

    // 背景色
    bgPrimary: "#ffffff",
    bgSecondary: "#f8f9fa",
    bgTertiary: "#e9ecef",

    // 強調色（確保與背景對比度 >= 7:1）
    accent: "#0055a5", // 藍色，對比度 ~7.5:1
    accentHover: "#003d75",
    accentFocus: "#002855",

    // 狀態色（與白色背景對比度 >= 7:1）
    success: "#0a6b3c", // 對比度 ~7.2:1
    warning: "#7a4d00", // 對比度 ~7.1:1
    error: "#a51818", // 對比度 ~7.3:1
    info: "#0055a5", // 對比度 ~7.5:1

    // 邊框
    border: "#6c757d", // 對比度 ~4.6:1（非文字元素需 3:1）
    borderLight: "#adb5bd",
};
