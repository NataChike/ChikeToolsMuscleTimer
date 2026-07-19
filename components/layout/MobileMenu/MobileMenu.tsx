import "./MobileMenu.css";
import { supabase } from "../../../lib/supabase";
import type { UserProfile } from "../../../contexts/AuthContextValue";
import type { User } from "@supabase/supabase-js";

type MobileMenuProps = {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
};

export default function MobileMenu({
    isOpen,
    onClose,
    user,
    profile,
    loading
}: MobileMenuProps) {
    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    return (
        <div className={`mobile-menu d-md-none ${isOpen ? "open" : ""}`}>
            <div className="border-top p-3">
                <ul className="list-unstyled mb-0">
                    {loading ? (
                        <li>
                            <span className="spinner-border spinner-border-sm text-secondary" role="status" />
                        </li>
                    ) : user ? (
                        <>
                            <li>
                            <a href="https://chiketools.com/user-profile-setup" className="d-block mb-2">
                                ようこそ <strong>{profile?.username ?? "名無し"}</strong> さん
                            </a>
                            </li>

                            <li>
                                <span
                                    className="logout-text"
                                    onClick={handleLogout}
                                >
                                    ログアウト
                                </span>
                            </li>
                        </>
                    ) : (
                        <li>
                            <a href="https://chiketools.com/login" onClick={onClose}>ログイン</a>
                        </li>
                    )}

                    <li>
                        <a href="https://chiketools.com/blog/tool_info/ame-notification-release/">
                            <i className="bi bi-question-circle-fill"></i>
                            ツール説明
                        </a>
                    </li>

                    <li>
                        <a href="https://chiketools.com/manager-profile">
                            <i className="bi bi-person-circle"></i>
                            管理者プロフィール
                        </a>
                    </li>

                    <li>
                        <a href="https://chiketools.com/contact">
                            <i className="bi bi-envelope-fill"></i>
                            お問い合わせ
                        </a>
                    </li>
                </ul>
            </div>
        </div>
    );
}