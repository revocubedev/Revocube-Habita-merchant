import Button from './Button';

export default function ModalCloseButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      onClick={onClick}
      className="bg-[#F30100] px-5 py-2.5 text-white hover:bg-red-700"
    >
      Close
    </Button>
  );
}
