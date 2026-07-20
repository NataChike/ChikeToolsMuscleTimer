import { Step } from "@/models/Step";

type StepFormProps = {
    value: Step;
    onChange: (value: Step) => void;
};

export default function StepForm({ value, onChange }: StepFormProps) {
    return (
        <>
            <div className="step-form">
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ名</label>
                    <input
                        type="text"
                        className="form-control"
                        value={value.name}
                        onChange={(e) => onChange({ ...value, name: e.target.value })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ時間</label>
                    <div className="input-group">
                        <input
                            type="number"
                            min="0"
                            max="99"
                            className="form-control"
                            value={value.workMinutes}
                            onChange={(e) => onChange({ ...value, workMinutes: Number(e.target.value) })}
                        />
                        <span className="input-group-text">分</span>

                        <input
                            type="number"
                            min="0"
                            max="59"
                            className="form-control"
                            value={value.workSeconds}
                            onChange={(e) => onChange({ ...value, workSeconds: Number(e.target.value) })}
                        />
                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ間休憩時間</label>
                    <div className="input-group">
                        <input
                            type="number"
                            min="0"
                            max="99"
                            className="form-control"
                            value={value.restMinutes}
                            onChange={(e) => onChange({ ...value, restMinutes: Number(e.target.value) })}
                        />
                        <span className="input-group-text">分</span>

                        <input
                            type="number"
                            min="0"
                            max="59"
                            className="form-control"
                            value={value.restSeconds}
                            onChange={(e) => onChange({ ...value, restSeconds: Number(e.target.value) })}
                        />
                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップメモ</label>
                    <textarea
                        className="form-control"
                        rows={4}
                        placeholder="メモを入力してください"
                        value={value.memo}
                        onChange={(e) => onChange({ ...value, memo: e.target.value })}
                    />
                </div>
            </div>
        </>
    )
}