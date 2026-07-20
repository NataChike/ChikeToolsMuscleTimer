import { NextResponse } from "next/server";
import {
    getAuthenticatedUserId,
    SupabaseConfigError,
    SupabaseRequestError,
    supabaseServiceRequest,
} from "@/lib/supabaseRest";

// DELETE /api/menus/[id]
// 指定したメニューを削除する（自分のメニューのみ削除可能）
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const userId = await getAuthenticatedUserId(request);
        if (!userId) {
            return NextResponse.json(
                { error: "認証情報が無効です" },
                { status: 401 }
            );
        }

        // user_idも条件に含めることで、他人のメニューを削除できないようにする
        await supabaseServiceRequest(`id=eq.${id}&user_id=eq.${userId}`, {
            method: "DELETE",
            headers: {
                Prefer: "return=minimal",
            },
        });

        return new NextResponse(null, { status: 204 });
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