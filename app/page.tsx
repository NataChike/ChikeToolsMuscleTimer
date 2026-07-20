"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import MenuListModal from "@/components/layout/MenuListModal/MenuListModal";
import { useTimer } from "@/hooks/useTimer";
import { formatTime } from "@/utils/formatTime";

import styles from "./page.module.css";
import { emptyMenu, Menu } from "@/models/Menu";
import { TimerMode } from "@/models/TimerMode";
import { Step } from "@/models/Step";

// 指定したフェーズ（mode + ステップ番号）の秒数を計算する
function durationOf(mode: TimerMode, index: number, menu: Menu): number {
    const step: Step | undefined = menu.steps[index];

    switch (mode) {
        case "prepare":
            return menu.prepareMinutes * 60 + menu.prepareSeconds;
        case "work":
            return step ? step.workMinutes * 60 + step.workSeconds : 0;
        case "rest":
            return step ? step.restMinutes * 60 + step.restSeconds : 0;
        case "setRest":
            return menu.restSetMinutes * 60 + menu.restSetSeconds;
    }
}

// 次のフェーズに更新する
function computeNextPhase(
    fromMode: TimerMode,
    fromIndex: number,
    menu: Menu
): { mode: TimerMode; index: number } | null {
    switch (fromMode) {
        case "prepare":
            return { mode: "work", index: fromIndex };

        case "work": {
            const step = menu.steps[fromIndex];
            if (!step) return null;
            return { mode: "rest", index: fromIndex };
        }

        case "rest":
            if (fromIndex < menu.steps.length - 1) {
                return { mode: "work", index: fromIndex + 1 };
            }
            return null;

        case "setRest":
            return { mode: "work", index: fromIndex };
    }
}

// 次のフェーズが０秒の場合にスキップする
function resolveNextStoppingPhase(
    fromMode: TimerMode,
    fromIndex: number,
    menu: Menu
): { mode: TimerMode; index: number } | null {
    let next = computeNextPhase(fromMode, fromIndex, menu);

    while (next && durationOf(next.mode, next.index, menu) <= 0) {
        next = computeNextPhase(next.mode, next.index, menu);
    }

    return next;
}

// 「最初のフェーズ」を解決する（準備時間が0秒なら、workまで自動的に飛ばす）
function resolveInitialPhase(menu: Menu): { mode: TimerMode; index: number } {
    if (durationOf("prepare", 0, menu) > 0) {
        return { mode: "prepare", index: 0 };
    }
    return resolveNextStoppingPhase("prepare", 0, menu) ?? { mode: "prepare", index: 0 };
}
export default function Page() {

    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [isMenuListModalOpen, setIsMenuListModalOpen] = useState(false);
    const [menu, setMenu] = useState<Menu>(emptyMenu);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [currentSetIndex, setCurrentSetIndex] = useState(0);
    const [mode, setMode] = useState<TimerMode>("prepare");
    const [isFinished, setIsFinished] = useState(false);
    const currentStep = menu.steps[currentStepIndex];
    const hasNextStep =
        currentStepIndex < menu.steps.length - 1;
    const currentTime = durationOf(mode, currentStepIndex, menu);

    const remainingSetCount =
        Math.max(menu.setCount - 1 - currentSetIndex, 0);

    const nextStep = menu.steps[currentStepIndex + 1];

    // modeとcurrentStepIndexを組み合わせて、どのフェーズかを管理する
    const phaseKey = `${mode}-${currentSetIndex}-${currentStepIndex}-${currentTime}`;

    //初回描画時
    useEffect(() => {
        const savedMenu = localStorage.getItem("menu");
        if (savedMenu) {
            const loadedMenu: Menu = JSON.parse(savedMenu);
            const initial = resolveInitialPhase(loadedMenu);
            setMenu(loadedMenu);
            setMode(initial.mode);
            setCurrentStepIndex(initial.index);
        }
        setLoading(false);
    }, []);


    // 残り時間監視が0になったときorステップがすべて終わったとき
    const moveNext = useCallback(() => {
        const next = resolveNextStoppingPhase(mode, currentStepIndex, menu);
        if (!next) {
            if (remainingSetCount != 0) {
                setCurrentSetIndex(currentSetIndex + 1);
                setMode("setRest");
                setCurrentStepIndex(0);
                return true;
            }
            setIsFinished(true);
            return false;
        };
        setMode(next.mode);
        setCurrentStepIndex(next.index);
        return true;
    }, [mode, currentStepIndex, menu, phaseKey]);

    // タイマーが終了(1秒)になったタイミングでmoveNextをコールバックする
    const handleTimerFinish = useCallback(() => {
        moveNext();
    }, [mode, currentStep, hasNextStep]);

    const {
        remainingTime,
        percentage,
        isRunning,
        start,
        pause,
        reset,
    } = useTimer(currentTime, handleTimerFinish, phaseKey);

    // ユーザーが一度でも「開始」を押したかどうか
    const hasStartedRef = useRef(false);

    const handleStart = () => {
        hasStartedRef.current = true;
        start();
    };
    const handleReset = () => {
        const initial = resolveInitialPhase(menu);

        hasStartedRef.current = false;
        setMode(initial.mode);
        setCurrentStepIndex(initial.index);
        setCurrentSetIndex(0);
        reset();
    };
    // 「最初から」：メニュー自体はそのまま、フェーズだけ最初の状態に戻す
    const handleRestart = () => {
        handleReset();
        setIsFinished(false);
    };


    // フェーズが切り替わったときの自動継続。
    // ・一度も開始されていない間（ページを開いた直後）は何もしない
    // ・切り替わった先のフェーズが0秒なら、待たずにすぐ次へ進める
    // 依存を秒数(currentTime)ではなく「どのフェーズか」を表すphaseKeyにしているのは、
    // work/restの秒数がたまたま同じ場合でも確実に切り替わりを検知するため。
    useEffect(() => {
        if (!hasStartedRef.current) return;
        start();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phaseKey]);

    if (loading) return <span className="spinner-border spinner-border-sm text-secondary" role="status" />

    return (
        <div className={`${styles.dashboard} py-4`}>
            <div
                className={`${styles.dashboardHeader} d-flex align-items-center justify-content-end`}
            >
                <button
                    className="btn dashboard-setting-btn"
                    onClick={() => setIsMenuListModalOpen(true)}
                >
                    メニュー呼び出し
                </button>

                {isMenuListModalOpen && (
                    <MenuListModal
                        onClose={() => setIsMenuListModalOpen(false)}
                    />
                )}

                <button
                    className="btn dashboard-setting-btn"
                    onClick={() => router.push("/setting")}
                >
                    <i className="bi bi-gear-fill me-1" />
                    設定
                </button>
            </div>

            <div className="title d-flex align-items-center justify-content-center mb-2">
                <h2>{menu?.name}/{mode === "prepare" ? "準備時間" :
                    mode === "rest" ? `${currentStep?.name} ～休憩～` :
                        mode === "setRest" ? "～セット間休憩～" :
                            currentStep?.name}</h2>
            </div>

            <div className="timer card d-flex flex-column p-3 mb-2">
                <div className="time mb-2 text-center">
                    <h3>{formatTime(remainingTime)}</h3>
                </div>

                <div className={`progress ${styles.progress}`}>
                    <div
                        className={`progress-bar ${styles.progressBar}`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>

            <div className={`${styles.workStatus} d-flex gap-2 mb-2 text-center`}>
                <div className="card p-3">
                    <div className="card-header">
                        残りステップ数
                    </div>

                    <div className="card-body">
                        {remainingSetCount}
                    </div>
                </div>

                <div className="card p-3">
                    <div className="card-header">
                        次のステップ
                    </div>

                    <div className="card-body">
                        {nextStep?.name ?? "なし"}
                    </div>
                </div>
            </div>

            <div className={`${styles.memo} card mb-2`}>
                <p className={`${styles.memoText} mb-0`}>
                    {currentStep?.memo}
                </p>
            </div>

            <div className={styles.dashboardFooter}>
                {isFinished ? (
                    <button
                        className="btn btn-primary"
                        onClick={handleRestart}
                    >
                        最初から
                    </button>
                ) : !isRunning ? (
                    <button
                        className="btn btn-primary"
                        onClick={handleStart}
                    >
                        開始
                    </button>
                ) : (
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-primary"
                            onClick={pause}
                        >
                            一時停止
                        </button>

                        <button
                            className="btn btn-primary"
                            onClick={handleReset}
                        >
                            リセット
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}