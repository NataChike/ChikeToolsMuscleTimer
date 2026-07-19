import { Modal, Button } from "react-bootstrap";
import { useEffect, useState } from "react";
import { emptyStep, type Step } from "@/models/Step";
import StepForm from "./StepForm/StepForm";



type ModalProps = {
    show: boolean;
    onHide: () => void;
    onSave: (values: Step) => void;
};

export default function StepFormModal({
    show,
    onHide,
    onSave,
}: ModalProps) {
    const [value, setValue] = useState<Step>(emptyStep);

    //モーダル表示制御
    useEffect(() => {
        if (show) {
            setValue(emptyStep);
        }
    }, [show]);

    const handleSave = () => {
        if (!value.name.trim()) {
            return;
        }
        onSave(value);
    };

    return (
        <>
            <Modal
                show={show}
                onHide={onHide}
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>
                        ステップ追加
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <StepForm value={value} onChange={setValue} />
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={onHide}
                    >
                        キャンセル
                    </Button>

                    <Button
                        variant="primary"
                        onClick={handleSave}
                    >
                        保存
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}