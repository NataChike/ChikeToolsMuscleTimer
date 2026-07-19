type ModalProps = {
    onClose: () => void;
};

export default function MenuListModal({ onClose }: ModalProps) {
    return (
        <>
            <button onClick={onClose}>
                閉じる
            </button>
        </>
    )
}