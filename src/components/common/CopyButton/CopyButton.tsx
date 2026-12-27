import { useClipboardCopy, type ClipboardCopyState } from "@/shared/hooks/useClipboardCopy";
import { Button } from "@/components/common/Button";
import { cn } from "@/shared/utils/cn";

const RESULT_TEXT: Record<Exclude<ClipboardCopyState, "idle">, string> = {
  copied: "Copied",
  blocked: "Copying is blocked here",
};

/** What to copy and how to name it. */
export interface CopyButtonProps {
  label: string;
  /** Read when pressed, so it is always the text of this moment. */
  getText: () => string;
  className?: string;
}

/** Puts text on the clipboard and says for a moment whether that worked. */
export const CopyButton = ({ label, getText, className }: CopyButtonProps) => {
  const { state, copy } = useClipboardCopy();
  const result = state === "idle" ? "" : RESULT_TEXT[state];
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn("min-h-11", className)}
        onClick={() => copy(getText())}
      >
        {result || label}
      </Button>
      <span role="status" className="sr-only">
        {result}
      </span>
    </>
  );
};
