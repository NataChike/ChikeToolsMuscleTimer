// Supabaseへ「素のfetch」でリクエストするための共通ヘルパー。
// PythonのFastAPI側で使われている _headers() / URL組み立てのパターンを
// そのままTypeScript側に移植したもの。

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const REQUEST_TIMEOUT_MS = 10_000;

export class SupabaseConfigError extends Error { }
export class SupabaseRequestError extends Error {
    status: number;
    body: unknown;

    constructor(message: string, status: number, body: unknown) {
        super(message);
        this.status = status;
        this.body = body;
    }
}

// service_role キーを使ってSupabaseにアクセスするためのヘッダー。
// RLSを越えてテーブルを直接操作するため、サーバー側（APIルート）以外では
// 絶対に使用しないこと。
function serviceHeaders(): Record<string, string> {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        throw new SupabaseConfigError(
            "Supabase environment variables are not configured"
        );
    }

    return {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
    };
}

// タイムアウト付きfetch（Python側の timeout=10 に相当）
async function fetchWithTimeout(
    url: string,
    init: RequestInit
): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        return await fetch(url, { ...init, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

// muscle_timer_menu テーブルへのリクエスト用URLを組み立てる
function menuTableUrl(query?: string): string {
    if (!SUPABASE_URL) {
        throw new SupabaseConfigError(
            "Supabase environment variables are not configured"
        );
    }

    const base = `${SUPABASE_URL}/rest/v1/muscle_timer_menus`;
    return query ? `${base}?${query}` : base;
}

// muscle_timer_menu テーブルへのリクエスト用URLを組み立てる
function stepTableUrl(query?: string): string {
    if (!SUPABASE_URL) {
        throw new SupabaseConfigError(
            "Supabase environment variables are not configured"
        );
    }

    const base = `${SUPABASE_URL}/rest/v1/muscle_timer_steps`;
    return query ? `${base}?${query}` : base;
}

// service_role権限でSupabaseのPostgRESTにリクエストする
export async function supabaseServiceRequest(
    query: string | undefined,
    init: RequestInit
): Promise<unknown> {
    const response = await fetchWithTimeout(menuTableUrl(query), {
        ...init,
        headers: {
            ...serviceHeaders(),
            ...(init.headers as Record<string, string> | undefined),
        },
    });

    // 204 No Content（DELETEなど）の場合は本文がない
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        throw new SupabaseRequestError(
            "Supabase request failed",
            response.status,
            data
        );
    }

    return data;
}

// リクエストのAuthorizationヘッダー（Supabaseのアクセストークン）から
// ログイン中のユーザーIDを検証つきで取り出す。
export async function getAuthenticatedUserId(
    request: Request
): Promise<string | null> {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        throw new SupabaseConfigError(
            "Supabase environment variables are not configured"
        );
    }

    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
        return null;
    }

    const accessToken = authHeader.slice("Bearer ".length);

    const response = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/user`, {
        method: "GET",
        headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) {
        return null;
    }

    const data: { id?: string } = await response.json();
    return data.id ?? null;
}