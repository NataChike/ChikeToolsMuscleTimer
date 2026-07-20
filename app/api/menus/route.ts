import { NextResponse } from "next/server";
import {
    getAuthenticatedUserId,
    SupabaseConfigError,
    SupabaseRequestError,
    supabaseServiceRequest,
} from "@/lib/supabaseRest";

import {
    isValidMenuPayload,
    toInsertPayload,
    toMenuResponse,
    type MenuRow,
} from "@/lib/menuMapper";

// GET /api/menus
// ログイン中のユーザーのメニュー一覧を取得する
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUserId(request);
        if (!userId) {
            return NextResponse.json(
                { error: "認証情報が無効です" },
                { status: 401 }
            );
        }

        const rows = (await supabaseServiceRequest(
            `user_id=eq.${userId}&order=created_at.desc`,
            { method: "GET" }
        )) as MenuRow[];

        return NextResponse.json(rows.map(toMenuResponse));
    } catch (error) {
        return handleError(error);
    }
}

// POST /api/menus
// メニューを新規追加する
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUserId(request);
        if (!userId) {
            return NextResponse.json(
                { error: "認証情報が無効です" },
                { status: 401 }
            );
        }

        const body = await request.json().catch(() => null);
        if (!isValidMenuPayload(body)) {
            return NextResponse.json(
                { error: "メニューの形式が正しくありません" },
                { status: 400 }
            );
        }

        const rows = (await supabaseServiceRequest(undefined, {
            method: "POST",
            headers: {
                // 作成した行をそのままレスポンスとして受け取る
                Prefer: "return=representation",
            },
            body: JSON.stringify(toInsertPayload(body, userId)),
        })) as MenuRow[];

        return NextResponse.json(toMenuResponse(rows[0]), { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}

function handleError(error: unknown) {
    if (error instanceof SupabaseConfigError) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (error instanceof SupabaseRequestError) {
        return NextResponse.json(
            { error: "Supabaseへのリクエストに失敗しました", detail: error.body },
            { status: error.status }
        );
    }

    return NextResponse.json(
        { error: "予期しないエラーが発生しました" },
        { status: 500 }
    );
}