"use client";
import { useRouter } from "next/navigation";
import TimerForm from "../../components/layout/TimerForm/TimerForm"
import { useState } from "react";
import { emptyMenu, type Menu } from "@/models/Menu";


export default function Setting() {
    const router = useRouter();
    const [value, setValue] = useState<Menu>(emptyMenu);

    const handleApplyMenu = () => {
        localStorage.setItem("menu", JSON.stringify(value));
        router.push("/");
    };

    const handleSaveMenu = () => {
        //DBに保存
    }

    return (
        <>
            <div className="setting py-4">
                <div className="setting-header d-flex justify-content-between mb-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => router.push("/")}
                    >
                        ← ダッシュボードに戻る
                    </button>
                    <button className="btn btn-primary">
                        メニュー一覧
                    </button>
                </div>
                <h2 className="mb-4">タイマー設定</h2>
                <TimerForm value={value} onChange={setValue} />
                <div className="setting-footer d-flex gap-2">
                    <button
                        className="btn btn-primary"
                        onClick={handleApplyMenu}
                    >
                        タイマー適用
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSaveMenu}
                    >
                        メニュー追加
                    </button>
                </div>

            </div>
        </>
    )
}