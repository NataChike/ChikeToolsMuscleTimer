"use client"
import { useEffect, useState } from "react";
import "./Header.css";
import MobileMenu from "../MobileMenu/MobileMenu";
import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "../../../contexts/AuthContextValue";
import { supabase } from "../../../lib/supabase";


export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // まず現在のセッションを取得（復元済みならすぐ返る）
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUser(session.user);
                fetchProfile(session.user.id);
            } else {
                setLoading(false);
            }
        });

        // セッション変化（ログイン・ログアウト）も監視
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
                if (session?.user) {
                    fetchProfile(session.user.id);
                } else {
                    setProfile(null);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string) => {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
        if (!error) setProfile(data ?? null);
        setLoading(false);
    };
    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    return (
        <>
            <header className="d-flex flex-row align-items-center justify-content-between">

                {/* 左：ロゴ */}
                <div className="icon d-flex align-items-center">
                    <a href="https://chiketools.com/">
                        <img
                            src="/image/ちけの便利ツール_紫.png"
                            alt="ちけの便利ツール"
                        />
                    </a>
                </div>

                {/* 中央：タイトル */}
                <h1 className="page-title">
                    ちけの便利ツール
                </h1>

                {/* PCメニュー */}
                <div className="menu d-none d-md-flex align-items-center gap-4 text-decoration-none">

                    {loading ? (
                        <span className="spinner-border spinner-border-sm text-secondary" role="status" />
                    ) : user ? (
                        <>
                            <a href="https://chiketools.com/user-profile-setup">
                                ようこそ <strong>{profile?.username ?? "名無し"}</strong> さん
                            </a>
                            <span
                                className="logout-text"
                                onClick={handleLogout}
                            >
                                ログアウト
                            </span>
                        </>
                    ) : (
                        <a href="https://chiketools.com/login">ログイン</a>
                    )}

                    <a href="https://chiketools.com/blog/tool_info/ame-notification-release/">
                        <i className="bi bi-question-circle-fill"></i>
                        ツール説明
                    </a>

                    <a href="https://chiketools.com/manager-profile">
                        <i className="bi bi-person-circle"></i>
                        管理者プロフィール
                    </a>

                    <a href="https://chiketools.com/contact">
                        <i className="bi bi-envelope-fill"></i>
                        お問い合わせ
                    </a>
                </div>

                {/* SPハンバーガー */}
                <div className="d-flex d-md-none align-items-center">
                    <button
                        className="btn"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle navigation"
                    >
                        <i className="bi bi-list fs-2"></i>
                    </button>
                </div>

            </header>

            {/* MobileMenu呼び出し */}
            <MobileMenu
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                user={user}
                profile={profile}
                loading={loading}
            />
        </>
    );
}