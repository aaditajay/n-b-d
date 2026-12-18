import { useEffect, useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Quote,
  RemoveFormatting,
} from 'lucide-react';
import { sanitizeRichHtml } from '../../utils/sanitize';

interface RichTextEditorProps {
  value: string;
  alignment: 'left' | 'center' | 'right';
  onChange: (html: string) => void;
  onAlignmentChange: (align: 'left' | 'center' | 'right') => void;
}

export function RichTextEditor({
  value,
  alignment,
  onChange,
  onAlignmentChange,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastHtmlRef.current && el.innerHTML !== value) {
      el.innerHTML = sanitizeRichHtml(value);
      lastHtmlRef.current = value;
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      const clean = sanitizeRichHtml(editorRef.current.innerHTML);
      lastHtmlRef.current = clean;
      onChange(clean);
    }
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    const clean = sanitizeRichHtml(editorRef.current.innerHTML);
    lastHtmlRef.current = clean;
    onChange(clean);
  };

  return (
    <div className="rte-shell">
      <div className="rte-toolbar" role="toolbar" aria-label="Letter formatting">
        <button type="button" onClick={() => exec('bold')} title="Bold" className="rte-btn">
          <Bold size={15} />
        </button>
        <button type="button" onClick={() => exec('italic')} title="Italic" className="rte-btn">
          <Italic size={15} />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'blockquote')}
          title="Quote block"
          className="rte-btn"
        >
          <Quote size={15} />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'p')}
          title="Normal paragraph"
          className="rte-btn"
        >
          <RemoveFormatting size={15} />
        </button>

        <span className="rte-sep" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onAlignmentChange('left')}
          title="Align left"
          className={`rte-btn ${alignment === 'left' ? 'is-active' : ''}`}
        >
          <AlignLeft size={15} />
        </button>
        <button
          type="button"
          onClick={() => onAlignmentChange('center')}
          title="Align center"
          className={`rte-btn ${alignment === 'center' ? 'is-active' : ''}`}
        >
          <AlignCenter size={15} />
        </button>
        <button
          type="button"
          onClick={() => onAlignmentChange('right')}
          title="Align right"
          className={`rte-btn ${alignment === 'right' ? 'is-active' : ''}`}
        >
          <AlignRight size={15} />
        </button>
      </div>

      <div
        ref={editorRef}
        className="rte-canvas"
        style={{ textAlign: alignment }}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onBlur={handleInput}
        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(value) }}
        aria-label="Birthday letter editor"
      />
    </div>
  );
}
