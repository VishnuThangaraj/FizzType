import { useMemo, useState } from "react";
import { buildShareTestUrl } from "../../url-actions";
import useTyping from "../../hooks/use-typing";
import { ModalShell } from "./ModalShell";

interface ShareTestSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ShareTestSettingsModal = ({
  open,
  onClose,
}: ShareTestSettingsModalProps) => {
  return (
    <ModalShell open={open} onClose={onClose} title="Share test settings">
      {open && <ShareTestSettingsBody onClose={onClose} />}
    </ModalShell>
  );
};

const ShareTestSettingsBody = ({ onClose }: { onClose: () => void }) => {
  const { config, customText } = useTyping();
  const [includeFunbox, setIncludeFunbox] = useState(true);
  const [includeCustomText, setIncludeCustomText] = useState(true);
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://fizztype.app";
    return buildShareTestUrl(origin, config, customText, {
      includeFunbox,
      includeCustomText,
    });
  }, [config, customText, includeFunbox, includeCustomText]);

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(shareUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        setCopied(false);
      });
  };

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-col gap-2 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeFunbox}
            onChange={(e) => setIncludeFunbox(e.target.checked)}
          />
          <span>Include active funbox modifiers</span>
        </label>
        {config.mode === "custom" && (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCustomText}
              onChange={(e) => setIncludeCustomText(e.target.checked)}
            />
            <span>Include custom text words</span>
          </label>
        )}
      </div>

      <input
        type="text"
        readOnly
        value={shareUrl}
        aria-label="Shareable test settings URL"
        onFocus={(e) => e.currentTarget.select()}
        className="w-full rounded-lg px-3 py-2 text-xs font-mono outline-none"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--text-color, #d1d0c5)",
        }}
      />

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm cursor-pointer"
          style={{
            backgroundColor: "var(--sub-alt-color, #2c2e31)",
            color: "var(--sub-color, #646669)",
          }}
        >
          Close
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
          style={{
            backgroundColor: "var(--main-color, #e2b714)",
            color: "var(--bg-color, #323437)",
          }}
        >
          {copied ? "Copied!" : "Copy link"}
        </button>
      </div>
    </div>
  );
};
