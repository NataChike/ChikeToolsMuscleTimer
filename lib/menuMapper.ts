import type { Menu } from "@/models/Menu";
import type { Step } from "@/models/Step";

// muscle_timer_menu テーブルの1行（DB側はsnake_case）
export type MenuRow = {
    id: string;
    user_id: string;
    name: string;
    set_count: number;
    prepare_minutes: number;
    prepare_seconds: number;
    rest_set_minutes: number;
    rest_set_seconds: number;
    steps: Step[];
    created_at: string;
};

// フロントに返すメニュー（Menu型 + id / createdAt）
export type MenuResponse = Menu & {
    id: string;
    createdAt: string;
};

// DBの行 → フロント向けのレスポンス形式に変換
export function toMenuResponse(row: MenuRow): MenuResponse {
    return {
        id: row.id,
        name: row.name,
        setCount: row.set_count,
        prepareMinutes: row.prepare_minutes,
        prepareSeconds: row.prepare_seconds,
        restSetMinutes: row.rest_set_minutes,
        restSetSeconds: row.rest_set_seconds,
        steps: row.steps,
        createdAt: row.created_at,
    };
}

// フロントから受け取ったMenu → DBへのinsert用ペイロード（snake_case）に変換
export function toInsertPayload(menu: Menu, userId: string) {
    return {
        user_id: userId,
        name: menu.name,
        set_count: menu.setCount,
        prepare_minutes: menu.prepareMinutes,
        prepare_seconds: menu.prepareSeconds,
        rest_set_minutes: menu.restSetMinutes,
        rest_set_seconds: menu.restSetSeconds,
        steps: menu.steps,
    };
}

// リクエストボディが最低限Menuとして必要な形になっているかを確認する
export function isValidMenuPayload(body: unknown): body is Menu {
    if (typeof body !== "object" || body === null) return false;

    const menu = body as Record<string, unknown>;

    if (typeof menu.name !== "string") return false;
    if (typeof menu.setCount !== "number") return false;
    if (typeof menu.prepareMinutes !== "number") return false;
    if (typeof menu.prepareSeconds !== "number") return false;
    if (typeof menu.restSetMinutes !== "number") return false;
    if (typeof menu.restSetSeconds !== "number") return false;
    if (!Array.isArray(menu.steps)) return false;

    return menu.steps.every((step) => {
        if (typeof step !== "object" || step === null) return false;
        const s = step as Record<string, unknown>;
        return (
            typeof s.name === "string" &&
            typeof s.workMinutes === "number" &&
            typeof s.workSeconds === "number" &&
            typeof s.restMinutes === "number" &&
            typeof s.restSeconds === "number" &&
            typeof s.memo === "string"
        );
    });
}