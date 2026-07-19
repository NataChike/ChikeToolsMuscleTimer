import { useEffect, useRef, useState } from "react";

export function useTimer(
    initialTime: number = 30,
    onFinish?: () => void,
    resetKey?: string | number
) {
    const [totalTime, setTotalTime] = useState(initialTime);
    const [remainingTime, setRemainingTime] = useState(initialTime);
    const [isRunning, setIsRunning] = useState(false);

    const intervalRef = useRef<number | null>(null);

    const percentage =
        totalTime === 0 ? 0 : (remainingTime / totalTime) * 100;

    // resetKeyが変わったら自動リセット
    // （initialTimeの値だけを見ていると、秒数がたまたま同じフェーズ同士の
    // 切り替わりを検知できないため、resetKeyで確実に切り替わりを検知する）
    useEffect(() => {
        setTotalTime(initialTime);
        setRemainingTime(initialTime);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resetKey ?? initialTime]);

    const start = () => {
        setIsRunning(true);
    };


    const pause = () => {
        setIsRunning(false);
    };

    const reset = () => {
        setIsRunning(false);
        setRemainingTime(totalTime);
    };

    useEffect(() => {
        if (!isRunning) return;

        intervalRef.current = window.setInterval(() => {
            setRemainingTime(prev => {
                //残り時間が１秒の時
                if (prev <= 1) {
                    setTimeout(() => {
                        setIsRunning(false);
                        onFinish?.();
                    }, 500);
                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, onFinish]);

    return {
        remainingTime,
        percentage,
        isRunning,
        start,
        pause,
        reset,
    };
}