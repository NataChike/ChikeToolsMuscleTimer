import { Step } from "@/models/Step";
import { formatTime } from "../../../utils/formatTime";
import "./StepCard.css";


type StepCardProps = {
    step: Step;
    index: number;
    onDragStart: (index: number) => void;
    onDragEnter: (index: number) => void;
    onDragEnd: () => void;
};

export default function StepCard({
    step,
    index,
    onDragStart,
    onDragEnter,
    onDragEnd,
}: StepCardProps) {
    const totalSeconds = step.workMinutes * 60 + step.workSeconds;

    return (
        <div
            className="step-card card mb-2"
            draggable
            onDragStart={() => onDragStart(index)}
            onDragEnter={() => onDragEnter(index)}
            onDragEnd={onDragEnd}
            onDragOver={(e) => e.preventDefault()}
        >
            <div className="d-flex align-items-center gap-2 p-2">
                <i
                    className="bi bi-list step-card-handle"
                    aria-hidden="true"
                    title="ドラッグして並び替え"
                />
                <span className="step-card-name flex-grow-1 text-truncate">
                    {step.name}
                </span>
                <span className="step-card-time">
                    {formatTime(totalSeconds)}
                </span>
            </div>
        </div>
    );
}