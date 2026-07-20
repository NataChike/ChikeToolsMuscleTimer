import { useRef, useState } from "react";
import StepFormModal from "../StepFormModal/StepFormModal";
import { Menu } from "@/models/Menu";
import { Step } from "@/models/Step";
import StepCard from "../StepCard/StepCard";



type TimerFormProps = {
    value: Menu;
    onChange: (value: Menu) => void;
};

export default function TimerForm({ value, onChange }: TimerFormProps) {
    const [showStepModal, setShowStepModal] = useState(false);


    // const totalTime = steps.reduce((sum, step) => sum + step.time, 0);

    const dragItemIndex = useRef<number | null>(null);
    const dragOverItemIndex = useRef<number | null>(null);

    //Menuのstepsにstepを追加
    const handleSaveStep = (values: Step) => {
        onChange({ ...value, steps: [...value.steps, values] });
        setShowStepModal(false);
    };

    const handleDragStart = (index: number) => {
        dragItemIndex.current = index;
    };

    const handleDragEnter = (index: number) => {
        dragOverItemIndex.current = index;
    };

    const handleDragEnd = () => {
        const from = dragItemIndex.current;
        const to = dragOverItemIndex.current;
        dragItemIndex.current = null;
        dragOverItemIndex.current = null;
        if (from === null || to === null || from === to) {
            return;
        }
        const updated = [...value.steps];
        const [draggedStep] = updated.splice(from, 1);
        updated.splice(to, 0, draggedStep);
        onChange({ ...value, steps: updated });
    };

    return (
        <>
            <div className="timer-form card p-4 shadow-sm mb-3">
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">メニュー名</label>
                    <input
                        type="text"
                        className="form-control"
                        value={value.name}
                        onChange={(e) => onChange({ ...value, name: e.target.value })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">準備時間</label>
                    <div className="input-group">
                        <input
                        type="number"
                        className="form-control"
                        min="0"
                        max="99"
                        value={value.prepareMinutes}
                        onChange={(e) => onChange({ ...value, prepareMinutes: Number(e.target.value)})}
                        />
                        <span className="input-group-text">分</span>

                        <input
                        type="number"
                        className="form-control"
                        min="0"
                        max="59"
                        value={value.prepareSeconds}
                        onChange={(e) => onChange({ ...value, prepareSeconds: Number(e.target.value)})}
                        />
                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">セット数</label>
                    <input
                        type="number"
                        className="form-control"
                        min="1"
                        max="99"
                        value={value.setCount}
                        onChange={(e) => onChange({ ...value, setCount: Number(e.target.value)})}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">セット間休憩時間</label>
                    <div className="input-group">
                        <input
                        type="number"
                        className="form-control"
                        min="0"
                        max="99"
                        value={value.restSetMinutes}
                        onChange={(e) => onChange({ ...value, restSetMinutes: Number(e.target.value)})}
                        />
                        <span className="input-group-text">分</span>

                        <input
                        type="number"
                        className="form-control"
                        min="0"
                        max="59"
                        value={value.restSetSeconds}
                        onChange={(e) => onChange({ ...value, restSetSeconds: Number(e.target.value)})}
                        />
                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <button className="btn btn-primary w-100" onClick={() => setShowStepModal(true)}>
                        ステップ追加
                    </button>
                </div>
                {value.steps.length > 0 && (
                    <div className="step-card-list mb-3">
                        {value.steps.map((step, index) => (
                            <StepCard
                                key={index}
                                step={step}
                                index={index}
                                onDragStart={handleDragStart}
                                onDragEnter={handleDragEnter}
                                onDragEnd={handleDragEnd}
                            />
                        ))}
                    </div>
                )}
                <StepFormModal
                    show={showStepModal}
                    onHide={() => setShowStepModal(false)}
                    onSave={handleSaveStep}
                />
            </div>
        </>
    )
}