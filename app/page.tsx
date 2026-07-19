"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import MenuListModal from "@/components/layout/MenuListModal/MenuListModal";
import { useTimer } from "@/hooks/useTimer";
import { formatTime } from "@/utils/formatTime";

import styles from "./page.module.css";
import { emptyMenu, Menu } from "@/models/Menu";
import { TimerMode } from "@/models/TimerMode";

export default function Page() {

    const router = useRouter();
    const [isMenuListModalOpen, setIsMenuListModalOpen] = useState(false);
    const [menu, setMenu] = useState<Menu>(emptyMenu);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [mode, setMode] = useState<TimerMode>("prepare");
    const currentStep = menu.steps[currentStepIndex];
    const hasNextStep =
        currentStepIndex < menu.steps.length - 1;
    const currentTime = (() => {
        switch (mode) {
            case "prepare":
                return menu.prepareMinutes * 60 + menu.prepareSeconds;
            case "work":
                return currentStep ? currentStep.minutes * 60 + currentStep.seconds : 0;
            case "rest":
                return currentStep ? currentStep.restMinutes * 60 + currentStep.restSeconds : 0;
            default:
                return 0;
        }
    })();

    const remainingSetCount =
        Math.max(menu.steps.length - currentStepIndex, 0);

    const nextStep = menu.steps[currentStepIndex + 1];

    // 現在のフェーズを一意に特定するキー（mode+ステップ番号+実際の秒数のいずれかが
    // 変わったら必ず変化する。秒数も含めているのは、mode/ステップ番号が同じまま
    // メニューの実データだけが後から読み込まれるケース（初期化時のlocalStorage読込等）
    // でも確実にリセットを検知するため）
    const phaseKey = `${mode}-${currentStepIndex}-${currentTime}`;

    //初回描画時
    useEffect(() => {
        const savedMenu = localStorage.getItem("menu");
        if (savedMenu) {
            const menu: Menu = JSON.parse(savedMenu);
            setMenu(menu);
        }
    }, []);

    // 同じフェーズ（phaseKey）に対してmoveNextが二重に発火しても、
    // 2回以上進んでしまわないようにするためのガード
    const advancedForPhaseRef = useRef<string | null>(null);

    // 残り時間監視が0になったときorステップがすべて終わったとき
    const moveNext = useCallback(() => {
        if (advancedForPhaseRef.current === phaseKey) {
            // このフェーズはすでに次へ進める処理を実行済み
            return false;
        }
        advancedForPhaseRef.current = phaseKey;

        switch (mode) {
            case "prepare":
                setMode("work");
                return true;

            case "work": {
                if (!currentStep) return false;

                const hasRest =
                    currentStep.restMinutes > 0 ||
                    currentStep.restSeconds > 0;

                if (hasRest) {
                    setMode("rest");
                    return true;
                }

                if (hasNextStep) {
                    setCurrentStepIndex(prev => prev + 1);
                    setMode("work");
                    return true;
                }

                return false;
            }

            case "rest":
                if (hasNextStep) {
                    setCurrentStepIndex(prev => prev + 1);
                    setMode("work");
                    return true;
                }

                return false;
        }
    }, [mode, currentStep, hasNextStep, phaseKey]);

    // タイマーが終了(0秒)になったタイミングでmoveNextをコールバックする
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

    // フェーズが切り替わったときの自動継続。
    // ・一度も開始されていない間（ページを開いた直後）は何もしない
    // ・切り替わった先のフェーズが0秒なら、待たずにすぐ次へ進める
    // 依存を秒数(currentTime)ではなく「どのフェーズか」を表すphaseKeyにしているのは、
    // work/restの秒数がたまたま同じ場合でも確実に切り替わりを検知するため。
    useEffect(() => {
        if (!hasStartedRef.current) return;

        if (currentTime <= 0) {
            // 0秒フェーズはカウントダウンが発生しないため、その場で次のフェーズへ進める
            // eslint-disable-next-line react-hooks/set-state-in-effect
            moveNext();
            return;
        }

        start();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phaseKey]);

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
                <h2>{menu?.name}/{mode === "prepare" ? "準備時間" : currentStep?.name}</h2>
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
                        残りセット数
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
                {!isRunning ? (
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
                            onClick={() => reset()}
                        >
                            リセット
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}